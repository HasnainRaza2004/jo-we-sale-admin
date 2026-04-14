import { parsePhoneNumber } from 'react-phone-number-input';

export const DEFAULT_PHONE_COUNTRY = 'ZA';

/** Normalize to E.164 for API; keeps partial international strings that start with "+". */
export const toInternationalE164 = (val) => {
  const s = val != null ? String(val).trim() : '';
  if (!s) return '';
  try {
    const parsed = parsePhoneNumber(s, DEFAULT_PHONE_COUNTRY);
    if (parsed) return parsed.format('E.164');
  } catch {
    /* ignore */
  }
  return s.startsWith('+') ? s : '';
};
