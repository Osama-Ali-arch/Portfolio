import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export const PageHeader = ({ title, subtitle, action }: PageHeaderProps) => (
  <header className="admin-page-header">
    <div>
      <h1 className="admin-heading">{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {action && <div className="admin-page-header__action">{action}</div>}
  </header>
);
