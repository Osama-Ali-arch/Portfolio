import { useState } from "react";
import { Alert, App, Button, Card, Popconfirm, Select, Table, Tag, Tooltip } from "antd";
import type { TableProps } from "antd";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { useLogout } from "../hooks/useAuth";
import type { AdminSession, AdminSessionStatus } from "../types";
import { formatVisitLocation } from "../utils/formatLocation";

const dateTime = new Intl.DateTimeFormat("en-PK", {
  timeZone: "Asia/Karachi",
  dateStyle: "medium",
  timeStyle: "medium",
});
const formatTime = (value?: string) => value ? dateTime.format(new Date(value)) : "—";
const formatText = (value?: string) => value || "—";
const statuses = {
  active: { label: "Active", color: "green" },
  "logged-out": { label: "Logged out", color: "default" },
  expired: { label: "Expired", color: "orange" },
} satisfies Record<AdminSessionStatus, { label: string; color: string }>;

const columns: NonNullable<TableProps<AdminSession>["columns"]> = [
  { title: "Admin", dataIndex: "username" },
  {
    title: "Status",
    render: (_, session) => (
      <>
        <Tag color={statuses[session.status].color}>{statuses[session.status].label}</Tag>
        {session.isCurrent && <Tag color="blue">This session</Tag>}
      </>
    ),
  },
  { title: "Login", dataIndex: "loggedInAt", render: formatTime },
  { title: "Last activity", dataIndex: "lastSeenAt", render: formatTime },
  { title: "Logout", dataIndex: "loggedOutAt", render: formatTime },
  { title: "Expiry", dataIndex: "expiresAt", render: formatTime },
  { title: "Device", dataIndex: "device" },
  { title: "Model", dataIndex: "deviceModel", render: formatText },
  { title: "Browser", dataIndex: "browser", render: formatText },
  { title: "OS", dataIndex: "os", render: formatText },
  {
    title: <Tooltip title="Approximate location at login, based on the network IP.">IP location</Tooltip>,
    render: (_, session) => formatVisitLocation(session),
  },
  { title: "IP Address", dataIndex: "ipAddress", render: (ipAddress?: string) => ipAddress ? <code>{ipAddress}</code> : "—" },
];

export function LoginSessions() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<AdminSessionStatus | "all">("all");
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const signOut = useLogout();
  const query = useQuery({
    queryKey: ["admin-login-sessions", page, status],
    queryFn: async ({ signal }) => {
      const response = await authApi.getSessions({ page, status: status === "all" ? undefined : status }, signal);
      return response.data.data;
    },
    refetchInterval: 60_000,
  });
  const signOutSession = async (session: AdminSession) => {
    try {
      const signedOutCurrent = await signOut.mutateAsync(session._id);
      if (!signedOutCurrent) {
        void message.success("Session signed out.");
        if (status === "active" && page > 1 && query.data?.sessions.length === 1) {
          setPage((current) => Math.max(1, current - 1));
        }
        await queryClient.invalidateQueries({ queryKey: ["admin-login-sessions"] });
      }
    } catch {
      void message.error("Couldn’t sign out this session. Please try again.");
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        title="Login Sessions"
        subtitle="Admin logins and session activity. All times are shown in Pakistan time."
        action={<Button loading={query.isFetching} onClick={() => { void query.refetch(); }}>Refresh</Button>}
      />
      {query.isError && <Alert type="error" showIcon title="Login sessions couldn’t load." />}
      <Card className="admin-panel-card admin-panel-card--table">
        <Select
          aria-label="Session status"
          value={status}
          style={{ minWidth: 140, marginBottom: 12 }}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All sessions" },
            { value: "active", label: "Active" },
            { value: "logged-out", label: "Logged out" },
            { value: "expired", label: "Expired" },
          ]}
        />
        <div className="admin-table-scroll">
          <Table<AdminSession>
            size="small"
            rowKey="_id"
            columns={[
              ...columns,
              {
                title: "Action",
                fixed: "right",
                width: 112,
                render: (_, session) => session.status === "active" ? (
                  <Popconfirm
                    title={session.isCurrent ? "Sign out of this browser?" : "Sign out this device?"}
                    okText="Sign out"
                    cancelText="Cancel"
                    onConfirm={() => signOutSession(session)}
                  >
                    <Button danger size="small" disabled={signOut.isPending}>Sign out</Button>
                  </Popconfirm>
                ) : "—",
              },
            ]}
            dataSource={query.data?.sessions}
            loading={query.isPending}
            locale={{ emptyText: "No sessions in this view." }}
            scroll={{ x: 1640 }}
            pagination={{
              current: page,
              pageSize: query.data?.pageSize ?? 20,
              total: query.data?.total ?? 0,
              showSizeChanger: false,
              onChange: setPage,
            }}
          />
        </div>
      </Card>
    </div>
  );
}
