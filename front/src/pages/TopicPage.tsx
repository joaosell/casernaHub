import {
  ArrowLeftOutlined,
  DeleteOutlined,
  EditOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";
import { App, Button, Card, Flex, Result, Skeleton, Typography } from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, errorMessage } from "../api/client";
import { topicsApi, type TopicDetail } from "../api/topics";
import { useAuth } from "../auth/auth-context";
import { AuthorLine } from "../components/AuthorLine";
import { CategoryTags } from "../components/CategoryTags";
import { CommentsSection } from "../components/CommentsSection";
import { CommunityNotices } from "../components/CommunityNotices";
import { ForumLayout } from "../components/ForumLayout";
import { PopularTopics } from "../components/PopularTopics";
import { FavoriteButton } from "../components/FavoriteButton";
import { RichText } from "../components/RichText";
import { VoteButtons } from "../components/VoteButtons";
import { useTopicComposer } from "../composer/topic-composer-context";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { canManage } from "../utils/roles";
import { NotFoundPage } from "./NotFoundPage";

interface TopicResult {
  key: string;
  topic?: TopicDetail;
  error?: unknown;
}

export function TopicPage() {
  const { id = "" } = useParams();
  const topicId = Number(id);
  const valid = Number.isInteger(topicId) && topicId > 0;
  const { user, isLoading: authLoading } = useAuth();
  const { openEdit } = useTopicComposer();
  const [result, setResult] = useState<TopicResult>();
  const { message, modal } = App.useApp();
  const navigate = useNavigate();
  const key = `${topicId}|${user?.id ?? 0}`;

  useEffect(() => {
    if (authLoading || !valid) return;
    let active = true;
    topicsApi.get(topicId).then(
      (topic) => {
        if (!active) return;
        setResult({ key, topic });
        document.title = `${topic.title} · CasernaHub`;
      },
      (error: unknown) => active && setResult({ key, error }),
    );
    return () => {
      active = false;
      document.title = "CasernaHub";
    };
  }, [key, topicId, valid, authLoading]);

  const loaded = result?.key === key ? result : undefined;
  if (
    !valid ||
    (loaded?.error instanceof ApiError &&
      (loaded.error.status === 400 || loaded.error.status === 404))
  ) {
    return <NotFoundPage />;
  }
  if (loaded?.error) {
    return (
      <Result
        status="error"
        title="Não foi possível abrir o tópico"
        subTitle={errorMessage(loaded.error)}
      />
    );
  }
  const topic = loaded?.topic;

  async function share(title: string) {
    const url = window.location.origin + paths.topic(topicId);
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      message.success("Link copiado!");
    } catch {
      message.error("Não foi possível copiar o link.");
    }
  }

  function confirmRemove() {
    modal.confirm({
      title: "Remover tópico?",
      content:
        "O tópico e todos os comentários serão removidos. Esta ação não pode ser desfeita.",
      okText: "Remover",
      okButtonProps: { danger: true },
      cancelText: "Cancelar",
      onOk: async () => {
        try {
          await topicsApi.remove(topicId);
          message.success("Tópico removido.");
          navigate(paths.home, { replace: true });
        } catch (error) {
          message.error(errorMessage(error));
        }
      },
    });
  }

  return (
    <ForumLayout left={<PopularTopics />} right={<CommunityNotices />}>
      <Link
        to={paths.home}
        style={{ display: "inline-block", marginBottom: 12, fontWeight: 600 }}
      >
        <ArrowLeftOutlined /> Voltar para o fórum
      </Link>
      <Card
        style={{ borderTop: `4px solid ${colors.olive}` }}
        styles={{ body: { padding: "24px 28px" } }}
      >
        {topic ? (
          <>
            <AuthorLine
              author={topic.author}
              createdAt={topic.createdAt}
              updatedAt={topic.updatedAt}
            />
            <Typography.Title
              level={1}
              style={{
                margin: "10px 0",
                fontSize: 34,
                lineHeight: 1.1,
                overflowWrap: "anywhere",
              }}
            >
              {topic.title}
            </Typography.Title>
            <div style={{ marginBottom: 20 }}>
              <CategoryTags categories={topic.categories} />
            </div>
            <RichText text={topic.content} />
            <Flex
              align="center"
              wrap
              gap={8}
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: `1px solid ${colors.border}`,
              }}
            >
              <VoteButtons
                likes={topic.likes}
                dislikes={topic.dislikes}
                myVote={topic.myVote}
                onVote={(type) => topicsApi.vote(topic.id, type)}
              />
              <FavoriteButton
                key={key}
                topicId={topic.id}
                favorited={topic.favorited}
                withLabel
              />
              <Button
                size="small"
                type="text"
                icon={<ShareAltOutlined />}
                onClick={() => void share(topic.title)}
              >
                Compartilhar
              </Button>
              {canManage(user, topic.author.id) && (
                <Flex gap={4} style={{ marginLeft: "auto" }}>
                  <Button
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() =>
                      openEdit(topic, (saved) =>
                        setResult({ key, topic: saved }),
                      )
                    }
                  >
                    Editar
                  </Button>
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={confirmRemove}
                  >
                    Remover
                  </Button>
                </Flex>
              )}
            </Flex>
          </>
        ) : (
          <Skeleton active avatar={{ size: "small" }} paragraph={{ rows: 6 }} />
        )}
      </Card>
      {topic && <CommentsSection key={key} topicId={topic.id} />}
    </ForumLayout>
  );
}
