import { Card, Empty, Table, Tag } from "antd";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import dayjs from "dayjs";
import { Clock, Eye, FolderKanban, Globe, LayoutGrid, Link2, Wrench } from "lucide-react";
import { projectsApi, skillsApi, servicesApi, socialApi, analyticsApi, profileApi } from "../api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import type { Visit } from "../types";
import { formatVisitLocation } from "../utils/formatLocation";

const formatDuration = (seconds: number) => (
  seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`
);

const visitColumns = [
  { title: "Time", dataIndex: "startedAt", width: 132, render: (value: string) => dayjs(value).format("MMM D, HH:mm") },
  { title: "Source", width: 150, ellipsis: true, render: (_: unknown, visit: Visit) => <Tag>{visit.customRef || visit.referrerDomain || "Direct"}</Tag> },
  { title: "Device", dataIndex: "device", width: 100 },
  { title: "Location", width: 150, ellipsis: true, render: (_: unknown, visit: Visit) => formatVisitLocation(visit) },
  { title: "Duration", dataIndex: "durationSeconds", width: 90, render: formatDuration },
];

export function Dashboard() {
  const profile = useQuery({ queryKey: ["profile"], queryFn: async () => (await profileApi.get()).data.data });
  const projects = useQuery({ queryKey: ["projects"], queryFn: async () => (await projectsApi.getAll()).data.data });
  const skills = useQuery({ queryKey: ["skills"], queryFn: async () => (await skillsApi.getAll()).data.data });
  const services = useQuery({ queryKey: ["services"], queryFn: async () => (await servicesApi.getAll()).data.data });
  const social = useQuery({ queryKey: ["social"], queryFn: async () => (await socialApi.getAll()).data.data });
  const analytics = useQuery({ queryKey: ["analytics-summary"], queryFn: async () => (await analyticsApi.getSummary()).data.data });
  const referrals = useQuery({ queryKey: ["analytics-referrals"], queryFn: async () => (await analyticsApi.getReferrals()).data.data });
  const name = profile.data?.name?.trim().split(/\s+/)[0];
  const summary = analytics.data;
  const referralChart = referrals.data?.byDomain?.slice(0, 6) ?? [];
  const recentVisits = Array.isArray(summary?.recentVisits) ? summary.recentVisits : [];

  const resources = [
    { label: "Projects", path: "/projects", icon: FolderKanban, data: projects.data },
    { label: "Skills", path: "/skills", icon: Wrench, data: skills.data },
    { label: "Services", path: "/services", icon: LayoutGrid, data: services.data },
    { label: "Social links", path: "/social", icon: Link2, data: social.data },
  ];

  return (
    <div className="admin-page">
      <PageHeader title={name ? `Welcome back, ${name}` : "Dashboard"} subtitle="See how your portfolio is performing and manage its content." />
      <section className="admin-stat-grid" aria-label="Portfolio metrics">
        <StatCard label="Visits today" value={summary?.visitsToday ?? "—"} icon={Eye} loading={analytics.isLoading} />
        <StatCard label="Avg. visit time" value={summary ? formatDuration(summary.avgDurationSeconds) : "—"} icon={Clock} loading={analytics.isLoading} />
        <StatCard label="Top referrer" value={summary?.topReferrer || "—"} icon={Link2} loading={analytics.isLoading} />
        <StatCard label="Top country" value={summary?.topCountry || "—"} icon={Globe} loading={analytics.isLoading} />
      </section>

      <div className="admin-dashboard-grid">
        <Card className="admin-panel-card" title="Top referral sources" loading={referrals.isLoading}>
          {referralChart.length ? (
            <div className="admin-chart-wrap" aria-label="Visits by source">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={referralChart} layout="vertical" margin={{ top: 6, right: 12, bottom: 0, left: 1 }}>
                  <CartesianGrid horizontal={false} stroke="var(--admin-border)" strokeDasharray="4 4" />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--admin-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="domain" width={92} tick={{ fill: "var(--admin-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value) => [value, "Visits"]} contentStyle={{ background: "var(--admin-surface)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }} />
                  <Bar dataKey="count" fill="var(--admin-chart)" radius={[0, 6, 6, 0]} maxBarSize={25} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="admin-chart-empty"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={referrals.isError ? "Referral data unavailable" : "No referral data yet"} /></div>}
        </Card>
        <Card className="admin-panel-card" title="Portfolio content">
          <ul className="admin-resource-list">
            {resources.map(({ label, path, icon: Icon, data }) => (
              <li key={path}>
                <Link to={path}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                  <span className="admin-resource-list__count">{data?.length ?? "—"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card className="admin-panel-card admin-panel-card--table" title="Recent visits" extra={<Link to="/analytics">View analytics</Link>}>
        <div className="admin-table-scroll">
          <Table size="small" rowKey="_id" columns={visitColumns} dataSource={recentVisits} pagination={false}
            loading={analytics.isLoading} scroll={{ x: 622 }} tableLayout="fixed"
            locale={{ emptyText: analytics.isError ? "Visit data unavailable" : "No visits recorded yet" }} />
        </div>
      </Card>
    </div>
  );
}
