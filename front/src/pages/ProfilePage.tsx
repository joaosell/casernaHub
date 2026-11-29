import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  StopOutlined,
} from "@ant-design/icons";
import {
  Alert,
  App,
  Button,
  Card,
  Empty,
  Flex,
  Result,
  Skeleton,
  Statistic,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ApiError, errorMessage } from "../api/client";
import { topicsApi, type TopicSummary } from "../api/topics";
import { usersApi, type Profile } from "../api/users";
import { useAuth } from "../auth/auth-context";
import { CommentRow } from "../components/CommentRow";
import { EditProfileModal } from "../components/EditProfileModal";
import { RoleBadge } from "../components/RoleBadge";
import { TopicCard } from "../components/TopicCard";
import { UserAvatar } from "../components/UserAvatar";
import { useTopicComposer } from "../composer/topic-composer-context";
import { usePagedList } from "../hooks/usePagedList";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { canManage, ROLE_LABELS } from "../utils/roles";
import { NotFoundPage } from "./NotFoundPage";

interface ProfileResult {
  username: string;
  profile?: Profile;
  error?: unknown;
}

export function ProfilePage() {
  const { username = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const [result, setResult] = useState<ProfileResult>();
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let active = true;
    usersApi.profile(username).then(
      (profile) => active && setResult({ username, profile }),
      (error: unknown) => active && setResult({ username, error }),
    );
    return () => {
      active = false;
    };
  }, [username, version]);

  const loaded = result?.username === username ? result : undefined;
  const profile = loaded?.profile;
  const isOwn = !!user && user.username === profile?.username;
  const listKey = `${username}|${user?.id ?? 0}`;
  const refreshProfile = () => setVersion((current) => current + 1);

  const tabs = [
    {
      key: "topicos",
      label: "Tópicos",
      children: (
        <UserTopics
          key={listKey}
          username={username}
          onChanged={refreshProfile}
        />
      ),
    },
    {
      key: "comentarios",
      label: "Comentários",
      children: (
        <UserComments
          key={listKey}
          username={username}
          onChanged={refreshProfile}
        />
      ),
    },
    ...(isOwn
      ? [{ key: "favoritos", label: "Favoritos", children: <Favorites /> }]
      : []),
  ];
  const activeTab =
    tabs.find((tab) => tab.key === params.get("aba"))?.key ?? "topicos";

  if (loaded?.error instanceof ApiError && loaded.error.status === 404) {
    return <NotFoundPage />;
  }
  if (loaded?.error) {
    return (
      <Result
        status="error"
        title="Não foi possível abrir o perfil"
        subTitle={errorMessage(loaded.error)}
      />
    );
  }

  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <Link
        to={paths.home}
        style={{ display: "inline-block", marginBottom: 12, fontWeight: 600 }}
      >
        <ArrowLeftOutlined /> Voltar para o fórum
      </Link>
      <Card style={{ borderTop: `4px solid ${colors.olive}` }}>
        {profile ? (
          <Flex gap={24} wrap>
            <UserAvatar name={profile.name} size={88} />
            <Flex vertical gap={16} style={{ flex: "1 1 320px", minWidth: 0 }}>
              <div>
                <Flex align="center" gap={8} wrap>
                  <Typography.Title level={2} style={{ margin: 0 }}>
                    {profile.name}
                  </Typography.Title>
                  <RoleBadge type={profile.type} />
                  {profile.suspended && (
                    <Tooltip title="Conta suspensa pela moderação">
                      <Tag color="error" icon={<StopOutlined />}>
                        Suspenso
                      </Tag>
                    </Tooltip>
                  )}
                  {isOwn && (
                    <Button
                      icon={<EditOutlined />}
                      style={{ marginLeft: "auto" }}
                      onClick={() => setEditing(true)}
                    >
                      Editar perfil
                    </Button>
                  )}
                </Flex>
                <Typography.Text type="secondary">
                  @{profile.username} · {ROLE_LABELS[profile.type]} ·{" "}
                  <CalendarOutlined /> Membro desde{" "}
                  {new Date(profile.createdAt).toLocaleDateString("pt-BR", {
                    dateStyle: "long",
                  })}
                </Typography.Text>
              </div>
              <div>
                <Typography.Text
                  type="secondary"
                  strong
                  style={{
                    fontSize: 12,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  Biografia
                </Typography.Text>
                <Typography.Paragraph
                  type={profile.bio ? undefined : "secondary"}
                  style={{ margin: 0, whiteSpace: "pre-line" }}
                >
                  {profile.bio ?? "Nenhuma biografia ainda."}
                </Typography.Paragraph>
              </div>
              <Flex gap={32}>
                <Statistic title="Tópicos" value={profile.topicsCount} />
                <Statistic title="Comentários" value={profile.commentsCount} />
              </Flex>
            </Flex>
          </Flex>
        ) : (
          <Skeleton active avatar={{ size: 88 }} paragraph={{ rows: 4 }} />
        )}
      </Card>
      {profile && !authLoading && (
        <Tabs
          activeKey={activeTab}
          onChange={(key) =>
            setParams(key === "topicos" ? {} : { aba: key }, { replace: true })
          }
          destroyOnHidden
          items={tabs}
          style={{ marginTop: 20 }}
        />
      )}
      {isOwn && (
        <EditProfileModal
          open={editing}
          onClose={() => setEditing(false)}
          onSaved={(updated) =>
            setResult(
              (current) =>
                current?.profile && {
                  ...current,
                  profile: {
                    ...current.profile,
                    name: updated.name,
                    bio: updated.bio,
                  },
                },
            )
          }
        />
      )}
    </div>
  );
}

interface ListState {
  items: unknown[];
  loading: boolean;
  hasMore: boolean;
  error: string | null;
  loadMore: () => void;
  reload: () => void;
}

function ListFooter({ list, empty }: { list: ListState; empty: string }) {
  if (list.error) {
    return (
      <Alert
        type="error"
        showIcon
        title={list.error}
        action={<Button onClick={list.reload}>Tentar de novo</Button>}
      />
    );
  }
  if (list.loading) {
    return (
      <Card>
        <Skeleton active avatar={{ size: "small" }} />
      </Card>
    );
  }
  if (list.items.length === 0) {
    return (
      <Card>
        <Empty description={empty} />
      </Card>
    );
  }
  if (list.hasMore) {
    return (
      <Button block onClick={list.loadMore}>
        Carregar mais
      </Button>
    );
  }
  return null;
}

function UserTopics({
  username,
  onChanged,
}: {
  username: string;
  onChanged: () => void;
}) {
  const list = usePagedList(username, (page) =>
    usersApi.topics(username, { page, pageSize: 10 }),
  );
  const { user } = useAuth();
  const { openEdit } = useTopicComposer();
  const { message, modal } = App.useApp();

  async function edit(id: number) {
    try {
      const topic = await topicsApi.get(id);
      openEdit(topic, (saved) =>
        list.updateItem(
          (item) => item.id === saved.id,
          (item) => ({ ...item, ...saved }),
        ),
      );
    } catch (error) {
      message.error(errorMessage(error));
    }
  }

  function confirmRemove(topic: TopicSummary) {
    modal.confirm({
      title: "Remover tópico?",
      content: `"${topic.title}" e todos os comentários serão removidos.`,
      okText: "Remover",
      okButtonProps: { danger: true },
      cancelText: "Cancelar",
      onOk: async () => {
        try {
          await topicsApi.remove(topic.id);
          list.updateItem(
            (item) => item.id === topic.id,
            () => null,
          );
          onChanged();
          message.success("Tópico removido.");
        } catch (error) {
          message.error(errorMessage(error));
        }
      },
    });
  }

  return (
    <Flex vertical gap={12}>
      {list.items.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          actions={
            canManage(user, topic.author.id) && (
              <>
                <Tooltip title="Editar">
                  <Button
                    size="small"
                    type="text"
                    icon={<EditOutlined />}
                    aria-label="Editar tópico"
                    onClick={() => void edit(topic.id)}
                  />
                </Tooltip>
                <Tooltip title="Remover">
                  <Button
                    size="small"
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label="Remover tópico"
                    onClick={() => confirmRemove(topic)}
                  />
                </Tooltip>
              </>
            )
          }
        />
      ))}
      <ListFooter list={list} empty="Nenhum tópico publicado ainda." />
    </Flex>
  );
}

function UserComments({
  username,
  onChanged,
}: {
  username: string;
  onChanged: () => void;
}) {
  const list = usePagedList(username, (page) =>
    usersApi.comments(username, { page, pageSize: 10 }),
  );

  return (
    <Flex vertical gap={8}>
      {list.items.map((comment) => (
        <CommentRow
          key={comment.id}
          comment={comment}
          onRemoved={() => {
            list.reload();
            onChanged();
          }}
        />
      ))}
      <ListFooter list={list} empty="Nenhum comentário ainda." />
    </Flex>
  );
}

function Favorites() {
  const list = usePagedList("favoritos", (page) =>
    usersApi.favorites({ page, pageSize: 10 }),
  );

  return (
    <Flex vertical gap={12}>
      {list.items.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          onFavoriteChange={(favorited) =>
            favorited ||
            list.updateItem(
              (item) => item.id === topic.id,
              () => null,
            )
          }
        />
      ))}
      <ListFooter list={list} empty="Você ainda não salvou nenhum tópico." />
    </Flex>
  );
}
