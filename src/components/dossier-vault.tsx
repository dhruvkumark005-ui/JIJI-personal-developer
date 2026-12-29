"use client";

import { useEffect, useRef, useState } from "react";
import { decryptText } from "@/lib/crypto/envelope";

export function DossierVault({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [fileText, setFileText] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [decrypted, setDecrypted] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const operationIdRef = useRef(0);

  useEffect(() => () => {
    operationIdRef.current += 1;
  }, []);

  function closeVault() {
    operationIdRef.current += 1;
    setFileText("");
    setPassphrase("");
    setDecrypted("");
    setError("");
    setStatus("");
    setBusy(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onClose();
  }

  if (!open) return null;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    operationIdRef.current += 1;
    const operationId = operationIdRef.current;
    setFileText("");
    setPassphrase("");
    setDecrypted("");
    setError("");
    setStatus("");

    if (file.size > 768 * 1024) {
      setError("The encrypted dossier exceeds the 768 KB limit.");
      return;
    }

    try {
      const content = await file.text();
      if (operationId !== operationIdRef.current) return;
      setFileText(content);
    } catch {
      if (operationId === operationIdRef.current) {
        setError("The selected file could not be read.");
      }
    }
  }

  async function copyDecrypted() {
    const operationId = operationIdRef.current;
    try {
      await navigator.clipboard.writeText(decrypted);
      if (operationId === operationIdRef.current) {
        setStatus("Decrypted content copied to the clipboard.");
      }
    } catch {
      if (operationId === operationIdRef.current) {
        setError("Clipboard access is unavailable. Select and copy the decrypted text manually.");
      }
    }
  }

  async function unlock() {
    const operationId = ++operationIdRef.current;
    const selectedFile = fileText;
    const selectedPassphrase = passphrase;
    setBusy(true);
    setError("");
    setStatus("");
    setDecrypted("");

    try {
      const envelope: unknown = JSON.parse(selectedFile);
      const plain = await decryptText(envelope, selectedPassphrase);
      if (operationId !== operationIdRef.current) return;
      setDecrypted(plain);
      setPassphrase("");
    } catch (caught) {
      if (operationId === operationIdRef.current) {
        setError(caught instanceof Error ? caught.message : "The dossier could not be unlocked.");
      }
    } finally {
      if (operationId === operationIdRef.current) setBusy(false);
    }
  }

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeVault(); }}>
      <section className="dossier-drawer" role="dialog" aria-modal="true" aria-labelledby="dossier-title">
        <div className="drawer-header">
          <div><p className="eyebrow">Owner-controlled access</p><h2 id="dossier-title">Encrypted dossier</h2></div>
          <button className="icon-button" type="button" autoFocus onClick={closeVault} aria-label="Close encrypted dossier">×</button>
        </div>
        <p className="drawer-copy">No private dossier is bundled with this public repository. Load an encrypted JSON file supplied by the owner. Decryption takes place locally; no file or passphrase is uploaded.</p>
        <label className="field-label" htmlFor="dossier-file">ENCRYPTED DOSSIER FILE</label>
        <input ref={fileInputRef} id="dossier-file" className="drawer-file" type="file" accept="application/json,.json" onChange={(event) => void handleFile(event.target.files?.[0])} />
        <label className="field-label" htmlFor="dossier-passphrase">ACCESS PASSPHRASE</label>
        <input id="dossier-passphrase" className="drawer-input" type="password" autoComplete="off" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} placeholder="Passphrase provided by the owner" />
        <button className="button button-primary" type="button" disabled={busy || !fileText || !passphrase} onClick={() => void unlock()}>{busy ? "Unlocking locally…" : "Decrypt dossier"}<span aria-hidden="true">↗</span></button>
        {error && <p className="form-error" role="alert">{error}</p>}
        {decrypted && <div className="decrypted-output"><div className="console-topline"><span>LOCAL DECRYPTION RESULT</span><button className="text-link" type="button" onClick={() => void copyDecrypted()}>Copy</button></div><pre>{decrypted}</pre></div>}
        {status && <p className="form-success" role="status">{status}</p>}
        <p className="privacy-disclaimer">Closing this drawer drops the file, passphrase, and plaintext references from component state. Clipboard contents are not cleared by the browser. Do not use a shared or compromised device for confidential information.</p>
      </section>
    </div>
  );
}
