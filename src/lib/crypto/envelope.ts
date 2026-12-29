export const ENVELOPE_VERSION = 1 as const;
export const PBKDF2_ITERATIONS = 600_000;
export const MAX_ENVELOPE_BYTES = 768 * 1024;
export const MAX_PLAINTEXT_BYTES = 512 * 1024;

export interface EncryptedEnvelope {
  version: typeof ENVELOPE_VERSION;
  cipher: "AES-256-GCM";
  kdf: "PBKDF2-SHA-256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });
const MIN_ITERATIONS = 100_000;
const MAX_ITERATIONS = 1_000_000;

/** Copy bytes into a standalone ArrayBuffer accepted by strict DOM BufferSource types. */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function getSubtleCrypto(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Web Crypto is unavailable. Use a modern browser over HTTPS or the desktop app.");
  }
  return globalThis.crypto.subtle;
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64Url(value: string, field: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(value) || value.length > MAX_ENVELOPE_BYTES * 2) {
    throw new Error(`Invalid ${field} encoding.`);
  }
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error(`Invalid ${field} encoding.`);
  }
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const material = await subtle.importKey("raw", textEncoder.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: toArrayBuffer(salt), iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export function parseEnvelope(input: unknown): EncryptedEnvelope {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("The encrypted dossier must be a JSON object.");
  }
  const value = input as Record<string, unknown>;
  if (
    value.version !== ENVELOPE_VERSION ||
    value.cipher !== "AES-256-GCM" ||
    value.kdf !== "PBKDF2-SHA-256" ||
    typeof value.iterations !== "number" ||
    !Number.isInteger(value.iterations) ||
    value.iterations < MIN_ITERATIONS ||
    value.iterations > MAX_ITERATIONS ||
    typeof value.salt !== "string" ||
    typeof value.iv !== "string" ||
    typeof value.ciphertext !== "string"
  ) {
    throw new Error("Unsupported or malformed encrypted dossier format.");
  }

  const salt = decodeBase64Url(value.salt, "salt");
  const iv = decodeBase64Url(value.iv, "IV");
  const ciphertext = decodeBase64Url(value.ciphertext, "ciphertext");
  if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16 || ciphertext.length > MAX_ENVELOPE_BYTES) {
    throw new Error("The encrypted dossier has invalid cryptographic field lengths.");
  }

  return {
    version: ENVELOPE_VERSION,
    cipher: "AES-256-GCM",
    kdf: "PBKDF2-SHA-256",
    iterations: value.iterations,
    salt: value.salt,
    iv: value.iv,
    ciphertext: value.ciphertext
  };
}

export async function encryptText(plaintext: string, passphrase: string): Promise<EncryptedEnvelope> {
  const content = textEncoder.encode(plaintext);
  if (content.byteLength === 0) throw new Error("Enter content before encrypting.");
  if (content.byteLength > MAX_PLAINTEXT_BYTES) throw new Error("Content exceeds the 512 KB encryption limit.");
  if (passphrase.length < 12) throw new Error("Use a passphrase with at least 12 characters.");
  if (passphrase.length > 256) throw new Error("Passphrase must be 256 characters or fewer.");

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt, PBKDF2_ITERATIONS);
  const encrypted = await getSubtleCrypto().encrypt({ name: "AES-GCM", iv, tagLength: 128 }, key, content);
  const ciphertext = new Uint8Array(encrypted);

  return {
    version: ENVELOPE_VERSION,
    cipher: "AES-256-GCM",
    kdf: "PBKDF2-SHA-256",
    iterations: PBKDF2_ITERATIONS,
    salt: encodeBase64Url(salt),
    iv: encodeBase64Url(iv),
    ciphertext: encodeBase64Url(ciphertext)
  };
}

export async function decryptText(input: unknown, passphrase: string): Promise<string> {
  if (passphrase.length === 0 || passphrase.length > 256) throw new Error("Enter the passphrase used to encrypt this file.");
  const envelope = parseEnvelope(input);
  const salt = decodeBase64Url(envelope.salt, "salt");
  const iv = decodeBase64Url(envelope.iv, "IV");
  const ciphertext = decodeBase64Url(envelope.ciphertext, "ciphertext");
  const key = await deriveAesKey(passphrase, salt, envelope.iterations);

  try {
    const plaintext = await getSubtleCrypto().decrypt(
      { name: "AES-GCM", iv: toArrayBuffer(iv), tagLength: 128 },
      key,
      toArrayBuffer(ciphertext)
    );
    return textDecoder.decode(plaintext);
  } catch {
    throw new Error("Decryption failed. The passphrase may be incorrect or the encrypted file may have been altered.");
  }
}

export function serializeEnvelope(envelope: EncryptedEnvelope): string {
  return `${JSON.stringify(parseEnvelope(envelope), null, 2)}\n`;
}
