import { Card } from "antd";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  loading?: boolean;
}

export const StatCard = ({ label, value, icon: Icon, loading }: StatCardProps) => (
  <Card className="admin-stat-card" loading={loading}>
    <div className="admin-stat-card__inner">
      <div className="admin-stat-card__icon">
        <Icon size={20} />
      </div>
      <div className="admin-stat-card__meta">
        <div className="admin-stat-card__label">{label}</div>
        <div className="admin-stat-card__value" title={String(value)}>
          {value}
        </div>
      </div>
    </div>
  </Card>
);
