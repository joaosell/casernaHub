import type { ThemeConfig } from "antd";
import camoDark from "./assets/camo-dark.png";
import camoLight from "./assets/camo-light.png";

export const colors = {
  olive: "#4a5422",
  oliveDark: "#2e3415",
  oliveSoft: "#e7e9d6",
  sand: "#f3f2eb",
  khaki: "#c2b78f",
  border: "#dcdacb",
  text: "#1d2013",
  textMuted: "#6b6c5c",
  brass: "#9a7424",
  danger: "#a33a2b",
} as const;

export const camoBackground = {
  backgroundColor: colors.sand,
  backgroundImage: `url(${camoLight})`,
  backgroundSize: "256px 256px",
} as const;

export const camoDarkBackground = {
  backgroundColor: colors.oliveDark,
  backgroundImage: `linear-gradient(rgba(25, 29, 11, 0.5), rgba(25, 29, 11, 0.5)), url(${camoDark})`,
  backgroundSize: "auto, 256px 256px",
} as const;

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: colors.olive,
    colorLink: colors.olive,
    colorLinkHover: colors.oliveDark,
    colorText: colors.text,
    colorTextSecondary: colors.textMuted,
    colorBgLayout: colors.sand,
    colorBorder: colors.border,
    colorBorderSecondary: colors.border,
    colorError: colors.danger,
    fontFamily: "'Barlow', system-ui, -apple-system, 'Segoe UI', sans-serif",
    fontSize: 15,
    borderRadius: 4,
    borderRadiusLG: 6,
    controlHeight: 36,
  },
  components: {
    Layout: {
      headerBg: "#ffffff",
      headerHeight: 64,
      headerPadding: "0 clamp(12px, 1.5vw, 24px)",
      footerBg: colors.oliveDark,
      bodyBg: colors.sand,
    },
    Button: {
      fontWeight: 600,
      primaryShadow: "none",
      defaultShadow: "none",
    },
    Card: {
      headerFontSize: 15,
      headerBg: "#f8f7f0",
    },
    Tabs: {
      titleFontSize: 15,
    },
    Menu: {
      itemSelectedBg: colors.olive,
      itemSelectedColor: "#ffffff",
      itemHoverBg: colors.oliveSoft,
      itemHeight: 36,
      itemMarginInline: 0,
      activeBarBorderWidth: 0,
    },
    Modal: {
      titleFontSize: 20,
    },
  },
};
