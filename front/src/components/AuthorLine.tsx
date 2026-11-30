import { Flex, Tooltip, Typography } from "antd";
import { Link } from "react-router";
import type { Author } from "../api/types";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { formatDateTime, timeAgo, wasEdited } from "../utils/time";
import { RoleBadge } from "./RoleBadge";
import { UserAvatar } from "./UserAvatar";

export function AuthorLine({
  author,
  createdAt,
  updatedAt,
  size = "default",
}: {
  author: Author;
  createdAt: string;
  updatedAt?: string;
  size?: "default" | "large";
}) {
  const large = size === "large";
  return (
    <Flex align="center" wrap gap="4px 8px" style={{ fontSize: large ? 14 : 13 }}>
      <UserAvatar
        name={author.name}
        src={author.avatarUrl}
        size={large ? 38 : 24}
      />
      <Link
        to={paths.profile(author.username)}
        style={{
          color: colors.text,
          fontWeight: 600,
          fontSize: large ? 16 : undefined,
        }}
      >
        @{author.username}
      </Link>
      <RoleBadge type={author.type} />
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        ·
      </Typography.Text>
      <Tooltip title={formatDateTime(createdAt)}>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          <time dateTime={createdAt}>{timeAgo(createdAt)}</time>
        </Typography.Text>
      </Tooltip>
      {updatedAt && wasEdited(createdAt, updatedAt) && (
        <Tooltip title={`Editado em ${formatDateTime(updatedAt)}`}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            (editado)
          </Typography.Text>
        </Tooltip>
      )}
    </Flex>
  );
}
