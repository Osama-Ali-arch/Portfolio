import type { ReactNode } from "react";

interface TextRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export const TextReveal = ({ children, className = "", delay = 0 }: TextRevealProps) => (
  <div className={`text-reveal ${className}`.trim()} style={{ "--reveal-delay": `${delay * 8}%` } as React.CSSProperties}>
    {children}
  </div>
);
