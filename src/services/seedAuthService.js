const ITERATIONS = 210_000;

function bytesToHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  return new Uint8Array(hex.match(/.{1,2}/g).map(byte => Number.parseInt(byte, 16)));
}

async function derivePasswordHash(password, salt, iterations) {
  if (!globalThis.crypto?.subtle) throw new Error('Password hashing requires HTTPS or localhost.');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
  return bytesToHex(new Uint8Array(bits));
}

export async function createSeedPasswordRecord(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await derivePasswordHash(password, salt, ITERATIONS);
  return { passwordHash, passwordSalt: bytesToHex(salt), passwordIterations: ITERATIONS };
}

export async function verifySeedPassword(user, password) {
  if (user?.passwordHash && user?.passwordSalt) {
    if (!/^[\da-f]{32}$/i.test(user.passwordSalt)) return false;
    const storedIterations = Number(user.passwordIterations);
    const iterations = storedIterations >= 100_000 && storedIterations <= 500_000 ? storedIterations : ITERATIONS;
    try {
      const hash = await derivePasswordHash(password, hexToBytes(user.passwordSalt), iterations);
      return hash === user.passwordHash;
    } catch {
      return false;
    }
  }
  // Support accounts created by older demo builds; callers should migrate them on success.
  return typeof user?.password === 'string' && user.password === password;
}
