import { Button, Card, Col, Row, Table, Tag } from "antd";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import dayjs from "dayjs";
import {
  projectsApi,
  skillsApi,
  academiaApi,
  socialApi,
  analyticsApi,
  profileApi,
} from "../api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { Eye, Clock, Link2, Globe, ExternalLink } from "lucide-react";
import type { Visit } from "../types";
import { formatVisitLocation } from "../utils/formatLocation";

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

const PUBLIC_SITE = import.meta.env.VITE_PUBLIC_SITE_URL || "http://localhost:5173";

export const Dashboard = () => {
  const profile = useQuery({ queryKey: ["profile"], queryFn: () => profileApi.get() });
  const projects = useQuery({ queryKey: ["projects"], queryFn: () => projectsApi.getAll() });
  const skills = useQuery({ queryKey: ["skills"], queryFn: () => skillsApi.getAll() });
  const academia = useQuery({ queryKey: ["academia"], queryFn: () => academiaApi.getAll() });
  const social = useQuery({ queryKey: ["social"], queryFn: () => socialApi.getAll() });
  const analytics = useQuery({ queryKey: ["analytics-summary"], queryFn: () => analyticsApi.getSummary() });
  const referrals = useQuery({ queryKey: ["analytics-referrals"], queryFn: () => analyticsApi.getReferrals() });

  const name = profile.data?.data.data.name?.split(" ")[0] ?? "Admin";
  const summary = analytics.data?.data.data;
  const referralChart = referrals.data?.data.data?.byDomain?.slice(0, 6) ?? [];
  const recentVisits = summary?.recentVisits ?? [];

  const visitColumns = [
    {
      title: "Time",
      dataIndex: "startedAt",
      width: 108,
      render: (v: string) => dayjs(v).format("MMM D, HH:mm"),
    },
    {
      title: "Source",
      width: 88,
      ellipsis: true,
      render: (_: unknown, r: Visit) => (
        <Tag color="gold">{r.customRef ?? r.referrerDomain}</Tag>
      ),
    },
    { title: "Device", dataIndex: "device", width: 72, ellipsis: true },
    {
      title: "Location",
      width: 120,
      ellipsis: true,
      render: (_: unknown, r: Visit) => formatVisitLocation(r),
    },
    {
      title: "Duration",
      dataIndex: "durationSeconds",
      width: 72,
      render: (v: number) => formatDuration(v),
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${name}`}
        subtitle="Portfolio overview and visitor insights"
        action={
          <Button
            type="primary"
            icon={<ExternalLink size={16} />}
            href={PUBLIC_SITE}
            target="_blank"
          >
            View Live Site
          </Button>
        }
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Visits Today" value={summary?.visitsToday ?? 0} icon={Eye} loading={analytics.isLoading} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            label="Avg. Time"
            value={formatDuration(summary?.avgDurationSeconds ?? 0)}
            icon={Clock}
            loading={analytics.isLoading}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Top Referrer" value={summary?.topReferrer ?? "—"} icon={Link2} loading={analytics.isLoading} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Top Country" value={summary?.topCountry ?? "—"} icon={Globe} loading={analytics.isLoading} />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={14}>
          <Card className="admin-panel-card" title="Referral Sources">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={referralChart}>
                <XAxis dataKey="domain" tick={{ fill: "#a89a88", fontSize: 11 }} />
                <YAxis tick={{ fill: "#a89a88", fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#242424", border: "1px solid rgba(255,255,255,0.08)" }} />
                <Bar dataKey="count" fill="#f5c842" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card
            className="admin-panel-card admin-panel-card--table"
            title="Recent Visits"
            extra={<Link to="/analytics">View all</Link>}
          >
            <div className="admin-table-scroll">
              <Table
                size="small"
                rowKey="_id"
                columns={visitColumns}
                dataSource={recentVisits}
                pagination={false}
                loading={analytics.isLoading}
                scroll={{ x: 460 }}
                tableLayout="fixed"
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Card className="admin-panel-card" title="Content">
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <StatCard
              label="Projects"
              value={projects.data?.data.data.length ?? 0}
              icon={Eye}
              loading={projects.isLoading}
            />
          </Col>
          <Col xs={12} sm={6}>
            <StatCard
              label="Skills"
              value={skills.data?.data.data.length ?? 0}
              icon={Eye}
              loading={skills.isLoading}
            />
          </Col>
          <Col xs={12} sm={6}>
            <StatCard
              label="Education"
              value={academia.data?.data.data.length ?? 0}
              icon={Eye}
              loading={academia.isLoading}
            />
          </Col>
          <Col xs={12} sm={6}>
            <StatCard
              label="Social Links"
              value={social.data?.data.data.length ?? 0}
              icon={Eye}
              loading={social.isLoading}
            />
          </Col>
        </Row>
      </Card>
    </div>
  );
};
