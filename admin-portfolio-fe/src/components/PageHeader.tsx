import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export const PageHeader = ({ title, subtitle, action }: PageHeaderProps) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 28,
      flexWrap: "wrap",
      gap: 16,
    }}
  >
    <div>
      <h1 className="admin-heading" style={{ fontSize: "1.75rem", marginBottom: 4 }}>
        {title}
      </h1>
      {subtitle && <p style={{ color: "#a89a88", margin: 0 }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);
