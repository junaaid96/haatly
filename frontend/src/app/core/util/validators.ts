import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Luhn checksum validator for card numbers (spaces allowed). */
export function luhnValidator(control: AbstractControl<string>): ValidationErrors | null {
  const digits = (control.value ?? '').replace(/\s+/g, '');
  if (!/^\d{12,19}$/.test(digits)) return { card: true };
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0 ? null : { card: true };
}

/** MM/YY expiry in the future. */
export function cardExpiryValidator(control: AbstractControl<string>, now = new Date()): ValidationErrors | null {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec((control.value ?? '').trim());
  if (!m) return { expiry: true };
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  const endOfMonth = new Date(year, month, 1);
  return endOfMonth > now ? null : { expiry: true };
}
