import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { validateEmailFormat, parseAndValidateFullPhone } from '../utils/validation';
import { getVerifiedEmailOtpSession } from './emailOtpService';

function generateValidId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20);
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `${cleanPrefix}_${timestamp}_${random}`;
}

export interface ContactInquiryInput {
  fullName: string;
  email: string;
  phone: string;
  inquiryType?: string;
  subject: string;
  message: string;
}

export interface ActivityReportInput {
  actionType: string;
  targetFeature?: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  details: string;
}

export interface ServiceProviderInput {
  fullName: string;
  companyName?: string;
  professionalTitle?: string;
  photoUrl?: string;
  phone: string;
  email: string;
  category: string;
  categories?: string[];
  skills?: string[];
  city: string;
  state: string;
  experienceYears: number;
  portfolioUrl?: string;
  bio: string;
}

export interface CommunityFeedbackInput {
  testerName: string;
  email: string;
  phone: string;
  role: string;
  city: string;
  category: 'trades' | 'tech' | 'mentorship' | 'general';
  rating: number;
  comment: string;
}

interface VerifiedSubmissionContext {
  normalizedEmail: string;
  normalizedPhone: string;
  verifiedUid: string;
  otpVerificationToken?: string;
}

/**
 * Performs multi-layer email ownership verification (Unified 6-digit Email OTP Cloud Function
 * or Firebase Auth inbox verification), mandatory mobile validation,
 * backend token/MX/duplicate validation via POST /api/validate-submission,
 * and records the verified session in /email_verifications/{uid}.
 */
async function backendVerifyAndPrepareSubmission(
  formType: string,
  rawEmail: string,
  rawPhone: string,
  fingerprintPayload: string
): Promise<VerifiedSubmissionContext> {
  // 1. Validate email syntax and domain rules
  const emailCheck = validateEmailFormat(rawEmail);
  if (!emailCheck.valid) {
    throw new Error(emailCheck.error || 'Please enter a valid email address.');
  }

  // 2. Validate mandatory mobile number (E.164 with country code)
  const phoneCheck = parseAndValidateFullPhone(rawPhone, '+91');
  if (!phoneCheck.valid) {
    throw new Error(phoneCheck.error || 'A valid mobile number with country code is required.');
  }

  // 3. Enforce Unified 6-Digit Email OTP verification or Firebase Authentication inbox verification
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error(
      'Email OTP verification required: Please click "Send 6-Digit OTP" and verify your email address before submitting the form.'
    );
  }

  await currentUser.reload();
  const authEmail = (currentUser.email || '').trim().toLowerCase();
  const otpSession = getVerifiedEmailOtpSession(emailCheck.normalizedEmail);
  const hasVerifiedOtp =
    Boolean(otpSession?.otpVerificationToken) &&
    otpSession?.email === emailCheck.normalizedEmail;

  if (
    authEmail !== emailCheck.normalizedEmail ||
    (!hasVerifiedOtp && !currentUser.emailVerified)
  ) {
    throw new Error(
      `Your email address (${emailCheck.normalizedEmail}) has not been verified yet. Please click "Send 6-Digit OTP" and enter your verification code before submitting.`
    );
  }

  // 4. Obtain fresh Firebase ID Token and validate on backend (/api/validate-submission)
  const idToken = await currentUser.getIdToken(true);
  const response = await fetch('/api/validate-submission', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      formType,
      email: emailCheck.normalizedEmail,
      phone: phoneCheck.e164,
      otpVerificationToken: hasVerifiedOtp ? otpSession?.otpVerificationToken : undefined,
      fingerprintPayload,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || (!data.verified && !data.valid)) {
    throw new Error(
      data.error ||
        'Submission validation failed. Please ensure your 6-digit Email OTP is verified and your mobile number is valid.'
    );
  }

  // 5. Store verified email status & timestamp in Firestore /email_verifications/{uid}
  const verificationPath = `email_verifications/${currentUser.uid}`;
  try {
    const verificationPayload: Record<string, unknown> = {
      uid: currentUser.uid,
      email: emailCheck.normalizedEmail,
      phone: phoneCheck.e164,
      emailVerified: true,
      lastFormType: formType.slice(0, 60),
      verifiedAt: serverTimestamp(),
    };
    if (hasVerifiedOtp && otpSession?.otpVerificationToken) {
      verificationPayload.otpVerificationToken = otpSession.otpVerificationToken;
    }
    await setDoc(doc(db, 'email_verifications', currentUser.uid), verificationPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, verificationPath);
  }

  return {
    normalizedEmail: emailCheck.normalizedEmail,
    normalizedPhone: phoneCheck.e164,
    verifiedUid: currentUser.uid,
    otpVerificationToken: hasVerifiedOtp ? otpSession?.otpVerificationToken : undefined,
  };
}

/**
 * Submit contact inquiry to Firestore with verified email OTP ownership & mandatory mobile number
 */
export async function submitContactInquiry(input: ContactInquiryInput): Promise<{ id: string }> {
  const verified = await backendVerifyAndPrepareSubmission(
    'contact_inquiry',
    input.email,
    input.phone,
    `${input.subject.trim()}|${input.message.trim().slice(0, 200)}`
  );

  const inquiryId = generateValidId('inq');
  const path = `contact_inquiries/${inquiryId}`;

  try {
    const docRef = doc(db, 'contact_inquiries', inquiryId);
    const payload: Record<string, unknown> = {
      fullName: input.fullName.trim().slice(0, 100),
      email: verified.normalizedEmail,
      phone: verified.normalizedPhone,
      subject: input.subject.trim().slice(0, 150),
      message: input.message.trim().slice(0, 2000),
      emailVerified: true,
      verifiedUid: verified.verifiedUid,
      emailVerifiedAt: serverTimestamp(),
      status: 'pending',
      createdAt: serverTimestamp(),
    };
    if (input.inquiryType?.trim()) {
      payload.inquiryType = input.inquiryType.trim().slice(0, 80);
    }
    if (verified.otpVerificationToken) {
      payload.otpVerificationToken = verified.otpVerificationToken;
    }
    await setDoc(docRef, payload);
    return { id: inquiryId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Submit feature activity report / job application / customer requirement / deletion request to Firestore
 */
export async function submitActivityReport(input: ActivityReportInput): Promise<{ id: string }> {
  const verified = await backendVerifyAndPrepareSubmission(
    'activity_report',
    input.customerEmail,
    input.phone,
    `${input.actionType.trim()}|${(input.targetFeature || '').trim()}|${input.details.trim().slice(0, 200)}`
  );

  const reportId = generateValidId('rep');
  const path = `activity_reports/${reportId}`;

  try {
    const docRef = doc(db, 'activity_reports', reportId);
    const payload: Record<string, unknown> = {
      actionType: input.actionType.trim().slice(0, 100),
      customerName: input.customerName.trim().slice(0, 100),
      customerEmail: verified.normalizedEmail,
      phone: verified.normalizedPhone,
      details: input.details.trim().slice(0, 2500),
      emailVerified: true,
      verifiedUid: verified.verifiedUid,
      emailVerifiedAt: serverTimestamp(),
      status: 'new',
      createdAt: serverTimestamp(),
    };

    if (input.targetFeature?.trim()) {
      payload.targetFeature = input.targetFeature.trim().slice(0, 100);
    }
    if (verified.otpVerificationToken) {
      payload.otpVerificationToken = verified.otpVerificationToken;
    }

    await setDoc(docRef, payload);
    return { id: reportId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Submit service provider registration to Firestore.
 * Always forces status: 'pending_verification' on creation; never trusts client-supplied status.
 */
export async function submitServiceProviderRegistration(
  input: ServiceProviderInput
): Promise<{ id: string }> {
  const verified = await backendVerifyAndPrepareSubmission(
    'service_provider_registration',
    input.email,
    input.phone,
    `${input.category.trim()}|${input.city.trim()}|${input.bio.trim().slice(0, 150)}`
  );

  const providerId = generateValidId('prov');
  const path = `service_providers/${providerId}`;

  try {
    const docRef = doc(db, 'service_providers', providerId);
    const payload: Record<string, unknown> = {
      fullName: input.fullName.trim().slice(0, 100),
      phone: verified.normalizedPhone,
      email: verified.normalizedEmail,
      category: input.category.trim().slice(0, 60),
      city: input.city.trim().slice(0, 60),
      state: input.state.trim().slice(0, 60),
      experienceYears: Math.min(50, Math.max(0, Number(input.experienceYears) || 0)),
      bio: input.bio.trim().slice(0, 1000),
      emailVerified: true,
      verifiedUid: verified.verifiedUid,
      emailVerifiedAt: serverTimestamp(),
      status: 'pending_verification',
      createdAt: serverTimestamp(),
    };

    if (input.companyName?.trim()) {
      payload.companyName = input.companyName.trim().slice(0, 120);
    }
    if (input.professionalTitle?.trim()) {
      payload.professionalTitle = input.professionalTitle.trim().slice(0, 100);
    }
    if (input.photoUrl?.trim()) {
      payload.photoUrl = input.photoUrl.trim().slice(0, 500);
    }
    if (Array.isArray(input.categories) && input.categories.length > 0) {
      const cleanedCategories = Array.from(
        new Set(
          input.categories
            .map((c) => String(c || '').trim().slice(0, 60))
            .filter((c) => c.length >= 2)
        )
      ).slice(0, 6);
      if (cleanedCategories.length > 0) {
        payload.categories = cleanedCategories;
      }
    }
    if (Array.isArray(input.skills) && input.skills.length > 0) {
      const cleanedSkills = Array.from(
        new Set(
          input.skills
            .map((s) => String(s || '').trim().slice(0, 40))
            .filter((s) => s.length >= 2)
        )
      ).slice(0, 8);
      if (cleanedSkills.length > 0) {
        payload.skills = cleanedSkills;
      }
    }
    if (input.portfolioUrl?.trim()) {
      payload.portfolioUrl = input.portfolioUrl.trim().slice(0, 300);
    }
    if (verified.otpVerificationToken) {
      payload.otpVerificationToken = verified.otpVerificationToken;
    }

    await setDoc(docRef, payload);
    return { id: providerId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Submit community feedback to Firestore with verified email OTP ownership & mandatory mobile number
 */
export async function submitCommunityFeedback(
  input: CommunityFeedbackInput
): Promise<{ id: string }> {
  const verified = await backendVerifyAndPrepareSubmission(
    'community_feedback',
    input.email,
    input.phone,
    `${input.category}|${input.rating}|${input.comment.trim().slice(0, 150)}`
  );

  const feedbackId = generateValidId('feed');
  const path = `community_feedback/${feedbackId}`;

  try {
    const docRef = doc(db, 'community_feedback', feedbackId);
    const payload: Record<string, unknown> = {
      testerName: input.testerName.trim().slice(0, 80),
      email: verified.normalizedEmail,
      phone: verified.normalizedPhone,
      role: input.role.trim().slice(0, 80),
      city: input.city.trim().slice(0, 60),
      category: input.category,
      rating: Number(input.rating),
      comment: input.comment.trim().slice(0, 600),
      emailVerified: true,
      verifiedUid: verified.verifiedUid,
      emailVerifiedAt: serverTimestamp(),
      status: 'pending_review',
      createdAt: serverTimestamp(),
    };
    if (verified.otpVerificationToken) {
      payload.otpVerificationToken = verified.otpVerificationToken;
    }
    await setDoc(docRef, payload);
    return { id: feedbackId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
