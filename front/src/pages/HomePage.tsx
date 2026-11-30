import { PlusOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Empty,
  Flex,
  Grid,
  Select,
  Skeleton,
  Typography,
} from "antd";
import { useSearchParams } from "react-router";
import { topicsApi, type TopicSort } from "../api/topics";
import { useAuth } from "../auth/auth-context";
import {
  ALL_CATEGORIES,
  CategoryNav,
  CategorySelect,
} from "../components/CategoryNav";
import { CommunityNotices } from "../components/CommunityNotices";
import { ForumLayout } from "../components/ForumLayout";
import { PopularTopics } from "../components/PopularTopics";
import { TopicCard } from "../components/TopicCard";
import { useTopicComposer } from "../composer/topic-composer-context";
import { useCategories } from "../hooks/useCategories";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { usePagedList } from "../hooks/usePagedList";

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const categories = useCategories();
  const { user } = useAuth();
  const { openNew } = useTopicComposer();
  const screens = Grid.useBreakpoint();

  const categoryId = Number(params.get("categoria")) || undefined;
  const q = params.get("q") ?? "";
  const sort: TopicSort =
    (["top", "commented"] as const).find(
      (value) => value === params.get("ordem"),
    ) ?? "recent";

  const feed = usePagedList(`${categoryId}|${q}|${sort}`, (page) =>
    topicsApi.list({ page, pageSize: 10, categoryId, q, sort }),
  );
  const sentinel = useInfiniteScroll(
    feed.loadMore,
    feed.hasMore && !feed.loading && !feed.error,
  );

  const category = categories?.find((item) => item.id === categoryId);
  const selectedKey = category ? String(category.id) : ALL_CATEGORIES;

  function updateParams(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParams(next);
  }

  function selectCategory(key: string) {
    updateParams({ categoria: key === ALL_CATEGORIES ? undefined : key });
  }

  return (
    <ForumLayout
      left={
        <Flex vertical gap={16}>
          <CategoryNav selectedKey={selectedKey} onSelect={selectCategory} />
          <PopularTopics />
        </Flex>
      }
      right={<CommunityNotices />}
    >
      {!screens.md && (
        <Flex style={{ marginBottom: 16 }}>
          <CategorySelect selectedKey={selectedKey} onSelect={selectCategory} />
        </Flex>
      )}
      <Flex
        align="center"
        justify="space-between"
        wrap
        gap={12}
        style={{ marginBottom: 12 }}
      >
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Tópicos · {category?.name ?? "Todas"}
          </Typography.Title>
          {category?.description && (
            <Typography.Text type="secondary">
              {category.description}
            </Typography.Text>
          )}
        </div>
        <Select<TopicSort>
          value={sort}
          onChange={(value) =>
            updateParams({ ordem: value === "recent" ? undefined : value })
          }
          options={[
            { value: "recent", label: "Mais recentes" },
            { value: "top", label: "Mais FO+" },
            { value: "commented", label: "Mais comentados" },
          ]}
          aria-label="Ordenar"
          style={{ width: 170 }}
        />
      </Flex>

      {q && !feed.loading && (
        <Flex align="center" gap={8} style={{ marginBottom: 12 }}>
          <Typography.Text type="secondary">
            {feed.total} {feed.total === 1 ? "resultado" : "resultados"} para
            &ldquo;{q}&rdquo;
          </Typography.Text>
          <Button
            size="small"
            type="link"
            onClick={() => updateParams({ q: undefined })}
          >
            Limpar busca
          </Button>
        </Flex>
      )}

      {feed.error && (
        <Alert
          type="error"
          showIcon
          title={feed.error}
          action={<Button onClick={feed.reload}>Tentar de novo</Button>}
          style={{ marginBottom: 16 }}
        />
      )}

      <Flex vertical gap={16}>
        {feed.items.map((topic) => (
          <TopicCard key={topic.id} topic={topic} />
        ))}
        {feed.loading &&
          Array.from({ length: feed.items.length ? 1 : 3 }, (_, index) => (
            <Card key={index}>
              <Skeleton active avatar={{ size: "small" }} />
            </Card>
          ))}
        {!feed.loading && !feed.error && feed.items.length === 0 && (
          <Card>
            <Empty
              description={
                q || categoryId
                  ? "Nenhum tópico encontrado com esses filtros."
                  : "Ainda não há tópicos. Que tal começar a conversa?"
              }
            >
              {user && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={openNew}
                >
                  Criar tópico
                </Button>
              )}
            </Empty>
          </Card>
        )}
      </Flex>

      <div ref={sentinel} />
      {!feed.loading && !feed.hasMore && feed.items.length > 0 && (
        <Typography.Paragraph
          type="secondary"
          style={{ marginTop: 20, textAlign: "center", fontSize: 13 }}
        >
          Você viu todos os tópicos.
        </Typography.Paragraph>
      )}
    </ForumLayout>
  );
}
