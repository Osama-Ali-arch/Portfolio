import { cvSkills } from "../cv";
import type { Skill } from "../types";

const fallbackSkills: Skill[] = cvSkills.flatMap(({ category, names }) =>
  names.map((name) => ({ category, name })),
);

function TitleLetters({ word }: { word: string }) {
  return Array.from(word, (letter, index) => <span key={index}>{letter}</span>);
}

export function SkillsScene({ skills = fallbackSkills }: { skills?: Skill[] }) {
  const categories = new Map<string, string[]>();
  const names = new Set<string>();
  for (const skill of skills) {
    const name = skill.name.trim();
    const key = name.toLowerCase();
    if (!name || names.has(key)) continue;
    names.add(key);
    const category = skill.category.trim();
    const group = categories.get(category) ?? [];
    group.push(name);
    categories.set(category, group);
  }

  if (!names.size) return null;

  const items = Array.from(categories, ([category, skills]) => [
    <li key={`category:${category}`} className="skills__category">{category}</li>,
    ...Array.from(skills, (name) => <li key={`skill:${name}`} className="skills__item">{name}</li>),
  ]);

  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="skills__composition">
        <h2 id="skills-title" className="skills__heading" aria-label="Skills &amp; tools">
          <span className="skills__heading-word skills__heading-word--above" aria-hidden="true">
            <TitleLetters word="Skills" />
          </span>
          <span className="skills__heading-word skills__heading-word--below" aria-hidden="true">
            <span className="skills__heading-amp">&amp;</span>
            <TitleLetters word="tools" />
          </span>
        </h2>
        <div className="skills__ticker">
          <div className="skills__viewport">
            <div className="skills__track">
              <ul className="skills__line" role="list">{items}</ul>
              <ul className="skills__line" aria-hidden="true">{items}</ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
