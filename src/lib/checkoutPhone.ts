/** Strip an Indian country prefix only when it precedes a full mobile number. */
export function isValidCheckoutPhone(phone: string, international: boolean): boolean {
  const digits = phone.replace(/\D/g, "");
  if (international) return digits.length >= 8 && digits.length <= 15;
  const mobile = digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits;
  return /^[6-9]\d{9}$/.test(mobile);
}