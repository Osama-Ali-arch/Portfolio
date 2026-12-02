import type { ThemeConfig } from "antd";

export const adminTheme: ThemeConfig = {
  algorithm: undefined,
  token: {
    colorPrimary: "#5eead4",
    colorBgContainer: "#070b0a",
    colorBgElevated: "#0e1513",
    colorBgLayout: "#000000",
    colorBorder: "rgba(94, 234, 212, 0.12)",
    colorText: "#eef8f6",
    colorTextSecondary: "#8aa39e",
    borderRadius: 12,
    fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  components: {
    Layout: {
      siderBg: "#050807",
      headerBg: "#050807",
      bodyBg: "#000000",
    },
    Menu: {
      darkItemBg: "#050807",
      darkItemSelectedBg: "rgba(94, 234, 212, 0.12)",
      darkItemSelectedColor: "#5eead4",
      darkItemHoverBg: "rgba(94, 234, 212, 0.06)",
    },
    Card: {
      colorBgContainer: "#070b0a",
    },
    Table: {
      colorBgContainer: "#070b0a",
      headerBg: "#0e1513",
    },
  },
};
