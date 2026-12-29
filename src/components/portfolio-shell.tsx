"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ContactTerminal } from "@/components/contact-terminal";
import { DossierVault } from "@/components/dossier-vault";
import { EncryptionStudio } from "@/components/encryption-studio";
import { SkillsMatrix } from "@/components/skills-matrix";
import { EngineeringNotes } from "@/components/engineering-notes";
import { profile, project, repoQualityKit, roles, timeline } from "@/lib/portfolio-data";

const HeroCanvas = dynamic(() => import("@/components/hero-canvas"), {
  ssr: false,
  loading: () => <div className="hero-scene-fallback" aria-hidden="true" />
});

function webglAvailable() {
  if (typeof window === "undefined") return false;
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
}

export function PortfolioShell() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [ambient, setAmbient] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioError, setAudioError] = useState("");
  const audioCleanupRef = useRef<(() => void) | null>(null);
  const scrollVelocityRef = useRef(0);
  const dossierTriggerRef = useRef<HTMLButtonElement>(null);
  const projectTriggerRef = useRef<HTMLButtonElement>(null);
  const [motionMode, setMotionMode] = useState<"auto" | "on" | "off">("auto");
  const [systemPrefersReduced, setSystemPrefersReduced] = useState(false);
  const [hasWebgl, setHasWebgl] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const reducedMotion = motionMode === "off" || (motionMode === "auto" && systemPrefersReduced);

  useEffect(() => {
    const updateGraphics = () => setHasWebgl(webglAvailable() && window.matchMedia("(min-width: 761px)").matches);
    updateGraphics();
    window.addEventListener("resize", updateGraphics);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemPrefersReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => { media.removeEventListener("change", update); window.removeEventListener("resize", updateGraphics); };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    const tick = (time: number) => lenis.raf(time * 1000);
    const updateScroll = () => {
      scrollVelocityRef.current = Math.min(3, Math.abs(lenis.velocity));
      ScrollTrigger.update();
    };
    lenis.on("scroll", updateScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(element, { y: 26, autoAlpha: 0 }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.78,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true }
        });
      });
      gsap.fromTo(".hero-copy > *", { y: 24, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.09, ease: "power3.out", delay: 0.12
      });
    });

    return () => {
      context.revert();
      lenis.off("scroll", updateScroll);
      gsap.ticker.remove(tick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [reducedMotion]);

  useEffect(() => () => {
    audioCleanupRef.current?.();
  }, []);

  async function toggleAudioReactive() {
    setAudioError("");
    if (audioEnabled) {
      audioCleanupRef.current?.();
      audioCleanupRef.current = null;
      setAudioEnabled(false);
      setAudioLevel(0);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setAudioError("This browser does not support local microphone analysis.");
      return;
    }
    let stream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
      const AudioContextConstructor = window.AudioContext;
      audioContext = new AudioContextConstructor();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.frequencyBinCount);
      let animationFrame = 0;
      let previousUpdate = 0;
      const sampleAudio = (time: number) => {
        analyser.getByteFrequencyData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample;
        const average = samples.length > 0 ? sum / samples.length / 255 : 0;
        if (time - previousUpdate > 70) {
          setAudioLevel(Math.min(1, average * 2.5));
          previousUpdate = time;
        }
        animationFrame = window.requestAnimationFrame(sampleAudio);
      };
      animationFrame = window.requestAnimationFrame(sampleAudio);
      audioCleanupRef.current = () => {
        window.cancelAnimationFrame(animationFrame);
        stream?.getTracks().forEach((track) => track.stop());
        if (audioContext && audioContext.state !== "closed") void audioContext.close();
        setAudioLevel(0);
        setAudioEnabled(false);
      };
      setAudioEnabled(true);
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (audioContext && audioContext.state !== "closed") void audioContext.close();
      setAudioError("Microphone permission was denied or the device is unavailable. Ambient lighting remains available.");
    }
  }

  useEffect(() => {
    if (!projectOpen && !dossierOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = projectOpen ? projectTriggerRef.current : dossierTriggerRef.current;
    document.body.style.overflow = "hidden";
    const dialog = document.querySelector<HTMLElement>("[role='dialog']");
    const focusable = dialog ? Array.from(dialog.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")) : [];
    focusable[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProjectOpen(false);
        setDossierOpen(false);
      }
      if (event.key === "Tab" && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [dossierOpen, projectOpen]);

  function toggleMotion() {
    setMotionMode((current) => {
      if (current === "auto") return systemPrefersReduced ? "on" : "off";
      if (current === "off") return "on";
      return "auto";
    });
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="JIJI Personal Developer home"><span className="brand-mark">J.</span><span>JIJI <small>PERSONAL DEVELOPER</small></span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#work">Work</a><a href="#skills">Capabilities</a><a href="#notes">Field notes</a><a href="#encryption">Privacy</a><a href="#contact">Contact</a>
        </nav>
        <div className="header-actions">
          <button className="utility-toggle" type="button" onClick={toggleMotion} aria-label={`Motion preference: ${motionMode}`} title={`Motion preference: ${motionMode}`}>{reducedMotion ? "Motion off" : "Motion on"}</button>
          <a className="header-link" href={profile.githubUrl} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main id="main">
        <section className="hero-section" id="top" aria-labelledby="hero-title">
          <div className="hero-noise" aria-hidden="true" />
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" /> INDEPENDENT DEVELOPER / INDIA</p>
            <h1 id="hero-title">Build with intent.<br /><em>Engineer with evidence.</em></h1>
            <div className="hero-role-row"><span className="role-prefix">CURRENT MODE</span><button className="role-switcher" type="button" onClick={() => setRoleIndex((index) => (index + 1) % roles.length)} aria-live="polite">{roles[roleIndex]} <span aria-hidden="true">↻</span></button></div>
            <p className="hero-summary">{profile.statement}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">Explore projects <span aria-hidden="true">↘</span></a>
              <button ref={dossierTriggerRef} className="button button-secondary" type="button" onClick={() => setDossierOpen(true)}>Unlock encrypted dossier <span aria-hidden="true">↗</span></button>
              <a className="button button-secondary" href={`${profile.repositoryUrl}/actions/workflows/release-windows.yml`} target="_blank" rel="noreferrer">Windows build pipeline <span aria-hidden="true">↗</span></a>
            </div>
            <div className="hero-meta"><span>WEB / DESKTOP</span><span>LOCAL-FIRST PRIVACY</span><span>OPEN SOURCE PRACTICE</span></div>
          </div>
          <div className={`hero-visual ${ambient ? "ambient-on" : ""}`}>
            <div className="visual-orbit orbit-one" aria-hidden="true" /><div className="visual-orbit orbit-two" aria-hidden="true" />
            {hasWebgl && !reducedMotion ? <HeroCanvas ambient={ambient} audioLevel={audioLevel} scrollVelocityRef={scrollVelocityRef} /> : <div className="hero-scene-fallback" aria-hidden="true" />}
            <div className="visual-coordinate" aria-hidden="true"><span>FIG. 01 / FORM STUDY</span><span>00 : 01 : 26</span></div>
            <div className="visual-controls">
              <button className="ambient-control" type="button" onClick={() => setAmbient((value) => !value)} aria-pressed={ambient}>{ambient ? "Ambient on" : "Ambient off"}</button>
              <button className="ambient-control" type="button" onClick={() => void toggleAudioReactive()} aria-pressed={audioEnabled}>{audioEnabled ? "Mic reactive on" : "Enable mic reactive"}</button>
            </div>
            {audioError && <p className="audio-error" role="status">{audioError}</p>}
            <div className="visual-caption">PROCEDURAL GEOMETRY <span>WEBGL / REAL-TIME</span></div>
          </div>
          <a className="scroll-cue" href="#signal" aria-label="Scroll to engineering principles"><span /> SCROLL TO EXPLORE</a>
        </section>

        <section className="signal-strip" id="signal" aria-label="Engineering focus">
          <div><span>01</span><strong>Product engineering</strong><small>Useful software, clear interfaces</small></div>
          <div><span>02</span><strong>Creative computing</strong><small>Motion, shaders, real-time graphics</small></div>
          <div><span>03</span><strong>Applied privacy</strong><small>Local cryptography, minimal exposure</small></div>
          <div><span>04</span><strong>Release discipline</strong><small>Tests, automation, reproducibility</small></div>
        </section>

        <section className="section engine-section" aria-labelledby="engine-title">
          <div className="section-heading" data-reveal>
            <div><p className="eyebrow">How I approach systems / 01</p><h2 id="engine-title">A polished surface.<br /><em>An inspectable core.</em></h2></div>
            <p className="section-intro">A portfolio should be more than a visual demo. Every major interaction here has a clear purpose: show the work, explain the engineering, or protect private information.</p>
          </div>
          <div className="engine-grid">
            <article className="engine-card" data-reveal><span className="engine-number">01 / BUILD</span><div className="engine-symbol symbol-stack" aria-hidden="true"><i /><i /><i /></div><h3>Design for the task</h3><p>Start with a real user outcome, reduce complexity, and build a direct path from interface to action.</p><span className="engine-foot">PRODUCT / INTERACTION</span></article>
            <article className="engine-card" data-reveal><span className="engine-number">02 / MEASURE</span><div className="engine-symbol symbol-wave" aria-hidden="true"><i /><i /><i /><i /><i /></div><h3>Prove the behavior</h3><p>Prefer tests, measured performance, and reproducible builds over self-assigned labels or unverified metrics.</p><span className="engine-foot">QUALITY / PERFORMANCE</span></article>
            <article className="engine-card" data-reveal><span className="engine-number">03 / PROTECT</span><div className="engine-symbol symbol-shield" aria-hidden="true">◇</div><h3>Minimize exposure</h3><p>Keep private content on the device, keep secrets out of source control, and document every external boundary.</p><span className="engine-foot">PRIVACY / SECURITY</span></article>
          </div>
        </section>

        <SkillsMatrix />

        <EngineeringNotes />

        <section className="section work-section" id="work" aria-labelledby="work-title">
          <div className="section-heading" data-reveal>
            <div><p className="eyebrow">Selected work / 04</p><h2 id="work-title">One build at a time.<br /><em>Nothing inflated.</em></h2></div>
            <p className="section-intro">Projects are presented with their actual status and evidence. Performance numbers are intentionally omitted until they can be reproduced and measured.</p>
          </div>
          <article className="project-feature" data-reveal>
            <div className="project-art" role="img" aria-label="Abstract visual representation of the portfolio engineering system">
              <div className="project-art-grid" /><div className="project-art-core"><span>JIJI</span><small>ENGINEERING / 01</small></div><div className="project-art-orbit orbit-a" /><div className="project-art-orbit orbit-b" />
              <span className="project-art-label">SYSTEM 01 — PERSONAL PLATFORM</span>
            </div>
            <div className="project-copy">
              <div className="project-status-row"><span className="eyebrow">{project.category}</span><span className="status-pill"><span className="status-dot" /> {project.status}</span></div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="stack-tags">{project.stack.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <ul className="project-outcomes">{project.outcomes.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="metrics-note">{project.metrics}</p>
              <div className="project-actions"><button ref={projectTriggerRef} className="text-button" type="button" onClick={() => setProjectOpen(true)}>Inspect architecture <span aria-hidden="true">↗</span></button><a className="text-button" href={profile.repositoryUrl} target="_blank" rel="noreferrer">GitHub source <span aria-hidden="true">↗</span></a></div>
            </div>
          </article>
          <article className="project-feature project-feature-secondary" data-reveal>
            <div className="project-art project-art-terminal" aria-label="Terminal-style visual for Repo Quality Kit">
              <div className="terminal-window">
                <div className="terminal-bar"><span /><span /><span /><small>repoquality · audit</small></div>
                <pre><b>$</b> repoquality . --format markdown{ "\n" }<span>✓ README present</span>{ "\n" }<span>✓ LICENSE present</span>{ "\n" }<span>✓ CI workflow present</span>{ "\n" }<span>✓ SECURITY policy present</span>{ "\n" }<b>→</b> 10 checks · 14 ecosystems</pre>
              </div>
              <span className="project-art-label">SYSTEM 02 — OPEN SOURCE TOOLING</span>
            </div>
            <div className="project-copy">
              <div className="project-status-row"><span className="eyebrow">{repoQualityKit.category}</span><span className="status-pill"><span className="status-dot" /> {repoQualityKit.status}</span></div>
              <h3>{repoQualityKit.title}</h3>
              <p>{repoQualityKit.description}</p>
              <div className="stack-tags">{repoQualityKit.stack.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <ul className="project-outcomes">{repoQualityKit.outcomes.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="metrics-note">{repoQualityKit.metrics}</p>
              <div className="project-actions"><a className="text-button" href={repoQualityKit.repositoryUrl} target="_blank" rel="noreferrer">Inspect source <span aria-hidden="true">↗</span></a><a className="text-button" href={repoQualityKit.releaseUrl} target="_blank" rel="noreferrer">View v0.2.0 release <span aria-hidden="true">↗</span></a></div>
            </div>
          </article>
        </section>

        <section className="section workflow-section" aria-labelledby="workflow-title">
          <div className="section-heading" data-reveal>
            <div><p className="eyebrow">From source to release / 05</p><h2 id="workflow-title">One codebase.<br /><em>Two destinations.</em></h2></div>
            <p className="section-intro">The same static Next.js export powers the hosted web experience and the Tauri desktop shell. Native installers are generated on a Windows runner, not simulated in the browser.</p>
          </div>
          <div className="workflow-diagram" data-reveal>
            <div className="workflow-node"><span>01 / SOURCE</span><strong>Next.js + TypeScript</strong><small>Strict checks · static output</small></div>
            <div className="workflow-arrow" aria-hidden="true">→</div>
            <div className="workflow-node"><span>02 / VERIFY</span><strong>GitHub Actions</strong><small>Lint · types · crypto tests · build</small></div>
            <div className="workflow-arrow" aria-hidden="true">→</div>
            <div className="workflow-outputs"><div className="workflow-node"><span>03A / WEB</span><strong>Static site</strong><small>Vercel · GitHub Pages</small></div><div className="workflow-node"><span>03B / DESKTOP</span><strong>Tauri v2</strong><small>Windows MSI · NSIS setup · portable EXE</small></div></div>
          </div>
          <div className="release-note" id="desktop-release"><span className="status-dot" /><div><strong>Windows release pipeline configured</strong><p>Installers will appear on the Releases page after a tag build passes. No Windows binary is advertised before the first successful build.</p></div><a className="text-button" href={`${profile.repositoryUrl}/releases`} target="_blank" rel="noreferrer">View releases <span aria-hidden="true">↗</span></a></div>
        </section>

        <EncryptionStudio />

        <section className="section timeline-section" aria-labelledby="timeline-title">
          <div className="section-heading" data-reveal>
            <div><p className="eyebrow">Progression / 07</p><h2 id="timeline-title">A record of the work.<br /><em>Not a title ladder.</em></h2></div>
            <p className="section-intro">The timeline focuses on current engineering work. Education dates, employment history, and credentials will be added only when confirmed and intended for public display.</p>
          </div>
          <div className="timeline-list">{timeline.map((item, index) => <article className="timeline-item" key={item.title} data-reveal><span className="timeline-index">0{index + 1}</span><span className="timeline-phase">{item.phase}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><span className="timeline-line" aria-hidden="true" /></article>)}</div>
        </section>

        <ContactTerminal />
      </main>

      <footer className="site-footer"><a className="brand-lockup" href="#top"><span className="brand-mark">J.</span><span>JIJI <small>PERSONAL DEVELOPER</small></span></a><p>Built with intent. Verified in public.</p><div><a href={profile.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a><a href={`${profile.repositoryUrl}/blob/main/SECURITY.md`} target="_blank" rel="noreferrer">Security ↗</a><span>© {new Date().getFullYear()} JIJI</span></div></footer>

      {projectOpen && <div className="drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProjectOpen(false); }}><section className="dossier-drawer" role="dialog" aria-modal="true" aria-labelledby="architecture-title"><div className="drawer-header"><div><p className="eyebrow">System overview</p><h2 id="architecture-title">Architecture notes</h2></div><button className="icon-button" type="button" autoFocus onClick={() => setProjectOpen(false)} aria-label="Close architecture details">×</button></div><div className="architecture-stack"><div><span>01 / EXPERIENCE</span><strong>Next.js App Router + React</strong><p>Static export for hosting portability, progressive enhancement, and client-side interactions.</p></div><div><span>02 / GRAPHICS</span><strong>Three.js + React Three Fiber</strong><p>Procedural GLSL geometry, bounded pixel ratio, WebGL capability fallback, and motion preference support.</p></div><div><span>03 / PRIVACY</span><strong>Web Crypto API</strong><p>AES-256-GCM with PBKDF2-SHA-256, random 128-bit salt, random 96-bit IV, and authenticated decryption.</p></div><div><span>04 / DISTRIBUTION</span><strong>Tauri v2 + GitHub Actions</strong><p>Windows MSI, NSIS setup, and standalone portable executable builds are produced on a Windows runner and published only after the release job completes.</p></div></div><p className="privacy-disclaimer">This is the intended architecture of the repository. The release page and CI status are the source of truth for what has actually built and shipped.</p></section></div>}
      {dossierOpen && <DossierVault open={dossierOpen} onClose={() => setDossierOpen(false)} />}
    </>
  );
}
