import {
  DeleteOutlined,
  EditOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import {
  Alert,
  App,
  Button,
  Card,
  Empty,
  Flex,
  Skeleton,
  Typography,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import { errorMessage } from "../api/client";
import { commentsApi, type Comment } from "../api/comments";
import { useAuth } from "../auth/auth-context";
import { useRequireAuth } from "../hooks/useRequireAuth";
import { paths } from "../routes/paths";
import { canManage } from "../utils/roles";
import { AuthorLine } from "./AuthorLine";
import { CommentForm } from "./CommentForm";
import { RichText } from "./RichText";
import { VoteButtons } from "./VoteButtons";

interface CommentNode extends Comment {
  replies: CommentNode[];
}

function buildTree(comments: Comment[]): CommentNode[] {
  const nodes = new Map<number, CommentNode>(
    comments.map((comment) => [comment.id, { ...comment, replies: [] }]),
  );
  const roots: CommentNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.replies.push(node);
    else roots.push(node);
  }
  return roots;
}

function branchIds(comments: Comment[], rootId: number): Set<number> {
  const ids = new Set([rootId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const comment of comments) {
      if (
        comment.parentId &&
        ids.has(comment.parentId) &&
        !ids.has(comment.id)
      ) {
        ids.add(comment.id);
        grew = true;
      }
    }
  }
  return ids;
}

export function CommentsSection({ topicId }: { topicId: number }) {
  const [comments, setComments] = useState<Comment[]>();
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<number | null>(null);
  const { user } = useAuth();
  const location = useLocation();
  const loaded = comments !== undefined;

  useEffect(() => {
    let active = true;
    commentsApi.list(topicId).then(
      (list) => active && setComments(list),
      (err: unknown) => active && setError(errorMessage(err)),
    );
    return () => {
      active = false;
    };
  }, [topicId]);

  useEffect(() => {
    if (!loaded || !location.hash) return;
    document
      .getElementById(location.hash.slice(1))
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [loaded, location.hash]);

  const tree = useMemo(() => buildTree(comments ?? []), [comments]);
  const linkedId = /^#comentario-(\d+)$/.exec(location.hash)?.[1];
  const highlight = createdId ?? (linkedId ? Number(linkedId) : null);

  async function add(content: string, parentId?: number) {
    const created = await commentsApi.create(topicId, { content, parentId });
    setComments((current) => [...(current ?? []), created]);
    setCreatedId(created.id);
  }

  function replace(changed: Comment) {
    setComments((current) =>
      current?.map((item) => (item.id === changed.id ? changed : item)),
    );
  }

  function removeBranch(id: number) {
    setComments((current) => {
      const removed = branchIds(current ?? [], id);
      return current?.filter((item) => !removed.has(item.id));
    });
  }

  return (
    <section id="comentarios" style={{ marginTop: 32 }}>
      <Typography.Title level={3} style={{ marginBottom: 12 }}>
        Comentários{" "}
        {comments && (
          <Typography.Text type="secondary" style={{ fontSize: "inherit" }}>
            ({comments.length})
          </Typography.Text>
        )}
      </Typography.Title>

      <Card size="small" style={{ marginBottom: 16 }}>
        {user ? (
          <>
            <Typography.Text
              strong
              style={{ display: "block", marginBottom: 8 }}
            >
              Escrever comentário
            </Typography.Text>
            <CommentForm onSubmit={(content) => add(content)} />
          </>
        ) : (
          <Typography.Text type="secondary">
            <Link to={paths.login} state={{ from: location }}>
              Entre
            </Link>{" "}
            ou{" "}
            <Link to={paths.register} state={{ from: location }}>
              cadastre-se
            </Link>{" "}
            para participar da discussão.
          </Typography.Text>
        )}
      </Card>

      {error && <Alert type="error" showIcon title={error} />}
      {!comments && !error && (
        <Card size="small">
          <Skeleton active avatar={{ size: "small" }} />
        </Card>
      )}
      {comments?.length === 0 && (
        <Empty description="Nenhum comentário ainda. Seja o primeiro!" />
      )}

      <Flex vertical gap={8}>
        {tree.map((node) => (
          <CommentItem
            key={node.id}
            node={node}
            depth={0}
            highlight={highlight}
            onReply={add}
            onChanged={replace}
            onRemoved={removeBranch}
          />
        ))}
      </Flex>
    </section>
  );
}

interface CommentItemProps {
  node: CommentNode;
  depth: number;
  highlight: number | null;
  onReply: (content: string, parentId: number) => Promise<void>;
  onChanged: (comment: Comment) => void;
  onRemoved: (id: number) => void;
}

function CommentItem({
  node,
  depth,
  highlight,
  onReply,
  onChanged,
  onRemoved,
}: CommentItemProps) {
  const [mode, setMode] = useState<"view" | "reply" | "edit">("view");
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const { message, modal } = App.useApp();

  function confirmRemove() {
    modal.confirm({
      title: "Remover comentário?",
      content:
        node.replies.length > 0
          ? "As respostas a este comentário também serão removidas."
          : "Esta ação não pode ser desfeita.",
      okText: "Remover",
      okButtonProps: { danger: true },
      cancelText: "Cancelar",
      onOk: async () => {
        try {
          await commentsApi.remove(node.id);
          onRemoved(node.id);
          message.success("Comentário removido.");
        } catch (error) {
          message.error(errorMessage(error));
        }
      },
    });
  }

  const replies = node.replies.map((reply) => (
    <CommentItem
      key={reply.id}
      node={reply}
      depth={depth + 1}
      highlight={highlight}
      onReply={onReply}
      onChanged={onChanged}
      onRemoved={onRemoved}
    />
  ));

  return (
    <div>
      <Card
        size="small"
        id={`comentario-${node.id}`}
        className={highlight === node.id ? "comment-highlight" : undefined}
      >
        <AuthorLine
          author={node.author}
          createdAt={node.createdAt}
          updatedAt={node.updatedAt}
        />

        <div style={{ margin: "6px 0 8px" }}>
          {mode === "edit" ? (
            <CommentForm
              initialValue={node.content}
              submitLabel="Salvar"
              autoFocus
              onCancel={() => setMode("view")}
              onSubmit={async (content) => {
                onChanged(await commentsApi.update(node.id, content));
                setMode("view");
              }}
            />
          ) : (
            <RichText text={node.content} compact />
          )}
        </div>

        <Flex align="center" wrap gap={4}>
          <VoteButtons
            likes={node.likes}
            dislikes={node.dislikes}
            myVote={node.myVote}
            onVote={(type) => commentsApi.vote(node.id, type)}
          />
          <Button
            size="small"
            type="text"
            icon={<MessageOutlined />}
            onClick={() =>
              requireAuth("responder") &&
              setMode(mode === "reply" ? "view" : "reply")
            }
          >
            Responder
          </Button>
          {user?.id === node.author.id && mode !== "edit" && (
            <Button
              size="small"
              type="text"
              icon={<EditOutlined />}
              onClick={() => setMode("edit")}
            >
              Editar
            </Button>
          )}
          {canManage(user, node.author.id) && (
            <Button
              size="small"
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={confirmRemove}
            >
              Remover
            </Button>
          )}
        </Flex>

        {mode === "reply" && (
          <div style={{ marginTop: 10 }}>
            <CommentForm
              placeholder={`Responder a @${node.author.username}`}
              submitLabel="Responder"
              autoFocus
              onCancel={() => setMode("view")}
              onSubmit={async (content) => {
                await onReply(content, node.id);
                setMode("view");
              }}
            />
          </div>
        )}
      </Card>

      {replies.length > 0 &&
        (depth < 4 ? (
          <div className="comment-replies">{replies}</div>
        ) : (
          <Flex vertical gap={8} style={{ marginTop: 8 }}>
            {replies}
          </Flex>
        ))}
    </div>
  );
}
