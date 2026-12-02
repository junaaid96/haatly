import { FormControl } from '@angular/forms';
import { cardExpiryValidator, luhnValidator } from './validators';

describe('card validators', () => {
  it('accepts Luhn-valid numbers with spaces', () => {
    expect(luhnValidator(new FormControl('4242 4242 4242 4242', { nonNullable: true }))).toBeNull();
    expect(luhnValidator(new FormControl('4000 0000 0000 0002', { nonNullable: true }))).toBeNull();
  });

  it('rejects wrong checksums and non-digits', () => {
    expect(luhnValidator(new FormControl('4242 4242 4242 4241', { nonNullable: true }))).toEqual({ card: true });
    expect(luhnValidator(new FormControl('abcd', { nonNullable: true }))).toEqual({ card: true });
  });

  it('validates MM/YY expiry against "now"', () => {
    const now = new Date(2026, 11, 3); // Dec 2026
    expect(cardExpiryValidator(new FormControl('12/26', { nonNullable: true }), now)).toBeNull();
    expect(cardExpiryValidator(new FormControl('11/26', { nonNullable: true }), now)).toEqual({ expiry: true });
    expect(cardExpiryValidator(new FormControl('13/30', { nonNullable: true }), now)).toEqual({ expiry: true });
  });
});
