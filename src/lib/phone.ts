/** Nigerian national format: 11 digits starting with 0 (e.g. 08012345678). */
const LOCAL_11 = /^0\d{10}$/;

/** Strip non-digits for validation and storage. */
export function normalizeNigerianPhone(input: string): string {
  return input.replace(/\D/g, '');
}

export function isValidNigerianPhoneLocal(input: string): boolean {
  return LOCAL_11.test(normalizeNigerianPhone(input));
}

/** Display helper: groups as 0XX XXX XXXX (11 digits). */
export function formatNigerianPhoneDisplay(digits: string): string {
  const d = normalizeNigerianPhone(digits);
  if (d.length <= 4) return d;
  if (d.length <= 7) return `${d.slice(0, 4)} ${d.slice(4)}`;
  return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7, 11)}`;
}
