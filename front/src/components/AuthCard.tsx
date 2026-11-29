import { Card, Flex, Typography } from "antd";
import type { ReactNode } from "react";
import logo from "../assets/logo.png";
import { colors } from "../theme";

interface AuthCardProps {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, subtitle, footer, children }: AuthCardProps) {
  return (
    <Flex vertical align="center" style={{ paddingTop: 24 }}>
      <img
        src={logo}
        alt="CasernaHub"
        height={52}
        style={{ marginBottom: 20 }}
      />
      <Card
        style={{
          width: "100%",
          maxWidth: 460,
          borderTop: `4px solid ${colors.olive}`,
        }}
      >
        <Typography.Title level={2} style={{ marginBottom: 4 }}>
          {title}
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 20 }}>
          {subtitle}
        </Typography.Paragraph>

        {children}
      </Card>
      <Typography.Paragraph type="secondary" style={{ marginTop: 16 }}>
        {footer}
      </Typography.Paragraph>
    </Flex>
  );
}
