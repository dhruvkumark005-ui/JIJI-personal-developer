"use client";

import { useState } from "react";
import { decryptText, encryptText, serializeEnvelope } from "@/lib/crypto/envelope";

type Mode = "encrypt" | "decrypt";

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function EncryptionStudio() {
  const [mode, setMode] = useState<Mode>("encrypt");
  const [plaintext, setPlaintext] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [envelopeText, setEnvelopeText] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleEncrypt() {
    setBusy(true);
    setError("");
    setResult("");
    try {
      const envelope = await encryptText(plaintext, passphrase);
      const serialized = serializeEnvelope(envelope);
      setEnvelopeText(serialized);
      setResult("Encrypted locally. The passphrase and plaintext were not sent to a server.");
      setPassphrase("");
      downloadText("jiji-encrypted-message.json", serialized);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Encryption could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDecrypt() {
    setBusy(true);
    setError("");
    setResult("");
    try {
      const parsed: unknown = JSON.parse(envelopeText);
      const decrypted = await decryptText(parsed, passphrase);
      setPlaintext(decrypted);
      setResult("Decrypted locally. Copy the result before closing this page; it is not stored by this app.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Decryption could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  async function loadEnvelope(file: File | undefined) {
    if (!file) return;
    if (file.size > 768 * 1024) {
      setError("The encrypted file exceeds the 768 KB limit.");
      return;
    }
    setError("");
    setResult("");
    try {
      setEnvelopeText(await file.text());
      setMode("decrypt");
    } catch {
      setError("The selected file could not be read.");
    }
  }

  async function copyDecrypted() {
    try {
      await navigator.clipboard.writeText(plaintext);
      setResult("Decrypted content copied to the clipboard.");
    } catch {
      setError("Clipboard access is unavailable. Select and copy the decrypted text manually.");
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setResult("");
  }

  return (
    <section className="section encryption-section" id="encryption" aria-labelledby="encryption-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Privacy by architecture / 06</p>
          <h2 id="encryption-title">A private workspace.<br /><em>Not a private server.</em></h2>
        </div>
        <p className="section-intro">Encrypt and decrypt confidential text in this browser. The passphrase, plaintext, salt, and ciphertext remain in the current device session.</p>
      </div>

      <div className="encryption-console">
        <div className="console-topline">
          <span><span className="status-dot" /> LOCAL CRYPTOGRAPHY STUDIO</span>
          <span>AES-256-GCM · PBKDF2 / SHA-256</span>
        </div>
        <div className="mode-switch" role="group" aria-label="Encryption mode">
          <button type="button" className={mode === "encrypt" ? "selected" : ""} onClick={() => switchMode("encrypt")}>Encrypt message</button>
          <button type="button" className={mode === "decrypt" ? "selected" : ""} onClick={() => switchMode("decrypt")}>Decrypt envelope</button>
        </div>
        <div className="crypto-grid">
          <label className="field-label">
            <span>{mode === "encrypt" ? "PLAINTEXT" : "ENCRYPTED ENVELOPE / JSON"}</span>
            {mode === "encrypt" ? (
              <textarea value={plaintext} onChange={(event) => setPlaintext(event.target.value)} rows={7} maxLength={524288} placeholder="Write a confidential note. It will be encrypted before it leaves this device." />
            ) : (
              <textarea value={envelopeText} onChange={(event) => setEnvelopeText(event.target.value)} rows={7} placeholder='Paste the complete encrypted JSON envelope here.' />
            )}
          </label>
          <label className="field-label">
            <span>PASSPHRASE <small>12+ characters</small></span>
            <input type="password" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} autoComplete="new-password" maxLength={256} placeholder="Use a unique, strong passphrase" />
            <span className="field-hint">The passphrase is never saved. Losing it means the encrypted content cannot be recovered.</span>
            {mode === "decrypt" && (
              <span className="file-picker-wrap">
                <input className="file-picker" id="envelope-file" type="file" accept="application/json,.json" onChange={(event) => void loadEnvelope(event.target.files?.[0])} />
                <label className="text-link" htmlFor="envelope-file">Load encrypted .json file</label>
              </span>
            )}
          </label>
        </div>
        <div className="console-actions">
          <button className="button button-primary" type="button" disabled={busy} onClick={() => void (mode === "encrypt" ? handleEncrypt() : handleDecrypt())}>
            {busy ? "Working locally…" : mode === "encrypt" ? "Encrypt & download" : "Decrypt on this device"}
            <span aria-hidden="true">↗</span>
          </button>
          <p className="field-hint">{mode === "encrypt" ? "A new random salt and 96-bit IV are generated for every encryption." : "AES-GCM authentication rejects altered data and an incorrect passphrase."}</p>
          <button className="text-link" type="button" onClick={() => { setPlaintext(""); setPassphrase(""); setEnvelopeText(""); setResult(""); setError(""); }}>Clear workspace</button>
        </div>
        {result && <p className="form-success" role="status">{result}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {mode === "decrypt" && plaintext && result && (
          <div className="decrypted-output">
            <div className="console-topline"><span>DECRYPTED CONTENT</span><button className="text-link" type="button" onClick={() => void copyDecrypted()}>Copy text</button></div>
            <pre>{plaintext}</pre>
          </div>
        )}
        <p className="privacy-disclaimer">Cryptographic primitives are provided by the browser&apos;s Web Crypto API. This utility is an engineering demonstration, not a substitute for a reviewed secrets-management system. Never encrypt data on a device you do not trust.</p>
      </div>
    </section>
  );
}
