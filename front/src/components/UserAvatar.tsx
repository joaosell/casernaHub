import { Avatar } from "antd";
import { colors } from "../theme";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function UserAvatar({
  name,
  src,
  size = 28,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  return (
    <Avatar
      size={size}
      src={src ?? undefined}
      style={{
        flexShrink: 0,
        backgroundColor: colors.olive,
        color: "#fff",
        fontWeight: 700,
        fontSize: Math.round(size * 0.4),
      }}
    >
      {initials(name)}
    </Avatar>
  );
}
