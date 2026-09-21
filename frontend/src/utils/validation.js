const PHONE_REGEX = /^[6-9][0-9]{9}$/;

export function normalizePhone(phone = "") {
  return String(phone).replace(/\D/g, "").slice(0, 10);
}

export function isValidPhone(phone) {
  if (!phone) return false;
  return PHONE_REGEX.test(normalizePhone(phone));
}

export const PHONE_ERROR_MESSAGE =
  "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.";

export const ENQUIRER_TYPES = [
  "Student",
  "Working Professional",
  "Business / Office",
  "Other"
];