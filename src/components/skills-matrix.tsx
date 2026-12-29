"use client";

import { useMemo, useState } from "react";
import { skills, type Skill } from "@/lib/portfolio-data";

type ProofFilter = "All" | Skill["proof"];
type OutcomeFilter = "All" | Skill["outcomes"][number];

const outcomes: OutcomeFilter[] = ["All", "Delivery", "Performance", "Security", "Automation"];
const proofs: ProofFilter[] = ["All", "Applied", "Exploring"];

export function SkillsMatrix() {
  const [proofFilter, setProofFilter] = useState<ProofFilter>("All");
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const categories = ["All", ...Array.from(new Set(skills.map((skill) => skill.category)))];

  const filtered = useMemo(() => skills.filter((skill) =>
    (proofFilter === "All" || skill.proof === proofFilter) &&
    (outcomeFilter === "All" || skill.outcomes.includes(outcomeFilter)) &&
    (categoryFilter === "All" || skill.category === categoryFilter)
  ), [categoryFilter, outcomeFilter, proofFilter]);

  return (
    <section className="section skills-section" id="skills" aria-labelledby="skills-title">
      <div className="section-heading">
        <div><p className="eyebrow">Technical capability / 02</p><h2 id="skills-title">Skills are not labels.<br /><em>They are demonstrated work.</em></h2></div>
        <p className="section-intro">A transparent map of technologies used in current builds. “Applied” means visible in this repository; “Exploring” means the implementation path is documented but not yet validated in a released product.</p>
      </div>

      <div className="skills-filters" role="group" aria-label="Filter technical skills">
        <div className="filter-group"><span className="filter-label">Evidence depth</span><div className="filter-options" role="group" aria-label="Filter by evidence depth">{proofs.map((item) => <button key={item} type="button" aria-pressed={proofFilter === item} className={proofFilter === item ? "filter-active" : ""} onClick={() => setProofFilter(item)}>{item}</button>)}</div></div>
        <div className="filter-group"><span className="filter-label">Business outcome</span><div className="filter-options" role="group" aria-label="Filter by business outcome">{outcomes.map((item) => <button key={item} type="button" aria-pressed={outcomeFilter === item} className={outcomeFilter === item ? "filter-active" : ""} onClick={() => setOutcomeFilter(item)}>{item}</button>)}</div></div>
        <div className="filter-group"><span className="filter-label">Engineering domain</span><div className="filter-options" role="group" aria-label="Filter by engineering domain">{categories.map((item) => <button key={item} type="button" aria-pressed={categoryFilter === item} className={categoryFilter === item ? "filter-active" : ""} onClick={() => setCategoryFilter(item)}>{item}</button>)}</div></div>
      </div>

      <div className="skills-grid" aria-live="polite" aria-relevant="additions removals">
        {filtered.map((skill, index) => (
          <article className="skill-card" key={skill.name}>
            <div className="skill-card-top"><span className="skill-index">0{index + 1}</span><span className={`proof-chip ${skill.proof === "Applied" ? "proof-applied" : "proof-exploring"}`}>{skill.proof}</span></div>
            <h3>{skill.name}</h3>
            <p className="skill-category">{skill.category}</p>
            <p className="skill-evidence">{skill.evidence}</p>
            <div className="skill-outcomes">{skill.outcomes.map((outcome) => <span key={outcome}>{outcome}</span>)}</div>
          </article>
        ))}
        {filtered.length === 0 && <p className="empty-state">No skill entries match those filters. Adjust the evidence or outcome selection.</p>}
      </div>
      <p className="skills-note">No “expert” or “architect” rating is self-assigned here. Depth is represented through implementation evidence, tests, shipped work, and measured outcomes.</p>
    </section>
  );
}
