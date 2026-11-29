import {
  ArrowLeftOutlined,
  CalendarOutlined,
  EditOutlined,
  StopOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Flex,
  Result,
  Skeleton,
  Statistic,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ApiError, errorMessage } from "../api/client";
import { usersApi, type Profile } from "../api/users";
import { useAuth } from "../auth/auth-context";
import { EditProfileModal } from "../components/EditProfileModal";
import { RoleBadge } from "../components/RoleBadge";
import { UserAvatar } from "../components/UserAvatar";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { ROLE_LABELS } from "../utils/roles";
import { NotFoundPage } from "./NotFoundPage";

interface ProfileResult {
  username: string;
  profile?: Profile;
  error?: unknown;
}

export function ProfilePage() {
  const { username = "" } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState<ProfileResult>();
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
  }, [username]);

  const loaded = result?.username === username ? result : undefined;
  const profile = loaded?.profile;
  const isOwn = !!user && user.username === profile?.username;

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
