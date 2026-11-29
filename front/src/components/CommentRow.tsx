import { DeleteOutlined } from "@ant-design/icons";
import { App, Button, Card, Flex, Tooltip, Typography } from "antd";
import { Link } from "react-router";
import { errorMessage } from "../api/client";
import { commentsApi, type CommentWithTopic } from "../api/comments";
import { useAuth } from "../auth/auth-context";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { canManage } from "../utils/roles";
import { formatDateTime, timeAgo } from "../utils/time";
import { RichText } from "./RichText";

export function CommentRow({
  comment,
  onRemoved,
  showAuthor = false,
}: {
  comment: CommentWithTopic;
  onRemoved: () => void;
  showAuthor?: boolean;
}) {
  const { user } = useAuth();
  const { message, modal } = App.useApp();

  function confirmRemove() {
    modal.confirm({
      title: "Remover comentário?",
      content: "As respostas a este comentário também serão removidas.",
      okText: "Remover",
      okButtonProps: { danger: true },
      cancelText: "Cancelar",
      onOk: async () => {
        try {
          await commentsApi.remove(comment.id);
          message.success("Comentário removido.");
          onRemoved();
        } catch (error) {
          message.error(errorMessage(error));
        }
      },
    });
  }

  return (
    <Card size="small">
      <Flex align="center" wrap gap="4px 8px" style={{ fontSize: 13 }}>
        {showAuthor && (
          <Link
            to={paths.profile(comment.author.username)}
            style={{ color: colors.text, fontWeight: 600 }}
          >
            @{comment.author.username}
          </Link>
        )}
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          {showAuthor ? "em" : "Em"}
        </Typography.Text>
        <Link
          to={`${paths.topic(comment.topic.id)}#comentario-${comment.id}`}
          style={{ color: colors.text, fontWeight: 600 }}
        >
          {comment.topic.title}
        </Link>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          ·
        </Typography.Text>
        <Tooltip title={formatDateTime(comment.createdAt)}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            <time dateTime={comment.createdAt}>
              {timeAgo(comment.createdAt)}
            </time>
          </Typography.Text>
        </Tooltip>
        {canManage(user, comment.author.id) && (
          <Tooltip title="Remover">
            <Button
              size="small"
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label="Remover comentário"
              style={{ marginLeft: "auto" }}
              onClick={confirmRemove}
            />
          </Tooltip>
        )}
      </Flex>
      <div style={{ margin: "6px 0 8px" }}>
        <RichText text={comment.content} compact />
      </div>
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        {comment.likes} {comment.likes === 1 ? "curtida" : "curtidas"} ·{" "}
        {comment.dislikes}{" "}
        {comment.dislikes === 1 ? "não curtida" : "não curtidas"}
      </Typography.Text>
    </Card>
  );
}
