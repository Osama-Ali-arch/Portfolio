import { useState } from "react";
import { Layout, Menu, Button, Breadcrumb, Drawer, Grid } from "antd";
import {
  DashboardOutlined,
  UserOutlined,
  ProjectOutlined,
  ToolOutlined,
  AppstoreOutlined,
  ShareAltOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BarChartOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { logout } from "../hooks/useAuth";

const { Header, Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const routeTitles: Record<string, string> = {
  "/": "Dashboard",
  "/analytics": "Analytics",
  "/profile": "Profile",
  "/projects": "Projects",
  "/skills": "Skills",
  "/services": "Services",
  "/social": "Social Links",
};

const PUBLIC_SITE = import.meta.env.VITE_PUBLIC_SITE_URL || "http://localhost:5173";

const menuItems = [
  {
    type: "group" as const,
    label: "Overview",
    children: [
      { key: "/", icon: <DashboardOutlined />, label: "Dashboard" },
      { key: "/analytics", icon: <BarChartOutlined />, label: "Analytics" },
    ],
  },
  {
    type: "group" as const,
    label: "Content",
    children: [
      { key: "/profile", icon: <UserOutlined />, label: "Profile" },
      { key: "/projects", icon: <ProjectOutlined />, label: "Projects" },
      { key: "/skills", icon: <ToolOutlined />, label: "Skills" },
      { key: "/services", icon: <AppstoreOutlined />, label: "Services" },
      { key: "/social", icon: <ShareAltOutlined />, label: "Social Links" },
    ],
  },
];

const SidebarBrand = ({ collapsed }: { collapsed?: boolean }) => (
  <div className="admin-sidebar-brand">
    <span className="admin-sidebar-brand__dot" />
    {!collapsed && <span>Portfolio Admin</span>}
  </div>
);

export const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const screens = useBreakpoint();
  const isMobile = screens.md === false;
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = routeTitles[location.pathname] ?? "Admin";

  const onMenuClick = ({ key }: { key: string }) => {
    navigate(key);
    if (isMobile) setDrawerOpen(false);
  };

  const sidebarMenu = (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[location.pathname]}
      items={menuItems}
      onClick={onMenuClick}
    />
  );

  return (
    <Layout className="admin-shell" style={{ minHeight: "100vh" }}>
      {!isMobile && (
        <Sider trigger={null} collapsible collapsed={collapsed} theme="dark" width={240}>
          <SidebarBrand collapsed={collapsed} />
          {sidebarMenu}
        </Sider>
      )}

      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={280}
          styles={{
            body: { padding: 0, background: "#000000" },
            header: { background: "#000000", borderBottom: "1px solid rgba(255,255,255,0.08)" },
          }}
          className="admin-mobile-drawer"
        >
          <SidebarBrand />
          {sidebarMenu}
        </Drawer>
      )}

      <Layout className="admin-main">
        <Header
          className="admin-layout-header"
          style={{
            padding: isMobile ? "0 12px" : "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#050505",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 8 : 16, minWidth: 0 }}>
            <Button
              type="text"
              aria-label={isMobile ? "Toggle menu" : "Collapse sidebar"}
              icon={
                isMobile
                  ? drawerOpen
                    ? <MenuFoldOutlined />
                    : <MenuUnfoldOutlined />
                  : collapsed
                    ? <MenuUnfoldOutlined />
                    : <MenuFoldOutlined />
              }
              onClick={() =>
                isMobile ? setDrawerOpen((open) => !open) : setCollapsed((c) => !c)
              }
              style={{ color: "#faf6f0", flexShrink: 0 }}
            />
            <Breadcrumb
              className="admin-breadcrumb"
              items={[
                { title: <Link to="/">Admin</Link> },
                { title: pageTitle },
              ]}
            />
          </div>
          <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
            <Button
              type="text"
              icon={<LinkOutlined />}
              href={PUBLIC_SITE}
              target="_blank"
              style={{ color: "#8aa39e" }}
            >
              {!isMobile && "Live Site"}
            </Button>
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={logout}
              style={{ color: "#8aa39e" }}
            >
              {!isMobile && "Logout"}
            </Button>
          </div>
        </Header>
        <Content className="admin-layout-content" style={{ margin: isMobile ? 8 : 24 }}>
          <div
            className="admin-content-area"
            style={{ padding: isMobile ? 12 : 24 }}
          >
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};
