import { Card, Typography } from "antd";
import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, subtitle, footer, children }: AuthCardProps) {
  return (
    <Card style={{ maxWidth: 440, margin: "24px auto" }}>
      <Typography.Title level={3}>{title}</Typography.Title>
      <Typography.Paragraph type="secondary">{subtitle}</Typography.Paragraph>

      {children}

      <Typography.Paragraph
        type="secondary"
        style={{ textAlign: "center", marginTop: 24, marginBottom: 0 }}
      >
        {footer}
      </Typography.Paragraph>
    </Card>
  );
}
