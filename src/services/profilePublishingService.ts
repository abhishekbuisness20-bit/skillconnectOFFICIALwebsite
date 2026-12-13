import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
} from '../data/marketplaceData';

export type ProfileApprovalStatus =
  | 'pending_verification'
  | 'approved'
  | 'rejected'
  | 'suspended';

export interface PublishedProviderProfile {
  id: string;
  providerId: string;
  fullName: string;
  companyName?: string;
  professionalTitle: string;
  photoUrl?: string;
  avatarInitials: string;
  avatarBg: string;
  primaryCategoryId: MarketplaceCategoryId;
  primaryCategoryName: string;
  categoryIds: MarketplaceCategoryId[];
  categoryNames: string[];
  rawCategory: string;
  skills: string[];
  city: string;
  state: string;
  experienceYears: number;
  portfolioUrl?: string;
  bio: string;
  verified: boolean;
  status: ProfileApprovalStatus;
  createdAtTimestamp: number;
  approvedAt?: unknown;
  updatedAt?: unknown;
}

const AVATAR_GRADIENTS = [
  'from-emerald-600 to-teal-700',
  'from-sky-600 to-indigo-700',
  'from-teal-600 to-cyan-700',
  'from-blue-600 to-indigo-800',
  'from-emerald-700 to-green-800',
  'from-amber-600 to-orange-700',
];

function computeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function pickAvatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

/**
 * Deterministically maps any raw category label (e.g. from provider registration)
 * to one of the 12 official SkillConnect MarketplaceCategoryId values.
 */
export function mapRawCategoryToMarketplaceCategoryId(
  rawCategory: string
): MarketplaceCategoryId {
  const clean = (rawCategory || '').trim().toLowerCase();

  // 1. Direct match by category ID or exact name
  for (const cat of SERVICE_CATEGORIES) {
    if (cat.id === clean || cat.name.toLowerCase() === clean) {
      return cat.id;
    }
  }

  // 2. Semantic mapping for registration form options & Indian trade/digital categories
  if (
    clean.includes('website') ||
    clean.includes('web dev') ||
    clean.includes('frontend') ||
    clean.includes('ui/ux') ||
    clean.includes('wordpress') ||
    clean.includes('landing page')
  ) {
    return 'web-development-design';
  }
  if (
    clean.includes('book cover') ||
    clean.includes('ebook cover') ||
    clean.includes('publishing design')
  ) {
    return 'book-cover-design';
  }
  if (
    clean.includes('graphic') ||
    clean.includes('logo') ||
    clean.includes('branding') ||
    clean.includes('poster') ||
    clean.includes('illustration')
  ) {
    return 'graphic-design';
  }
  if (
    clean.includes('video') ||
    clean.includes('animation') ||
    clean.includes('motion') ||
    clean.includes('reel') ||
    clean.includes('youtube')
  ) {
    return 'video-animation';
  }
  if (
    clean.includes('marketing') ||
    clean.includes('seo') ||
    clean.includes('social media') ||
    clean.includes('ads') ||
    clean.includes('growth')
  ) {
    return 'digital-marketing';
  }
  if (
    clean.includes('content') ||
    clean.includes('writing') ||
    clean.includes('translation') ||
    clean.includes('copywriting') ||
    clean.includes('blog')
  ) {
    return 'writing-translation';
  }
  if (
    clean.includes('data entry') ||
    clean.includes('admin') ||
    clean.includes('excel') ||
    clean.includes('virtual assistant') ||
    clean.includes('crm')
  ) {
    return 'data-entry-admin';
  }
  if (
    clean.includes('software') ||
    clean.includes('programming') ||
    clean.includes('technology') ||
    clean.includes('app dev') ||
    clean.includes('mobile app') ||
    clean.includes('python') ||
    clean.includes('firebase') ||
    clean.includes('api')
  ) {
    return 'programming-technology';
  }
  if (
    clean.includes('business') ||
    clean.includes('consulting') ||
    clean.includes('financial') ||
    clean.includes('strategy') ||
    clean.includes('professional services')
  ) {
    return 'business-consulting';
  }
  if (
    clean.includes('architecture') ||
    clean.includes('interior') ||
    clean.includes('cad') ||
    clean.includes('3d floor') ||
    clean.includes('electrical') ||
    clean.includes('plumbing') ||
    clean.includes('carpentry')
  ) {
    return 'architecture-interior';
  }
  if (
    clean.includes('photo') ||
    clean.includes('image edit') ||
    clean.includes('retouch') ||
    clean.includes('lightroom') ||
    clean.includes('photoshop')
  ) {
    return 'image-editing';
  }

  // 3. Keyword fallback scan across SERVICE_CATEGORIES
  for (const cat of SERVICE_CATEGORIES) {
    if (cat.keywords.some((kw) => clean.includes(kw.toLowerCase()))) {
      return cat.id;
    }
  }

  return 'other-creative';
}

export function getCategoryNameById(categoryId: MarketplaceCategoryId): string {
  const found = SERVICE_CATEGORIES.find((c) => c.id === categoryId);
  return found ? found.name : 'Other Creative Services';
}

/**
 * Automatically resolves primary and multi-category assignments for a provider profile.
 * Supports primary category + optional additional categories array without duplicates.
 */
export function resolveProviderCategories(
  primaryRawCategory: string,
  additionalRawCategories?: unknown
): {
  primaryCategoryId: MarketplaceCategoryId;
  primaryCategoryName: string;
  categoryIds: MarketplaceCategoryId[];
  categoryNames: string[];
} {
  const primaryCategoryId = mapRawCategoryToMarketplaceCategoryId(primaryRawCategory);
  const primaryCategoryName = getCategoryNameById(primaryCategoryId);

  const uniqueIds = new Set<MarketplaceCategoryId>([primaryCategoryId]);

  if (Array.isArray(additionalRawCategories)) {
    additionalRawCategories.forEach((item) => {
      if (typeof item === 'string' && item.trim()) {
        uniqueIds.add(mapRawCategoryToMarketplaceCategoryId(item));
      }
    });
  } else if (typeof additionalRawCategories === 'string' && additionalRawCategories.trim()) {
    additionalRawCategories
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((item) => {
        uniqueIds.add(mapRawCategoryToMarketplaceCategoryId(item));
      });
  }

  const categoryIds = Array.from(uniqueIds).slice(0, 6);
  const categoryNames = categoryIds.map((id) => getCategoryNameById(id));

  return {
    primaryCategoryId,
    primaryCategoryName,
    categoryIds,
    categoryNames,
  };
}

/**
 * Extracts clean public skill tags from explicit skills array/string or category keywords.
 */
export function resolveProviderSkills(
  rawSkills: unknown,
  primaryCategoryId: MarketplaceCategoryId,
  rawCategory: string
): string[] {
  const skillSet = new Set<string>();

  if (Array.isArray(rawSkills)) {
    rawSkills.forEach((s) => {
      if (typeof s === 'string' && s.trim().length >= 2) {
        skillSet.add(s.trim().slice(0, 40));
      }
    });
  } else if (typeof rawSkills === 'string' && rawSkills.trim()) {
    rawSkills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length >= 2)
      .forEach((s) => skillSet.add(s.slice(0, 40)));
  }

  if (rawCategory && rawCategory.trim().length >= 2) {
    skillSet.add(rawCategory.trim().slice(0, 40));
  }

  if (skillSet.size < 3) {
    const catMeta = SERVICE_CATEGORIES.find((c) => c.id === primaryCategoryId);
    if (catMeta) {
      catMeta.keywords.slice(0, 4).forEach((kw) => {
        const formatted = kw
          .split(' ')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        skillSet.add(formatted);
      });
    }
  }

  return Array.from(skillSet).slice(0, 8);
}

/**
 * Builds a strictly sanitized public profile payload from a raw `/service_providers/{providerId}` document.
 * NEVER includes private PII (`email`, `phone`, `otpVerificationToken`, `verifiedUid`).
 */
export function buildSanitizedPublicProfilePayload(
  providerId: string,
  rawDoc: Record<string, unknown>,
  targetStatus: ProfileApprovalStatus
): Record<string, unknown> {
  const fullName = String(rawDoc.fullName || 'Verified Professional')
    .trim()
    .slice(0, 100);
  const rawCategory = String(rawDoc.category || 'Other Creative Services')
    .trim()
    .slice(0, 60);

  const { primaryCategoryId, primaryCategoryName, categoryIds, categoryNames } =
    resolveProviderCategories(rawCategory, rawDoc.categories);

  const skills = resolveProviderSkills(rawDoc.skills, primaryCategoryId, rawCategory);

  const explicitTitle =
    typeof rawDoc.professionalTitle === 'string' && rawDoc.professionalTitle.trim().length >= 2
      ? rawDoc.professionalTitle.trim().slice(0, 100)
      : `${rawCategory} Specialist`;

  const city = String(rawDoc.city || 'India')
    .trim()
    .slice(0, 60);
  const state = String(rawDoc.state || 'India')
    .trim()
    .slice(0, 60);
  const experienceYears = Math.min(
    50,
    Math.max(0, Math.round(Number(rawDoc.experienceYears) || 0))
  );
  const bio = String(rawDoc.bio || 'Verified SkillConnect service professional.')
    .trim()
    .slice(0, 1000);

  const createdAtTimestamp =
    typeof rawDoc.createdAtTimestamp === 'number' && Number.isFinite(rawDoc.createdAtTimestamp)
      ? rawDoc.createdAtTimestamp
      : Date.now();

  const payload: Record<string, unknown> = {
    providerId: providerId.slice(0, 128),
    fullName,
    professionalTitle: explicitTitle,
    avatarInitials: computeInitials(fullName),
    avatarBg: pickAvatarGradient(providerId + fullName),
    primaryCategoryId,
    primaryCategoryName,
    categoryIds,
    categoryNames,
    rawCategory,
    skills,
    city,
    state,
    experienceYears,
    bio,
    verified: targetStatus === 'approved',
    status: targetStatus,
    createdAtTimestamp,
    updatedAt: serverTimestamp(),
  };

  if (typeof rawDoc.companyName === 'string' && rawDoc.companyName.trim()) {
    payload.companyName = rawDoc.companyName.trim().slice(0, 120);
  }
  if (
    typeof rawDoc.portfolioUrl === 'string' &&
    /^https?:\/\/.+/i.test(rawDoc.portfolioUrl.trim())
  ) {
    payload.portfolioUrl = rawDoc.portfolioUrl.trim().slice(0, 300);
  }
  if (typeof rawDoc.photoUrl === 'string' && rawDoc.photoUrl.trim()) {
    payload.photoUrl = rawDoc.photoUrl.trim().slice(0, 500);
  }

  return payload;
}

/**
 * Synchronizes a provider's public projection in `/published_profiles/{providerId}` when an admin
 * approves, rejects, or suspends a profile in the CMS.
 *
 * - Uses deterministic document ID `providerId` so duplicate listings are impossible.
 * - On `approved`: writes/overwrites `/published_profiles/{providerId}` with `status: 'approved'` and auto-mapped categories.
 * - On `rejected` | `suspended` | `pending_verification`: deletes `/published_profiles/{providerId}` so it immediately disappears from public listings in real time.
 */
export async function syncPublishedProfileForProvider(
  providerId: string,
  rawDoc: Record<string, unknown>,
  newStatus: 'pending_verification' | 'approved' | 'rejected' | 'active' | 'suspended'
): Promise<{
  published: boolean;
  primaryCategoryId: MarketplaceCategoryId;
  primaryCategoryName: string;
  categoryIds: MarketplaceCategoryId[];
  categoryNames: string[];
}> {
  const rawCategory = String(rawDoc.category || 'Other Creative Services');
  const categoryInfo = resolveProviderCategories(rawCategory, rawDoc.categories);
  const path = `published_profiles/${providerId}`;

  if (newStatus === 'approved' || newStatus === 'active') {
    try {
      const publicPayload = buildSanitizedPublicProfilePayload(providerId, rawDoc, 'approved');
      await setDoc(doc(db, 'published_profiles', providerId), publicPayload);
      return {
        published: true,
        ...categoryInfo,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  } else {
    try {
      await deleteDoc(doc(db, 'published_profiles', providerId));
    } catch {
      // Ignore if document wasn't published yet
    }
  }

  return {
    published: false,
    ...categoryInfo,
  };
}

/**
 * Subscribe in real time (`onSnapshot`) to all CMS-approved public profiles in `/published_profiles`.
 * Whenever an admin approves, rejects, or suspends a profile in `/founder-cms`,
 * the public website updates automatically without a page reload.
 */
export function subscribeToApprovedPublicProfiles(
  onUpdate: (profiles: PublishedProviderProfile[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(
    collection(db, 'published_profiles'),
    where('status', '==', 'approved'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const byProviderId = new Map<string, PublishedProviderProfile>();

      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.status !== 'approved') return;

        const providerId = String(d.providerId || docSnap.id);
        const rawCategory = String(d.rawCategory || d.primaryCategoryName || 'General');
        const resolved = resolveProviderCategories(
          rawCategory,
          Array.isArray(d.categoryIds) ? d.categoryIds : undefined
        );

        const profile: PublishedProviderProfile = {
          id: docSnap.id,
          providerId,
          fullName: String(d.fullName || 'Verified Professional'),
          companyName: typeof d.companyName === 'string' ? d.companyName : undefined,
          professionalTitle: String(
            d.professionalTitle || `${resolved.primaryCategoryName} Specialist`
          ),
          photoUrl: typeof d.photoUrl === 'string' ? d.photoUrl : undefined,
          avatarInitials: String(
            d.avatarInitials || computeInitials(String(d.fullName || 'SC'))
          ),
          avatarBg: String(d.avatarBg || pickAvatarGradient(providerId)),
          primaryCategoryId:
            (d.primaryCategoryId as MarketplaceCategoryId) || resolved.primaryCategoryId,
          primaryCategoryName: String(
            d.primaryCategoryName || resolved.primaryCategoryName
          ),
          categoryIds:
            Array.isArray(d.categoryIds) && d.categoryIds.length > 0
              ? (d.categoryIds as MarketplaceCategoryId[])
              : resolved.categoryIds,
          categoryNames:
            Array.isArray(d.categoryNames) && d.categoryNames.length > 0
              ? (d.categoryNames as string[])
              : resolved.categoryNames,
          rawCategory,
          skills:
            Array.isArray(d.skills) && d.skills.length > 0
              ? d.skills.map(String)
              : resolveProviderSkills(undefined, resolved.primaryCategoryId, rawCategory),
          city: String(d.city || 'India'),
          state: String(d.state || 'India'),
          experienceYears: Number(d.experienceYears) || 1,
          portfolioUrl: typeof d.portfolioUrl === 'string' ? d.portfolioUrl : undefined,
          bio: String(d.bio || ''),
          verified: true,
          status: 'approved',
          createdAtTimestamp: Number(d.createdAtTimestamp) || Date.now(),
          approvedAt: d.approvedAt,
          updatedAt: d.updatedAt,
        };

        byProviderId.set(providerId, profile);
      });

      const sorted = Array.from(byProviderId.values()).sort(
        (a, b) => b.createdAtTimestamp - a.createdAtTimestamp
      );
      onUpdate(sorted);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}
