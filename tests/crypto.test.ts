import { beforeAll, describe, expect, it } from "vitest";
import { webcrypto } from "node:crypto";
import { decryptText, encryptText, parseEnvelope } from "@/lib/crypto/envelope";

beforeAll(() => {
  if (!globalThis.crypto) Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
});

describe("AES-256-GCM encrypted envelopes", () => {
  it("round-trips UTF-8 text with an authenticated envelope", async () => {
    const original = "Private recruiter note — encrypted locally 🔐";
    const envelope = await encryptText(original, "a-long-test-passphrase-2026");
    await expect(decryptText(envelope, "a-long-test-passphrase-2026")).resolves.toBe(original);
  });

  it("rejects a wrong passphrase", async () => {
    const envelope = await encryptText("Confidential message", "a-long-test-passphrase-2026");
    await expect(decryptText(envelope, "a-different-test-passphrase")).rejects.toThrow(/Decryption failed/);
  });

  it("detects ciphertext tampering", async () => {
    const envelope = await encryptText("Integrity matters", "a-long-test-passphrase-2026");
    const altered = { ...envelope, ciphertext: `${envelope.ciphertext.startsWith("A") ? "B" : "A"}${envelope.ciphertext.slice(1)}` };
    await expect(decryptText(altered, "a-long-test-passphrase-2026")).rejects.toThrow();
  });

  it("uses a fresh salt and IV for each encryption", async () => {
    const [first, second] = await Promise.all([
      encryptText("same content", "a-long-test-passphrase-2026"),
      encryptText("same content", "a-long-test-passphrase-2026")
    ]);
    expect(first.salt).not.toBe(second.salt);
    expect(first.iv).not.toBe(second.iv);
    expect(first.ciphertext).not.toBe(second.ciphertext);
  });

  it("rejects malformed envelopes before decryption", () => {
    expect(() => parseEnvelope({ version: 99, cipher: "AES-256-GCM" })).toThrow(/Unsupported or malformed/);
    expect(() => parseEnvelope({
      version: 1, cipher: "AES-256-GCM", kdf: "PBKDF2-SHA-256", iterations: 600_000,
      salt: "AA", iv: "AA", ciphertext: "AA"
    })).toThrow(/invalid cryptographic field lengths/);
  });

  it("rejects oversized plaintext", async () => {
    await expect(encryptText("x".repeat(512 * 1024 + 1), "a-long-test-passphrase-2026"))
      .rejects.toThrow(/512 KB encryption limit/);
  });

  it("enforces the minimum passphrase length", async () => {
    await expect(encryptText("content", "short")).rejects.toThrow(/at least 12 characters/);
  });
});
