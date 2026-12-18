import { useState } from "react";
import { Card, Col, Row, Table, Tabs, DatePicker, Tag, Tooltip as FieldTooltip } from "antd";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import dayjs, { type Dayjs } from "dayjs";
import { analyticsApi } from "../api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { Eye, Clock, Globe, Link2 } from "lucide-react";
import type { Visit } from "../types";

const { RangePicker } = DatePicker;
const PIE_COLORS = ["var(--admin-chart)", "var(--admin-chart-alt)"];

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

export const Analytics = () => {
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const from = dateRange?.[0]?.format("YYYY-MM-DD");
  const to = dateRange?.[1]?.format("YYYY-MM-DD");

  const summary = useQuery({
    queryKey: ["analytics-summary", from, to],
    queryFn: () => analyticsApi.getSummary({ from, to }),
  });

  const referrals = useQuery({
    queryKey: ["analytics-referrals", from, to],
    queryFn: () => analyticsApi.getReferrals({ from, to }),
  });

  const visits = useQuery({
    queryKey: ["analytics-visits", from, to],
    queryFn: () => analyticsApi.getVisits({ page: 1, limit: 50, from, to }),
  });

  const summaryData = summary.data?.data.data;
  const referralsData = referrals.data?.data.data;
  const visitsData = Array.isArray(visits.data?.data.data?.visits)
    ? visits.data.data.data.visits
    : [];

  const visitColumns = [
    {
      title: "Date",
      dataIndex: "startedAt",
      render: (v: string) => dayjs(v).format("MMM D, HH:mm"),
    },
    {
      title: "Referral",
      render: (_: unknown, r: Visit) => (
        <Tag color="gold">{r.customRef ?? r.referrerDomain}</Tag>
      ),
    },
    { title: "Device", dataIndex: "device" },
    {
      title: "Model",
      dataIndex: "deviceModel",
      render: (model?: string) => model || <FieldTooltip title="Browser did not report a model">—</FieldTooltip>,
    },
    { title: "Browser", dataIndex: "browser" },
    {
      title: <FieldTooltip title="Approximate city from the visitor’s network IP.">City</FieldTooltip>,
      dataIndex: "city",
      render: (city?: string) => city || "—",
    },
    { title: "Country", dataIndex: "country", render: (country?: string) => country || "—" },
    { title: "IP Address", dataIndex: "ipAddress", render: (ipAddress?: string) => ipAddress ? <code>{ipAddress}</code> : "—" },
    {
      title: "Time",
      dataIndex: "durationSeconds",
      render: (v: number) => formatDuration(v),
    },
    {
      title: "Clicks",
      dataIndex: "clicks",
      render: (clicks: Visit["clicks"]) => clicks?.length ?? 0,
    },
  ];

  const overviewTab = (
    <Row gutter={[12, 12]}>
      <Col xs={12} sm={12} lg={6}>
        <StatCard
          label="Total Visits"
          value={summaryData?.totalVisits ?? 0}
          icon={Eye}
          loading={summary.isLoading}
        />
      </Col>
      <Col xs={12} sm={12} lg={6}>
        <StatCard
          label="Avg. Time"
          value={formatDuration(summaryData?.avgDurationSeconds ?? 0)}
          icon={Clock}
          loading={summary.isLoading}
        />
      </Col>
      <Col xs={12} sm={12} lg={6}>
        <StatCard
          label="Top Referrer"
          value={summaryData?.topReferrer ?? "—"}
          icon={Link2}
          loading={summary.isLoading}
        />
      </Col>
      <Col xs={12} sm={12} lg={6}>
        <StatCard
          label="Top Country"
          value={summaryData?.topCountry ?? "—"}
          icon={Globe}
          loading={summary.isLoading}
        />
      </Col>
    </Row>
  );

  const referralsTab = (
    <Row gutter={[12, 12]}>
      <Col xs={24} lg={10}>
        <Card className="admin-panel-card" title="Direct vs Referred">
          <div className="admin-chart-wrap" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: "Direct", value: referralsData?.directVsReferred.direct ?? 0 },
                    { name: "Referred", value: referralsData?.directVsReferred.referred ?? 0 },
                  ]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {PIE_COLORS.map((color, i) => (
                    <Cell key={i} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Col>
      <Col xs={24} lg={14}>
        <Card className="admin-panel-card" title="Top Referrer Domains">
          <div className="admin-chart-wrap" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={Array.isArray(referralsData?.byDomain) ? referralsData.byDomain : []}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <XAxis dataKey="domain" tick={{ fill: "var(--admin-muted)", fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={48} />
                <YAxis tick={{ fill: "var(--admin-muted)", fontSize: 10 }} width={32} />
                <Tooltip
                  contentStyle={{ background: "var(--admin-surface)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }}
                />
                <Bar dataKey="count" fill="var(--admin-chart)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Col>
      <Col xs={24} md={12}>
        <Card className="admin-panel-card admin-panel-card--table" title="UTM Sources">
          <div className="admin-table-scroll">
            <Table
              size="small"
              pagination={false}
              rowKey="source"
              scroll={{ x: 280 }}
              dataSource={Array.isArray(referralsData?.byUtmSource) ? referralsData.byUtmSource : []}
              columns={[
                { title: "Source", dataIndex: "source" },
                { title: "Visits", dataIndex: "count", width: 80 },
              ]}
            />
          </div>
        </Card>
      </Col>
      <Col xs={24} md={12}>
        <Card className="admin-panel-card admin-panel-card--table" title="Custom Ref (?ref=)">
          <div className="admin-table-scroll">
            <Table
              size="small"
              pagination={false}
              rowKey="ref"
              scroll={{ x: 280 }}
              dataSource={Array.isArray(referralsData?.byCustomRef) ? referralsData.byCustomRef : []}
              columns={[
                { title: "Ref", dataIndex: "ref" },
                { title: "Visits", dataIndex: "count", width: 80 },
              ]}
            />
          </div>
        </Card>
      </Col>
    </Row>
  );

  const visitorsTab = (
    <Card className="admin-panel-card admin-panel-card--table">
      <div className="admin-table-scroll">
        <Table
          size="small"
          rowKey="_id"
          columns={visitColumns}
          dataSource={visitsData}
          loading={visits.isLoading}
          scroll={{ x: 1080 }}
          pagination={{ pageSize: 20, simple: true }}
          expandable={{
            expandedRowRender: (record) => (
              <div style={{ color: "var(--admin-muted)", wordBreak: "break-word" }}>
                {record.clicks?.length ? (
                  record.clicks.map((c, i) => (
                    <div key={i}>
                      {c.type}: {c.label} {c.url ? `→ ${c.url}` : ""}
                    </div>
                  ))
                ) : (
                  "No clicks recorded"
                )}
              </div>
            ),
          }}
        />
      </div>
    </Card>
  );

  return (
    <div className="admin-page">
      <PageHeader
        title="Analytics"
        subtitle="Visitor logs, referrals, device info, and engagement"
        action={
          <RangePicker
            onChange={(dates) => setDateRange(dates)}
            style={{ width: "100%" }}
          />
        }
      />
      <Tabs
        className="admin-tabs"
        defaultActiveKey="overview"
        items={[
          { key: "overview", label: "Overview", children: overviewTab },
          { key: "referrals", label: "Referrals", children: referralsTab },
          { key: "visitors", label: "Visitors", children: visitorsTab },
        ]}
      />
    </div>
  );
};
