import { useState } from "react";
import { Alert, Button, Card, Input, Select, Space, Table } from "antd";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";

interface SearchRow {
  query: string;
  page: string;
  position: number;
  impressions: number;
  clicks: number;
  ctr: number;
}

interface SearchReport {
  status: "not_configured" | "access_required" | "ready";
  property: string;
  startDate: string;
  endDate: string;
  rows: SearchRow[];
}

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
const consoleUrl = "https://search.google.com/search-console";

export function SearchConsole() {
  const [days, setDays] = useState(28);
  const [filter, setFilter] = useState("");
  const report = useQuery({
    queryKey: ["search-console", days],
    queryFn: async ({ signal }) => {
      const response = await api.get<{ data: SearchReport }>("/search-console", { params: { days }, signal });
      return response.data.data;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const data = report.data;
  const keyword = filter.trim().toLowerCase();
  const rows = data?.rows.filter(({ query, page }) =>
    query.toLowerCase().includes(keyword) || page.toLowerCase().includes(keyword),
  );

  return (
    <>
      <PageHeader
        title="Google Search"
        subtitle="Search Console keywords, landing pages, and average positions."
        action={<Button href={consoleUrl} target="_blank" rel="noreferrer">Open Search Console</Button>}
      />
      {report.isError && <Alert showIcon type="error" title="Google Search report couldn’t load." action={
        <Button onClick={() => report.refetch()}>Retry</Button>
      } />}
      {data?.status === "not_configured" && <Alert showIcon type="info" title="Search Console connection needed"
        description="Verify the portfolio in Google Search Console and configure read-only access for the admin backend." />}
      {data?.status === "access_required" && <Alert showIcon type="warning" title="Google hasn’t granted report access"
        description="Check that the property is verified and the admin backend has permission to read its Search Console report."
        action={<Button onClick={() => report.refetch()}>Refresh</Button>} />}
      {!report.isError && (!data || data.status === "ready") && (
        <Card className="admin-panel-card" title="Search performance" loading={report.isPending}>
          {data && (
            <>
              <p>{data.property} · {data.startDate} to {data.endDate}</p>
              <Space wrap style={{ marginBlock: "0.75rem" }}>
                <Input.Search aria-label="Filter keywords or pages" placeholder="Filter keywords or pages" allowClear value={filter} onChange={(event) => setFilter(event.target.value)} />
                <Select aria-label="Date range" value={days} onChange={setDays} options={[
                  { value: 28, label: "Last 28 days" },
                  { value: 90, label: "Last 90 days" },
                ]} />
              </Space>
              <div className="admin-table-scroll">
                <Table<SearchRow>
                  size="small"
                  rowKey={({ query, page }) => JSON.stringify([query, page])}
                  dataSource={rows}
                  scroll={{ x: 850 }}
                  loading={report.isFetching}
                  locale={{ emptyText: keyword ? "No matching keywords or pages." : "Google returned no finalized search data for this range." }}
                  columns={[
                    { title: "Keyword", dataIndex: "query", width: 220 },
                    { title: "Landing page", dataIndex: "page", width: 240, ellipsis: true, render: (page: string) => <a href={page} target="_blank" rel="noreferrer" title={page}>{page}</a> },
                    { title: "Avg. position", dataIndex: "position", width: 130, align: "right", sorter: (a, b) => a.position - b.position, render: (value: number) => number.format(value) },
                    { title: "Impressions", dataIndex: "impressions", width: 115, align: "right", sorter: (a, b) => a.impressions - b.impressions },
                    { title: "Clicks", dataIndex: "clicks", align: "right", sorter: (a, b) => a.clicks - b.clicks },
                    { title: "CTR", dataIndex: "ctr", align: "right", sorter: (a, b) => a.ctr - b.ctr, render: (value: number) => percent.format(value) },
                  ]}
                />
              </div>
              <p>Average position is measured across Google impressions. Google supplies up to 1,000 top keyword and page combinations for this report.</p>
            </>
          )}
        </Card>
      )}
    </>
  );
}
