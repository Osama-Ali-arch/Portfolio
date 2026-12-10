import { theme, type ThemeConfig } from "antd";

export type AdminAppearance = "light" | "dark";

export function getAdminTheme(appearance: AdminAppearance): ThemeConfig {
  const dark = appearance === "dark";
  const background = dark ? "#261b21" : "#fffdfb";
  const elevated = dark ? "#33242d" : "#fffdfb";
  const border = dark ? "#523541" : "#e9dbda";

  return {
    algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: dark ? "#b45571" : "#863651",
      colorLink: dark ? "#f2a7b9" : "#863651",
      colorBgContainer: background,
      colorBgElevated: elevated,
      colorBgLayout: dark ? "#1b1318" : "#f8f3f1",
      colorBorder: border,
      colorBorderSecondary: border,
      colorText: dark ? "#fbecf0" : "#321e28",
      colorTextSecondary: dark ? "#cdb6c1" : "#715962",
      borderRadius: 9,
      fontFamily: '"Segoe UI", system-ui, sans-serif',
      fontSize: 14,
      controlHeight: 38,
    },
    components: {
      Card: { headerFontSize: 16 },
      Table: {
        headerBg: dark ? "#30232b" : "#f8f1f0",
        headerColor: dark ? "#e0cbd3" : "#664953",
        rowHoverBg: dark ? "#34242c" : "#fbf3f6",
        borderColor: border,
        stickyScrollBarBg: "var(--admin-scroll-thumb)",
      },
    },
  };
}
