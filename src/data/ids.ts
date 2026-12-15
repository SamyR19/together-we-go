/**
 * Makes a random id in the standard "UUID" shape, like
 * "3b241101-e2bb-4255-8caf-4136c566a962". The database uses the same
 * shape, so an idea made on this phone keeps the same id once it syncs.
 * (The old `prefix` argument is still accepted but no longer used.)
 */
export function newId(_prefix = ''): string {
  const hex = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) out += '-';
    else if (i === 14) out += '4';
    else if (i === 19) out += hex[8 + Math.floor(Math.random() * 4)];
    else out += hex[Math.floor(Math.random() * 16)];
  }
  return out;
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** 6-character join code with no look-alike letters (same rule as the database). */
export function newJoinCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  return code;
}
