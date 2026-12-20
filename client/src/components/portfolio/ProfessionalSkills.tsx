import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { experiences, projects, skillGroups } from "@/data/portfolio";

function skillKeys(value: string) {
  return value.toLowerCase().split(/[(),]/).map(part => part.trim()).filter(Boolean);
}

function artworkFor(skill: string, group: string) {
  if (/google cloud|ocr/i.test(skill)) return "ai";
  if (/docker|amazon|e.commerce/i.test(skill)) return "package";
  if (/^git$/i.test(skill)) return "branch";
  if (/socket\.io|conversational|teamwork/i.test(skill)) return "game";
  if (/python|sql|postgres|api|supabase|frappe|integration/i.test(skill)) return "pipeline";
  if (/machine learning|analytical|streamlit|evaluation/i.test(skill)) return "chart";
  if (/retrieval|seo|root.cause|problem solving/i.test(skill)) return "research";
  if (/technical documentation/i.test(skill)) return "about";
  if (/video/i.test(skill)) return "film";
  if (/event planning/i.test(skill)) return "calendar";
  if (/models|ai|llm/i.test(skill) || group === "garou") return "neural";
  return "code";
}

export default function ProfessionalSkills() {
  const [category, setCategory] = useState(0);
  const [selected, setSelected] = useState(skillGroups[0].skills[0]);
  const group = skillGroups[category];
  const middle = Math.ceil(group.skills.length / 2);
  const left = group.skills.slice(0, middle);
  const right = group.skills.slice(middle);
  const keys = skillKeys(selected);
  const related = projects.filter(project => project.tags.some(tag =>
    skillKeys(tag).some(key => keys.includes(key) || keys.includes(`nvidia ${key}`))
  ));

  const relatedRoles = experiences.map((role, index) => ({ role, index })).filter(({ role }) =>
    keys.some(key => key.length > 2 && [role.role, ...role.bullets].some(text => {
      const normalize = (value: string) => " " + value.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim() + " ";
      return normalize(text).includes(normalize(key));
    }))
  ).slice(0, 3);

  function rail(skills: readonly string[], side: "left" | "right") {
    return <ul className={`professional-skill-rail professional-skill-rail-${side}`}>
      {skills.map(skill => <li key={skill}>
        <button type="button" aria-pressed={selected === skill} onClick={() => setSelected(skill)} aria-controls="professional-skill-detail">
          <span className="professional-skill-node" aria-hidden="true" />
          <span>{skill}</span>
        </button>
      </li>)}
    </ul>;
  }

  return <div className="professional-skills" data-skill-category={group.id} data-skill-art={artworkFor(selected, group.id)} data-selected-skill={selected}>
    <div className="professional-skill-categories" role="group" aria-label="Skill categories">
      {skillGroups.map((item, index) => <button key={item.id} type="button" aria-pressed={index === category} onClick={() => {
        if (index !== category) {
          setCategory(index);
          setSelected(item.skills[0]);
        }
      }}>{item.title}<span>{item.skills.length}</span></button>)}
    </div>
    <div className="professional-skill-circuit">
      <svg className="professional-skill-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[left, right].map((skills, side) => skills.map((skill, index) => {
          const y = (index + .5) / skills.length * 100;
          const x = side === 0 ? 29 : 71;
          const joint = side === 0 ? 38 : 62;
          const center = side === 0 ? 44.5 : 55.5;
          return <path key={skill} data-active={selected === skill}
            d={`M ${x} ${y} H ${joint} L ${center} ${50 + (y - 50) * .18}`} />;
        }))}
      </svg>
      {rail(left, "left")}
      <div className="professional-skill-center" aria-hidden="true"><div className="professional-skill-art" /><span className="professional-skill-core-label">{selected}</span></div>
      {rail(right, "right")}
    </div>
    <section id="professional-skill-detail" className="professional-skill-detail" aria-live="polite">
      <div key={selected}>
        <h3>{selected}</h3>
        {related.length > 0 || relatedRoles.length > 0 ? <ul aria-label="Related work">
          {related.map(project => <li key={project.id}><a href={`#project-${project.id}`}>{project.title}<ArrowUpRight size={16} aria-hidden="true" /></a></li>)}
          {relatedRoles.map(({ role, index }) => <li key={role.org}><a href={`#experience-role-${index + 1}`}>{role.org} · {role.role}<ArrowUpRight size={16} aria-hidden="true" /></a></li>)}
        </ul> : <p>No linked project or role yet.</p>}
      </div>
    </section>
  </div>;
}
