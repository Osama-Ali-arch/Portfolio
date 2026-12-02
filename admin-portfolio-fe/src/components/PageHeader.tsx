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
      {subtitle && <p style={{ color: "#8aa39e", margin: 0 }}>{subtitle}</p>}
    </div>
    {action ? <div className="admin-page-header__action">{action}</div> : null}
  </div>
);
