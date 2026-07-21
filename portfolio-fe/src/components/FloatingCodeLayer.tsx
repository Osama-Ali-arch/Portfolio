import { useMemo } from "react";
import { useScrollActState } from "../scroll/ScrollActContext";
import "./FloatingCodeLayer.css";

const SNIPPETS = [
  "{ }",
  "</>",
  "=>",
  "const",
  "fn()",
  "0 | 1",
  "// api",
  "async",
  "await",
  "import",
  "export",
  "JSON",
  "{}",
  "[]",
  "===",
  "npm",
  "git",
  "rgb()",
  "null",
  "<div>",
  "();",
  "return",
  ".map()",
  "useState",
  "try {}",
  "curl",
  ":5000",
  "mongo",
  "react",
  "node",
  "tsx",
  "vite",
  "JWT",
  "CRUD",
  "query",
  "schema",
  "deploy",
  "0xFF",
  "true",
  "false",
  "&&",
  "||",
  "!==",
  "fetch()",
  "POST",
  "GET",
  "localhost",
  "< />",
  "/* */",
  "if ()",
  "for ()",
  "=> {}",
  ".env",
  "push()",
  "pull",
  "merge",
  "debug",
];

interface CodeItem {
  id: number;
  text: string;
  left: string;
  top: string;
  duration: number;
  delay: number;
  size: number;
  opacity: number;
}

const buildItems = (count: number): CodeItem[] =>
  Array.from({ length: count }, (_, id) => ({
    id,
    text: SNIPPETS[id % SNIPPETS.length]!,
    left: `${4 + Math.random() * 92}%`,
    top: `${2 + Math.random() * 96}%`,
    duration: 18 + Math.random() * 22,
    delay: Math.random() * -30,
    size: 0.65 + Math.random() * 0.55,
    opacity: 0.04 + Math.random() * 0.06,
  }));

export const FloatingCodeLayer = () => {
  const items = useMemo(() => buildItems(36), []);
  const { codeLayerOpacity } = useScrollActState();

  return (
    <div
      className="floating-code"
      aria-hidden="true"
      style={{ opacity: codeLayerOpacity }}
    >
      <div className="floating-code__grid" />
      {items.map((item) => (
        <span
          key={item.id}
          className="floating-code__snippet"
          style={{
            left: item.left,
            top: item.top,
            fontSize: `${item.size}rem`,
            opacity: item.opacity,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        >
          {item.text}
        </span>
      ))}
    </div>
  );
};
