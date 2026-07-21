import { useState } from "react";
import { Layout, Menu, Button, Breadcrumb } from "antd";
import {
  DashboardOutlined,
  UserOutlined,
  ProjectOutlined,
  ToolOutlined,
  BookOutlined,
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

const routeTitles: Record<string, string> = {
  "/": "Dashboard",
  "/analytics": "Analytics",
  "/profile": "Profile",
  "/projects": "Projects",
  "/skills": "Skills",
  "/academia": "Education",
  "/social": "Social Links",
};

const PUBLIC_SITE = import.meta.env.VITE_PUBLIC_SITE_URL || "http://localhost:5173";

export const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = routeTitles[location.pathname] ?? "Admin";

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
        { key: "/academia", icon: <BookOutlined />, label: "Education" },
        { key: "/social", icon: <ShareAltOutlined />, label: "Social Links" },
      ],
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="dark" width={240}>
        <div className="admin-sidebar-brand">
          <span className="admin-sidebar-brand__dot" />
          {!collapsed && <span>Portfolio Admin</span>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="admin-layout-header" style={{ padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#121212" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ color: "#faf6f0" }}
            />
            <Breadcrumb
              items={[
                { title: <Link to="/">Admin</Link> },
                { title: pageTitle },
              ]}
            />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button type="text" icon={<LinkOutlined />} href={PUBLIC_SITE} target="_blank" style={{ color: "#a89a88" }}>
              Live Site
            </Button>
            <Button type="text" icon={<LogoutOutlined />} onClick={logout} style={{ color: "#a89a88" }}>
              Logout
            </Button>
          </div>
        </Header>
        <Content style={{ margin: 24 }}>
          <div className="admin-content-area" style={{ padding: 24 }}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};
