import { useState } from "react";
import { Card, Col, Row, Table, Tabs, DatePicker, Tag } from "antd";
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
import { formatVisitLocation } from "../utils/formatLocation";

const { RangePicker } = DatePicker;
const PIE_COLORS = ["#f5c842", "#ff8c2a", "#6ec4ff", "#ffd060", "#ffaa55"];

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
  const visitsData = visits.data?.data.data?.visits ?? [];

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
    { title: "Browser", dataIndex: "browser" },
    {
      title: "Location",
      render: (_: unknown, r: Visit) => formatVisitLocation(r),
    },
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
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <StatCard
          label="Total Visits"
          value={summaryData?.totalVisits ?? 0}
          icon={Eye}
          loading={summary.isLoading}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <StatCard
          label="Avg. Time"
          value={formatDuration(summaryData?.avgDurationSeconds ?? 0)}
          icon={Clock}
          loading={summary.isLoading}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <StatCard
          label="Top Referrer"
          value={summaryData?.topReferrer ?? "—"}
          icon={Link2}
          loading={summary.isLoading}
        />
      </Col>
      <Col xs={24} sm={12} lg={6}>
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
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={10}>
        <Card className="admin-panel-card" title="Direct vs Referred">
          <ResponsiveContainer width="100%" height={260}>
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
                outerRadius={90}
                label
              >
                {PIE_COLORS.map((color, i) => (
                  <Cell key={i} fill={color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </Col>
      <Col xs={24} lg={14}>
        <Card className="admin-panel-card" title="Top Referrer Domains">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={referralsData?.byDomain ?? []}>
              <XAxis dataKey="domain" tick={{ fill: "#a89a88", fontSize: 12 }} />
              <YAxis tick={{ fill: "#a89a88", fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: "#242424", border: "1px solid rgba(255,255,255,0.08)" }}
              />
              <Bar dataKey="count" fill="#f5c842" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Col>
      <Col xs={24} md={12}>
        <Card className="admin-panel-card" title="UTM Sources">
          <Table
            size="small"
            pagination={false}
            rowKey="source"
            dataSource={referralsData?.byUtmSource ?? []}
            columns={[
              { title: "Source", dataIndex: "source" },
              { title: "Visits", dataIndex: "count" },
            ]}
          />
        </Card>
      </Col>
      <Col xs={24} md={12}>
        <Card className="admin-panel-card" title="Custom Ref (?ref=)">
          <Table
            size="small"
            pagination={false}
            rowKey="ref"
            dataSource={referralsData?.byCustomRef ?? []}
            columns={[
              { title: "Ref", dataIndex: "ref" },
              { title: "Visits", dataIndex: "count" },
            ]}
          />
        </Card>
      </Col>
    </Row>
  );

  const visitorsTab = (
    <Card className="admin-panel-card">
      <Table
        rowKey="_id"
        columns={visitColumns}
        dataSource={visitsData}
        loading={visits.isLoading}
        pagination={{ pageSize: 20 }}
        expandable={{
          expandedRowRender: (record) => (
            <div style={{ color: "#a89a88" }}>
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
    </Card>
  );

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Visitor logs, referrals, device info, and engagement"
        action={
          <RangePicker
            onChange={(dates) => setDateRange(dates)}
            style={{ borderColor: "rgba(245,200,66,0.2)" }}
          />
        }
      />
      <Tabs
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
