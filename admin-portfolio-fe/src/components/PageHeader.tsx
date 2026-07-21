import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export const PageHeader = ({ title, subtitle, action }: PageHeaderProps) => (
  <div className="admin-page-header">
    <div>
      <h1 className="admin-heading" style={{ fontSize: "1.75rem", marginBottom: 4 }}>
        {title}
      </h1>
      {subtitle && <p style={{ color: "#a89a88", margin: 0 }}>{subtitle}</p>}
    </div>
    {action ? <div className="admin-page-header__action">{action}</div> : null}
  </div>
);
