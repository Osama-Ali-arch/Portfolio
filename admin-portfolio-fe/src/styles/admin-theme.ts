import type { ThemeConfig } from "antd";

export const adminTheme: ThemeConfig = {
  algorithm: undefined,
  token: {
    colorPrimary: "#f5c842",
    colorBgContainer: "#242424",
    colorBgElevated: "#2a2a2a",
    colorBgLayout: "#181818",
    colorBorder: "rgba(255, 255, 255, 0.08)",
    colorText: "#f0f0f0",
    colorTextSecondary: "#a0a0a0",
    borderRadius: 12,
    fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  components: {
    Layout: {
      siderBg: "#121212",
      headerBg: "#121212",
      bodyBg: "#181818",
    },
    Menu: {
      darkItemBg: "#121212",
      darkItemSelectedBg: "rgba(245, 200, 66, 0.12)",
      darkItemSelectedColor: "#f5c842",
      darkItemHoverBg: "rgba(245, 200, 66, 0.06)",
    },
    Card: {
      colorBgContainer: "#242424",
    },
    Table: {
      colorBgContainer: "#242424",
      headerBg: "#2a2a2a",
    },
  },
};
