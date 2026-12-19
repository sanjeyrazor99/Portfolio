import { useState } from "react";
import { ArrowUpRight, Braces, BrainCircuit, Clapperboard } from "lucide-react";
import { projects, skillGroups } from "@/data/portfolio";

const categoryIcons = [Braces, BrainCircuit, Clapperboard];

function skillKeys(label: string) {
  return label.split(/[(),]/).map(part => part.trim().toLowerCase()).filter(Boolean);
}

export default function SkillsExplorer({ professional = false }: { professional?: boolean } = {}) {
  const [category, setCategory] = useState(0);
  const [selected, setSelected] = useState(skillGroups[0].skills[0]);
  const group = skillGroups[category];
  const selectedKeys = skillKeys(selected);
  const relatedProjects = projects.filter(project =>
    project.tags.some(tag => skillKeys(tag).some(key => selectedKeys.includes(key) || selectedKeys.includes(`nvidia ${key}`)))
  );

  return (
    <div className="studio-skills-explorer" data-skill-category={group.id}>
      <div className="studio-skills-categories" role="group" aria-label="Skill categories">
        {skillGroups.map((item, index) => {
          const Icon = categoryIcons[index];
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === index}
              aria-controls="skill-bank"
              onClick={() => {
                if (category === index) return;
                setCategory(index);
                setSelected(item.skills[0]);
              }}
            >
              {Icon && <Icon size={18} strokeWidth={1.5} aria-hidden="true" />}
              <span>{item.title}</span>
              <small>{item.skills.length}</small>
            </button>
          );
        })}
      </div>
      <div className="studio-skills-workspace">
        <section id="skill-bank" className="studio-skill-bank" aria-labelledby="skill-bank-heading">
          <h3 id="skill-bank-heading">{group.title}</h3>
          <ul key={group.id}>
            {group.skills.map(skill => (
              <li key={skill}>
                <button
                  type="button"
                  aria-pressed={selected === skill}
                  aria-controls="skill-inspector"
                  onClick={() => setSelected(skill)}
                >
                  {skill}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <aside id="skill-inspector" className="studio-skill-inspector" aria-labelledby="skill-inspector-heading">
          <div key={selected} className="studio-skill-inspector-content">
            <header className="studio-skill-detail-heading">
              <h3 id="skill-inspector-heading">{selected}</h3>
              {professional ? <div className="professional-skill-mark" aria-hidden="true">
                {Array.from({ length: 25 }, (_, index) => <i key={index} style={{ "--dot-delay": `${index * 18}ms` } as React.CSSProperties} />)}
              </div> : <div className="match-skill-kit" aria-hidden="true">
                <div className="match-skill-shirt">
                  <span>{selected.split(/[\s-]/).map(word => word[0]).slice(0, 2).join("")}</span>
                </div>
              </div>}
            </header>
            <p className="studio-skill-inspector-label">Related projects</p>
            {relatedProjects.length > 0 ? (
              <ul>
                {relatedProjects.map(project => (
                  <li key={project.id}>
                    <a href={"#project-" + project.id}>{project.title}<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" /></a>
                  </li>
                ))}
              </ul>
            ) : <p className="studio-skill-no-projects">No listed projects for this skill.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
