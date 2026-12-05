import { cvSkills } from "../cv";
import type { Skill } from "../types";

export function SkillsScene({ skills }: { skills: Skill[] }) {
  const categories = new Map<string, Set<string>>(
    cvSkills.map(({ category, names }) => [category, new Set(names)]),
  );
  const names = new Set(cvSkills.flatMap((group) => group.names).map((name) => name.toLowerCase()));
  for (const skill of skills) {
    const name = skill.name.trim();
    if (!name || names.has(name.toLowerCase())) continue;
    names.add(name.toLowerCase());
    const category = categories.get(skill.category) ?? new Set<string>();
    category.add(name);
    categories.set(skill.category, category);
  }

  return (
    <section id="skills" className="section skills">
      <div className="container">
        <h2 className="section-title">Skills &amp; tools</h2>
        <div className="skills__grid">
          {Array.from(categories, ([category, items]) => (
            <article key={category} className="glass-panel skills__group">
              <h3>{category}</h3>
              <ul>{Array.from(items, (name) => <li key={name}>{name}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
