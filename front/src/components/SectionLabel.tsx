import { Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { colors } from "../theme";

interface SectionLabelProps {
  children: ReactNode;
  icon?: ReactNode;
}

export function SectionLabel({ children, icon }: SectionLabelProps) {
  return (
    <Flex align="center" gap={8}>
      <Flex
        style={{
          width: 4,
          height: 14,
          flexShrink: 0,
          background: colors.olive,
        }}
      />
      <Typography.Text
        strong
        className="display"
        style={{
          fontSize: 14,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        {icon} {children}
      </Typography.Text>
    </Flex>
  );
}
