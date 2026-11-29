import { Flex, Layout } from "antd";
import type { CSSProperties, ReactNode } from "react";

interface ForumLayoutProps {
  left?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
}

const SIDER_WIDTH = 340;

const siderStyle: CSSProperties = {
  background: "transparent",
  position: "sticky",
  top: 88,
  alignSelf: "flex-start",
};

export function ForumLayout({ left, right, children }: ForumLayoutProps) {
  return (
    <Layout hasSider style={{ gap: 24, background: "transparent" }}>
      <Layout.Sider
        width={SIDER_WIDTH}
        breakpoint="md"
        collapsedWidth={0}
        trigger={null}
        style={siderStyle}
      >
        {left}
      </Layout.Sider>
      <Layout.Content style={{ minWidth: 0 }}>
        <Flex vertical style={{ maxWidth: 860, margin: "0 auto" }}>
          {children}
        </Flex>
      </Layout.Content>
      <Layout.Sider
        width={SIDER_WIDTH}
        breakpoint="xl"
        collapsedWidth={0}
        trigger={null}
        style={siderStyle}
      >
        {right}
      </Layout.Sider>
    </Layout>
  );
}
