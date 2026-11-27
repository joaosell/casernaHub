import type { ThemeConfig } from 'antd'

const OLIVE = '#4b5320'
const OLIVE_DARK = '#1f2616'
const SAND_LIGHT = '#f4f5ef'

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: OLIVE,
    colorLink: OLIVE,
    colorBgLayout: SAND_LIGHT,
    borderRadius: 6,
  },
  components: {
    Layout: {
      headerBg: OLIVE_DARK,
      headerPadding: '0 24px',
      footerBg: SAND_LIGHT,
    },
  },
}
