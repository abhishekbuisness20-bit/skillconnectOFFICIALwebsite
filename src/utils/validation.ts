export interface CountryDialOption {
  code: string;
  country: string;
  iso: string;
  minDigits: number;
  maxDigits: number;
  placeholder: string;
}

export const COUNTRY_DIAL_CODES: CountryDialOption[] = [
  { code: '+91', country: 'India (+91)', iso: 'IN', minDigits: 10, maxDigits: 10, placeholder: '98765 43210' },
  { code: '+1', country: 'USA / Canada (+1)', iso: 'US', minDigits: 10, maxDigits: 10, placeholder: '415 555 2671' },
  { code: '+44', country: 'United Kingdom (+44)', iso: 'GB', minDigits: 10, maxDigits: 10, placeholder: '7700 900077' },
  { code: '+971', country: 'UAE (+971)', iso: 'AE', minDigits: 9, maxDigits: 9, placeholder: '50 123 4567' },
  { code: '+65', country: 'Singapore (+65)', iso: 'SG', minDigits: 8, maxDigits: 8, placeholder: '8123 4567' },
  { code: '+61', country: 'Australia (+61)', iso: 'AU', minDigits: 9, maxDigits: 9, placeholder: '412 345 678' },
  { code: '+49', country: 'Germany (+49)', iso: 'DE', minDigits: 10, maxDigits: 11, placeholder: '151 23456789' },
  { code: '+33', country: 'France (+33)', iso: 'FR', minDigits: 9, maxDigits: 9, placeholder: '6 12 34 56 78' },
  { code: '+81', country: 'Japan (+81)', iso: 'JP', minDigits: 10, maxDigits: 10, placeholder: '90 1234 5678' },
  { code: '+966', country: 'Saudi Arabia (+966)', iso: 'SA', minDigits: 9, maxDigits: 9, placeholder: '50 123 4567' },
  { code: '+974', country: 'Qatar (+974)', iso: 'QA', minDigits: 8, maxDigits: 8, placeholder: '3312 3456' },
  { code: '+60', country: 'Malaysia (+60)', iso: 'MY', minDigits: 9, maxDigits: 10, placeholder: '12 345 6789' },
  { code: '+94', country: 'Sri Lanka (+94)', iso: 'LK', minDigits: 9, maxDigits: 9, placeholder: '71 234 5678' },
  { code: '+977', country: 'Nepal (+977)', iso: 'NP', minDigits: 10, maxDigits: 10, placeholder: '984 1234567' },
  { code: '+880', country: 'Bangladesh (+880)', iso: 'BD', minDigits: 10, maxDigits: 10, placeholder: '1712 345678' },
  { code: '+27', country: 'South Africa (+27)', iso: 'ZA', minDigits: 9, maxDigits: 9, placeholder: '82 123 4567' },
  { code: '+31', country: 'Netherlands (+31)', iso: 'NL', minDigits: 9, maxDigits: 9, placeholder: '6 12345678' },
  { code: '+41', country: 'Switzerland (+41)', iso: 'CH', minDigits: 9, maxDigits: 9, placeholder: '78 123 45 67' },
];

const DISPOSABLE_OR_RESERVED_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.org',
  'invalid.com',
  'localhost',
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'fakeinbox.com',
  'sharklasers.com',
  'getnada.com',
  'throwawaymail.com',
  'maildrop.cc',
  'dispostable.com',
]);

const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'hotmial.com': 'hotmail.com',
};

export interface EmailFormatValidationResult {
  valid: boolean;
  normalizedEmail: string;
  domain: string;
  error?: string;
}

/**
 * Strictly validates email format and rejects malformed, typo, or disposable addresses.
 * NOTE: Format validation alone NEVER marks an email as verified. Real inbox ownership
 * verification must still be completed via Firebase Authentication.
 */
export function validateEmailFormat(rawEmail: string): EmailFormatValidationResult {
  const trimmed = (rawEmail || '').trim().toLowerCase();

  if (!trimmed) {
    return {
      valid: false,
      normalizedEmail: '',
      domain: '',
      error: 'Please enter your email address.',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: '',
      error: 'Email address cannot contain spaces.',
    };
  }

  if (trimmed.length < 6 || trimmed.length > 120) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: '',
      error: 'Email address must be between 6 and 120 characters.',
    };
  }

  const parts = trimmed.split('@');
  if (parts.length !== 2) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: '',
      error: 'Email address must contain a single "@" symbol separating username and domain.',
    };
  }

  const [localPart, domainPart] = parts;

  if (!localPart || localPart.length > 64) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart || '',
      error: 'The username before "@" is missing or exceeds 64 characters.',
    };
  }

  if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart,
      error: 'Email username cannot start, end, or contain consecutive dots.',
    };
  }

  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(localPart)) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart,
      error: 'Email username contains invalid characters.',
    };
  }

  if (!domainPart || domainPart.length < 4 || domainPart.length > 253) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart || '',
      error: 'Please enter a valid email domain (e.g., domain.com).',
    };
  }

  if (domainPart.startsWith('.') || domainPart.endsWith('.') || domainPart.includes('..')) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart,
      error: 'Email domain contains invalid dot placement.',
    };
  }

  if (COMMON_DOMAIN_TYPOS[domainPart]) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart,
      error: `Invalid or mistyped email domain "${domainPart}". Did you mean "${COMMON_DOMAIN_TYPOS[domainPart]}"?`,
    };
  }

  if (DISPOSABLE_OR_RESERVED_DOMAINS.has(domainPart)) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart,
      error: 'Disposable, placeholder, or test email domains are not permitted. Please use your real email inbox.',
    };
  }

  const domainLabels = domainPart.split('.');
  if (domainLabels.length < 2) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart,
      error: 'Email domain must include a valid top-level domain (such as .com, .in, .org).',
    };
  }

  for (const label of domainLabels) {
    if (!label || label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)) {
      return {
        valid: false,
        normalizedEmail: trimmed,
        domain: domainPart,
        error: 'Email domain contains an invalid hostname segment.',
      };
    }
  }

  const tld = domainLabels[domainLabels.length - 1];
  if (!/^[a-z]{2,24}$/i.test(tld)) {
    return {
      valid: false,
      normalizedEmail: trimmed,
      domain: domainPart,
      error: 'Email top-level domain must be a valid alphabetic extension (at least 2 letters).',
    };
  }

  return {
    valid: true,
    normalizedEmail: trimmed,
    domain: domainPart,
  };
}

export interface MobileValidationResult {
  valid: boolean;
  countryCode: string;
  nationalNumber: string;
  e164: string;
  displayFormatted: string;
  error?: string;
}

const DUMMY_SUBSCRIBER_NUMBERS = new Set([
  '0000000000',
  '1111111111',
  '2222222222',
  '3333333333',
  '4444444444',
  '5555555555',
  '6666666666',
  '7777777777',
  '8888888888',
  '9999999999',
  '1234567890',
  '0123456789',
  '9876543210',
  '9000000000',
  '8000000000',
  '7000000000',
  '6000000000',
]);

/**
 * Validates a mandatory mobile number and country code.
 * Supports Indian mobile numbers (+91, 10 digits starting 6-9) and international E.164 numbers.
 */
export function validateMobileNumber(
  rawCountryCode: string,
  rawNationalInput: string
): MobileValidationResult {
  const countryCode = (rawCountryCode || '+91').trim();
  if (!/^\+[1-9][0-9]{0,3}$/.test(countryCode)) {
    return {
      valid: false,
      countryCode,
      nationalNumber: '',
      e164: '',
      displayFormatted: '',
      error: 'Please select a valid country code (e.g., +91).',
    };
  }

  const trimmedInput = (rawNationalInput || '').trim();
  if (!trimmedInput) {
    return {
      valid: false,
      countryCode,
      nationalNumber: '',
      e164: '',
      displayFormatted: '',
      error: 'Mobile number is mandatory. Please enter your mobile number.',
    };
  }

  // Reject alphabetic or unexpected symbols (only allow digits, spaces, hyphens, parentheses, and optional leading +)
  if (!/^[0-9+\s()-]+$/.test(trimmedInput)) {
    return {
      valid: false,
      countryCode,
      nationalNumber: '',
      e164: '',
      displayFormatted: '',
      error: 'Mobile number can only contain digits (0–9). Letters and special characters are not allowed.',
    };
  }

  let digitsOnly = trimmedInput.replace(/[^0-9]/g, '');

  // If the user pasted the country code inside the subscriber input (e.g. "+91 9876543210" or "919876543210" for +91)
  const ccDigits = countryCode.slice(1);
  if (trimmedInput.startsWith(countryCode)) {
    digitsOnly = digitsOnly.slice(ccDigits.length);
  } else if (countryCode === '+91' && digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    digitsOnly = digitsOnly.slice(2);
  } else if (countryCode === '+91' && digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    digitsOnly = digitsOnly.slice(1);
  } else if (countryCode !== '+91' && digitsOnly.startsWith('0') && digitsOnly.length > 9) {
    digitsOnly = digitsOnly.slice(1);
  }

  if (!digitsOnly) {
    return {
      valid: false,
      countryCode,
      nationalNumber: '',
      e164: '',
      displayFormatted: '',
      error: 'Please enter your mobile subscriber number.',
    };
  }

  const dialConfig = COUNTRY_DIAL_CODES.find((c) => c.code === countryCode);

  if (countryCode === '+91') {
    if (digitsOnly.length !== 10) {
      return {
        valid: false,
        countryCode,
        nationalNumber: digitsOnly,
        e164: '',
        displayFormatted: '',
        error: `Indian mobile number (+91) must be exactly 10 digits (currently ${digitsOnly.length} digit${digitsOnly.length === 1 ? '' : 's'}).`,
      };
    }
    if (!/^[6-9][0-9]{9}$/.test(digitsOnly)) {
      return {
        valid: false,
        countryCode,
        nationalNumber: digitsOnly,
        e164: '',
        displayFormatted: '',
        error: 'Indian mobile numbers (+91) must start with 6, 7, 8, or 9.',
      };
    }
  } else if (dialConfig) {
    if (digitsOnly.length < dialConfig.minDigits || digitsOnly.length > dialConfig.maxDigits) {
      const lenDesc =
        dialConfig.minDigits === dialConfig.maxDigits
          ? `exactly ${dialConfig.minDigits} digits`
          : `between ${dialConfig.minDigits} and ${dialConfig.maxDigits} digits`;
      return {
        valid: false,
        countryCode,
        nationalNumber: digitsOnly,
        e164: '',
        displayFormatted: '',
        error: `Mobile number for ${dialConfig.country} must be ${lenDesc}.`,
      };
    }
    if (countryCode === '+1' && !/^[2-9][0-9]{2}[2-9][0-9]{6}$/.test(digitsOnly)) {
      return {
        valid: false,
        countryCode,
        nationalNumber: digitsOnly,
        e164: '',
        displayFormatted: '',
        error: 'Please enter a valid 10-digit North American (+1) mobile number.',
      };
    }
  } else {
    if (digitsOnly.length < 7 || digitsOnly.length > 12) {
      return {
        valid: false,
        countryCode,
        nationalNumber: digitsOnly,
        e164: '',
        displayFormatted: '',
        error: 'International mobile number must contain between 7 and 12 subscriber digits.',
      };
    }
  }

  // Reject dummy / repetitive digits
  if (DUMMY_SUBSCRIBER_NUMBERS.has(digitsOnly) || /(\d)\1{7,}/.test(digitsOnly)) {
    return {
      valid: false,
      countryCode,
      nationalNumber: digitsOnly,
      e164: '',
      displayFormatted: '',
      error: 'Please enter a real, active mobile number (repetitive or test digits are not accepted).',
    };
  }

  const e164 = `${countryCode}${digitsOnly}`;
  if (!/^\+[1-9][0-9]{7,14}$/.test(e164)) {
    return {
      valid: false,
      countryCode,
      nationalNumber: digitsOnly,
      e164: '',
      displayFormatted: '',
      error: 'Invalid E.164 mobile number format.',
    };
  }

  const displayFormatted =
    countryCode === '+91' && digitsOnly.length === 10
      ? `+91 ${digitsOnly.slice(0, 5)} ${digitsOnly.slice(5)}`
      : `${countryCode} ${digitsOnly}`;

  return {
    valid: true,
    countryCode,
    nationalNumber: digitsOnly,
    e164,
    displayFormatted,
  };
}

/**
 * Parses a full E.164 or combined phone string and validates it.
 */
export function parseAndValidateFullPhone(
  rawFullPhone: string,
  fallbackCountryCode = '+91'
): MobileValidationResult {
  const trimmed = (rawFullPhone || '').trim();
  if (!trimmed) {
    return validateMobileNumber(fallbackCountryCode, '');
  }

  if (trimmed.startsWith('+')) {
    // Match longest known dial code first
    const sortedCodes = [...COUNTRY_DIAL_CODES].sort((a, b) => b.code.length - a.code.length);
    for (const option of sortedCodes) {
      if (trimmed.startsWith(option.code)) {
        const subscriberPart = trimmed.slice(option.code.length).trim();
        return validateMobileNumber(option.code, subscriberPart);
      }
    }
    const genericMatch = trimmed.match(/^(\+[1-9][0-9]{0,2})\s*(.+)$/);
    if (genericMatch) {
      return validateMobileNumber(genericMatch[1], genericMatch[2]);
    }
  }

  return validateMobileNumber(fallbackCountryCode, trimmed);
}
