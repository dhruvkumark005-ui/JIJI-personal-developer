const notes = [
  {
    index: "01",
    label: "REAL-TIME GRAPHICS",
    title: "Stop drawing when the work is off-screen.",
    body: "A procedural hero does not need to render while a visitor is reading another section. An IntersectionObserver pauses the R3F frame loop outside the viewport and resumes it when the canvas returns.",
    code: `if (entry) {
  setFrameloop(entry.isIntersecting ? "always" : "never");
}`
  },
  {
    index: "02",
    label: "REACT PERFORMANCE",
    title: "Keep fast signals out of the render tree.",
    body: "Microphone samples arrive continuously, but they do not change the interface structure. A mutable ref carries the latest value to the shader frame loop without rerendering the entire portfolio for every audio sample.",
    code: `const average = sum / samples.length / 255;
audioLevelRef.current = Math.min(1, average * 2.5);`
  },
  {
    index: "03",
    label: "APPLIED CRYPTOGRAPHY",
    title: "Treat the envelope as part of the design.",
    body: "The browser derives a non-extractable AES key with PBKDF2-SHA-256, then uses AES-256-GCM with a fresh 128-bit salt and 96-bit IV. GCM authentication rejects modified ciphertext and incorrect passphrases.",
    code: `const key = await deriveAesKey(passphrase, salt, iterations);
const sealed = await crypto.subtle.encrypt(
  { name: "AES-GCM", iv, tagLength: 128 },
  key,
  plaintext
);`
  },
  {
    index: "04",
    label: "RELEASE ENGINEERING",
    title: "A workflow file is not a shipped product.",
    body: "A release claim is earned only after the exact source passes its checks, builds the target package, and publishes verifiable artifacts. The v1.0.0 Windows release is published; changes merged after its tag need their own successful Windows build before they are installable.",
    code: `npm run security:scan
npm run typecheck
npm run lint
npm run test:run
npm run build`
  }
] as const;

export function EngineeringNotes() {
  return (
    <section className="section notes-section" id="notes" aria-labelledby="notes-title">
      <div className="section-heading" data-reveal>
        <div>
          <p className="eyebrow">Engineering field notes / 03</p>
          <h2 id="notes-title">Decisions matter.<br /><em>So does the reasoning.</em></h2>
        </div>
        <p className="section-intro">
          Short technical notes from the systems behind this portfolio. Each one points to a concrete implementation choice rather than a generic claim about expertise.
        </p>
      </div>

      <div className="notes-grid">
        {notes.map((note) => (
          <article className="note-card" key={note.index} data-reveal>
            <div className="note-card-top">
              <span className="note-index">{note.index}</span>
              <span className="note-label">{note.label}</span>
            </div>
            <h3>{note.title}</h3>
            <p>{note.body}</p>
            <pre className="note-code"><code>{note.code}</code></pre>
          </article>
        ))}
      </div>
      <p className="notes-footnote">These notes describe implementation decisions in this repository. They are not performance benchmarks, independent security audits, or claims of production adoption.</p>
    </section>
  );
}
