import { SafetyCertificateFilled, StarFilled } from "@ant-design/icons";
import { Tag, Tooltip } from "antd";
import type { UserType } from "../api/auth";
import { colors } from "../theme";
import { ROLE_LABELS } from "../utils/roles";

export function RoleBadge({ type }: { type: UserType }) {
  if (type === "member") return null;
  const isAdmin = type === "admin";
  return (
    <Tooltip title={ROLE_LABELS[type]}>
      <Tag
        variant="solid"
        color={isAdmin ? colors.brass : colors.olive}
        icon={isAdmin ? <StarFilled /> : <SafetyCertificateFilled />}
        className="display"
        style={{
          marginInlineEnd: 0,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
      >
        {isAdmin ? "Admin" : "Mod"}
      </Tag>
    </Tooltip>
  );
}
