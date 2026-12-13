import React, { useState } from 'react';
import { Phone, CheckCircle2, AlertCircle } from 'lucide-react';
import { COUNTRY_DIAL_CODES, validateMobileNumber } from '../utils/validation';

interface PhoneInputFieldProps {
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
  phoneNumber: string;
  onPhoneNumberChange: (num: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  externalError?: string | null;
  id?: string;
}

export const PhoneInputField: React.FC<PhoneInputFieldProps> = ({
  countryCode,
  onCountryCodeChange,
  phoneNumber,
  onPhoneNumberChange,
  label = 'Mobile Number',
  placeholder,
  disabled = false,
  externalError,
  id = 'mobile-number-input',
}) => {
  const [touched, setTouched] = useState(false);

  const selectedCountry =
    COUNTRY_DIAL_CODES.find((c) => c.code === countryCode) || COUNTRY_DIAL_CODES[0];

  const validation = validateMobileNumber(countryCode, phoneNumber);
  const showError = Boolean(externalError) || (touched && !validation.valid);
  const errorMessage = externalError || (touched && !validation.valid ? validation.error : null);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <label
          htmlFor={id}
          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
        >
          {label} <span className="text-rose-400">*</span>
        </label>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-[10px] font-semibold text-rose-300">
          Required
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative sm:w-44 shrink-0">
          <select
            aria-label="Country Dial Code"
            value={countryCode}
            disabled={disabled}
            onChange={(e) => {
              onCountryCodeChange(e.target.value);
              if (phoneNumber.trim()) setTouched(true);
            }}
            className="w-full px-3 py-3 rounded-xl bg-slate-950/90 border border-slate-800 text-white text-sm focus:outline-none focus:border-cyan-500/60 transition-colors disabled:opacity-60"
          >
            {COUNTRY_DIAL_CODES.map((c) => (
              <option key={`${c.iso}-${c.code}`} value={c.code}>
                {c.country}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex-1">
          <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id={id}
            type="tel"
            inputMode="numeric"
            required
            disabled={disabled}
            value={phoneNumber}
            onBlur={() => setTouched(true)}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^0-9\s-]/g, '');
              onPhoneNumberChange(cleaned);
            }}
            placeholder={
              placeholder ||
              (countryCode === '+91'
                ? '10-digit Indian mobile (e.g., 9876543210)'
                : `Enter ${selectedCountry.minDigits}-${selectedCountry.maxDigits} digit mobile number`)
            }
            className={`w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950/90 border text-white placeholder-slate-600 text-sm focus:outline-none transition-colors disabled:opacity-60 ${
              showError
                ? 'border-rose-500/60 focus:border-rose-400'
                : validation.valid
                ? 'border-emerald-500/50 focus:border-emerald-400'
                : 'border-slate-800 focus:border-cyan-500/60'
            }`}
          />
          {validation.valid && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>
      </div>

      {showError && errorMessage ? (
        <div className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-300">
          <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      ) : validation.valid ? (
        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Valid mobile number ({validation.e164})</span>
        </div>
      ) : (
        <p className="mt-1 text-[11px] text-slate-500">
          {countryCode === '+91'
            ? 'Indian mobile numbers must be 10 digits starting with 6, 7, 8, or 9.'
            : `International mobile number (${selectedCountry.country} ${selectedCountry.code}, ${selectedCountry.minDigits}–${selectedCountry.maxDigits} digits).`}
        </p>
      )}
    </div>
  );
};
