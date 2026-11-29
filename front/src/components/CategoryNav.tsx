import { DownOutlined, UpOutlined } from "@ant-design/icons";
import { Button, Card, Menu, Select, Skeleton } from "antd";
import { useState } from "react";
import { useCategories } from "../hooks/useCategories";
import { paths } from "../routes/paths";
import { SectionLabel } from "./SectionLabel";

export const ALL_CATEGORIES = "all";

const COLLAPSED_COUNT = 6;

export function categoryPath(key: string): string {
  return key === ALL_CATEGORIES ? paths.home : `${paths.home}?categoria=${key}`;
}

interface CategoryNavProps {
  selectedKey?: string;
  onSelect: (key: string) => void;
}

function useCategoryItems() {
  const categories = useCategories();
  return (
    categories && [
      { key: ALL_CATEGORIES, label: "Todas" },
      ...categories.map((item) => ({
        key: String(item.id),
        label: item.name,
        title: item.description ?? item.name,
      })),
    ]
  );
}

export function CategoryNav({ selectedKey, onSelect }: CategoryNavProps) {
  const items = useCategoryItems();
  const [expanded, setExpanded] = useState(false);

  const [all, ...categories] = items ?? [];
  const hasMore = categories.length > COLLAPSED_COUNT;
  let shown = expanded ? categories : categories.slice(0, COLLAPSED_COUNT);
  if (!expanded && selectedKey && selectedKey !== ALL_CATEGORIES) {
    const selected = categories.find((item) => item.key === selectedKey);
    if (selected && !shown.includes(selected)) {
      shown = [...shown, selected];
    }
  }

  return (
    <Card
      size="small"
      title={<SectionLabel>Categorias</SectionLabel>}
      styles={{ body: { padding: 8 } }}
    >
      {items ? (
        <>
          <Menu
            mode="inline"
            inlineIndent={12}
            selectedKeys={selectedKey ? [selectedKey] : []}
            onClick={({ key }) => onSelect(key)}
            items={[all, ...shown]}
          />
          {hasMore && (
            <Button
              type="text"
              block
              size="small"
              icon={expanded ? <UpOutlined /> : <DownOutlined />}
              onClick={() => setExpanded((value) => !value)}
              style={{ marginTop: 4 }}
            >
              {expanded
                ? "Ver menos"
                : `Ver mais (${categories.length - COLLAPSED_COUNT})`}
            </Button>
          )}
        </>
      ) : (
        <Skeleton active title={false} paragraph={{ rows: 6 }} />
      )}
    </Card>
  );
}

export function CategorySelect({ selectedKey, onSelect }: CategoryNavProps) {
  const items = useCategoryItems();
  return (
    <Select
      value={items && selectedKey}
      options={items}
      fieldNames={{ value: "key" }}
      loading={!items}
      onChange={onSelect}
      prefix="Categoria:"
      aria-label="Categoria"
      style={{ width: "100%" }}
    />
  );
}
