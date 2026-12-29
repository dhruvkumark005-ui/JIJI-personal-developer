export const profile = {
  name: "Jiji",
  title: "Developer & Builder",
  statement: "I build useful software, explore the edges of the web, and turn complex ideas into working systems.",
  githubHandle: "dhruvkumark005-ui",
  githubUrl: "https://github.com/dhruvkumark005-ui",
  repositoryUrl: "https://github.com/dhruvkumark005-ui/JIJI-personal-developer",
  location: "India",
  availability: "Open to learning, collaboration, and thoughtful engineering conversations."
} as const;

export const roles = ["Developer", "Creative Technologist", "AI & Systems Builder"] as const;

export type Skill = {
  name: string;
  category: "Product engineering" | "Creative computing" | "Security & automation";
  proof: "Applied" | "Exploring";
  outcomes: Array<"Delivery" | "Performance" | "Security" | "Automation">;
  evidence: string;
};

export const skills: Skill[] = [
  { name: "TypeScript", category: "Product engineering", proof: "Applied", outcomes: ["Delivery", "Security"], evidence: "Strictly typed application code and validated form contracts in this portfolio." },
  { name: "React & Next.js", category: "Product engineering", proof: "Applied", outcomes: ["Delivery", "Performance"], evidence: "App Router, static export, client-side interaction, and accessible component patterns." },
  { name: "Tailwind CSS", category: "Product engineering", proof: "Applied", outcomes: ["Delivery", "Performance"], evidence: "Responsive design system and utility-first styling in this portfolio." },
  { name: "Three.js & React Three Fiber", category: "Creative computing", proof: "Applied", outcomes: ["Performance"], evidence: "Procedural shader scene with adaptive pixel ratio and a reduced-motion fallback." },
  { name: "GSAP & Lenis", category: "Creative computing", proof: "Applied", outcomes: ["Performance", "Delivery"], evidence: "Scroll choreography with reduced-motion handling and lifecycle cleanup." },
  { name: "Web Crypto API", category: "Security & automation", proof: "Applied", outcomes: ["Security"], evidence: "AES-256-GCM envelope, PBKDF2 key derivation, random salt and IV, and tamper-detection tests." },
  { name: "GitHub Actions", category: "Security & automation", proof: "Applied", outcomes: ["Automation", "Delivery"], evidence: "Continuous verification and Windows installer release workflow in this repository." },
  { name: "Tauri v2 & Rust", category: "Security & automation", proof: "Exploring", outcomes: ["Delivery", "Security"], evidence: "Desktop packaging configuration is included; release artifacts must pass the Windows workflow before being described as published." },
  { name: "Python", category: "Security & automation", proof: "Exploring", outcomes: ["Automation"], evidence: "Used in earlier developer-tool experiments; no current Python service is required by this portfolio." }
];

export const project = {
  title: "JIJI Personal Developer",
  category: "Personal engineering platform",
  status: "Active build",
  description: "A web and Windows portfolio that makes technical work inspectable, keeps private dossier content client-side, and documents its build and release process.",
  stack: ["Next.js", "TypeScript", "Three.js", "GSAP", "Web Crypto", "Tauri"],
  outcomes: ["One static application target for the web and desktop shell", "Local-only dossier encryption and decryption", "Automated type, lint, crypto-test, and production-build checks"],
  metrics: "No production performance or user-impact metrics are published until they have been measured."
} as const;

export const timeline = [
  {
    phase: "Current",
    title: "Independent developer",
    description: "Building practical software, learning systems engineering, and publishing verifiable work.",
    kind: "focus"
  },
  {
    phase: "In progress",
    title: "JIJI Personal Developer",
    description: "Developing a privacy-first portfolio with a WebGL experience, cryptography utilities, and a native Windows distribution path.",
    kind: "project"
  }
] as const;


export const repoQualityKit = {
  title: "Repo Quality Kit",
  category: "Open-source developer tooling",
  status: "Released · v0.2.0",
  description: "A local-first Python CLI and reusable GitHub Action that audits repository-readiness signals across 14 development ecosystem families. It inspects metadata and marker files without executing the target repository's code or uploading its contents.",
  stack: ["Python", "GitHub Actions", "Cross-platform CI", "CodeQL"],
  outcomes: [
    "10 repository-readiness checks with text, JSON, Markdown, and Actions output formats",
    "14 ecosystem families across Windows, macOS, and Linux",
    "Windows x64 executable, portable ZIP, Python wheel, source archive, and SHA-256 checksums"
  ],
  metrics: "Published release v0.2.0. The score measures detectable repository signals; it is not a code-quality or vulnerability certification.",
  repositoryUrl: "https://github.com/dhruvkumark005-ui/repo-hygiene-check",
  releaseUrl: "https://github.com/dhruvkumark005-ui/repo-hygiene-check/releases/tag/v0.2.0"
} as const;
