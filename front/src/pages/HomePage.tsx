import { PlusOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Flex,
  Input,
  Menu,
  Row,
  Select,
  Skeleton,
  Typography,
} from "antd";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { topicsApi, type TopicSort } from "../api/topics";
import { useAuth } from "../auth/auth-context";
import { CommunityNotices } from "../components/CommunityNotices";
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

  const categoryId = Number(params.get("categoria")) || undefined;
  const q = params.get("q") ?? "";
  const sort: TopicSort =
    (["top", "commented"] as const).find(
      (value) => value === params.get("ordem"),
    ) ?? "recent";

  const [search, setSearch] = useState(q);
  const [searchedQ, setSearchedQ] = useState(q);
  if (searchedQ !== q) {
    setSearchedQ(q);
    setSearch(q);
  }

  const feed = usePagedList(`${categoryId}|${q}|${sort}`, (page) =>
    topicsApi.list({ page, pageSize: 10, categoryId, q, sort }),
  );
  const sentinel = useInfiniteScroll(
    feed.loadMore,
    feed.hasMore && !feed.loading && !feed.error,
  );

  const category = categories?.find((item) => item.id === categoryId);
  const selectedKey = category ? String(category.id) : "all";
  const items = categories && [
    { key: "all", label: "Todas" },
    ...categories.map((item) => ({
      key: String(item.id),
      label: item.name,
      title: item.description ?? item.name,
    })),
  ];

  function updateParams(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParams(next);
  }

  function selectCategory(key: string) {
    updateParams({ categoria: key === "all" ? undefined : key });
  }

  return (
    <Row gutter={[24, 16]} align="stretch">
      <Col xs={24} md={0}>
        <Select
          value={items && selectedKey}
          options={items}
          fieldNames={{ value: "key" }}
          loading={!items}
          onChange={selectCategory}
          prefix="Categoria:"
          aria-label="Categoria"
          style={{ width: "100%" }}
        />
      </Col>
      <Col xs={0} md={7} lg={5}>
        <Card
          size="small"
          title="Categorias"
          style={{ position: "sticky", top: 88 }}
          styles={{ body: { padding: 8 } }}
        >
          {items ? (
            <Menu
              mode="inline"
              inlineIndent={12}
              selectedKeys={[selectedKey]}
              onClick={({ key }) => selectCategory(key)}
              items={items}
            />
          ) : (
            <Skeleton active title={false} paragraph={{ rows: 6 }} />
          )}
        </Card>
      </Col>
      <Col xs={24} md={17} lg={13}>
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
              { value: "top", label: "Mais curtidos" },
              { value: "commented", label: "Mais comentados" },
            ]}
            aria-label="Ordenar"
            style={{ width: 170 }}
          />
        </Flex>

        <Input.Search
          placeholder="Buscar por palavra no título ou conteúdo"
          allowClear
          size="large"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onSearch={(value) => updateParams({ q: value.trim() || undefined })}
          style={{ marginBottom: 16 }}
        />

        {q && !feed.loading && (
          <Typography.Paragraph type="secondary">
            {feed.total} {feed.total === 1 ? "resultado" : "resultados"} para "
            {q}"
          </Typography.Paragraph>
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

        <Flex vertical gap={12}>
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
      </Col>
      <Col xs={0} lg={6}>
        <CommunityNotices />
      </Col>
    </Row>
  );
}
