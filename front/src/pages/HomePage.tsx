import {
  Card,
  Col,
  Empty,
  Menu,
  Row,
  Select,
  Skeleton,
  Typography,
} from "antd";
import { useSearchParams } from "react-router";
import { CommunityNotices } from "../components/CommunityNotices";
import { useCategories } from "../hooks/useCategories";

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const categories = useCategories();
  const category = categories?.find(
    (item) => String(item.id) === params.get("categoria"),
  );
  const selectedKey = category ? String(category.id) : "all";
  const items = categories && [
    { key: "all", label: "Todas" },
    ...categories.map((item) => ({
      key: String(item.id),
      label: item.name,
      title: item.description ?? item.name,
    })),
  ];

  function selectCategory(key: string) {
    const next = new URLSearchParams(params);
    if (key === "all") next.delete("categoria");
    else next.set("categoria", key);
    setParams(next);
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
        <Typography.Title level={2} style={{ marginBottom: 4 }}>
          Tópicos · {category?.name ?? "Todas"}
        </Typography.Title>
        {category?.description && (
          <Typography.Paragraph type="secondary">
            {category.description}
          </Typography.Paragraph>
        )}
        <Card style={{ marginTop: 16 }}>
          <Empty description="Os tópicos da comunidade vão aparecer aqui." />
        </Card>
      </Col>
      <Col xs={0} lg={6}>
        <CommunityNotices />
      </Col>
    </Row>
  );
}
