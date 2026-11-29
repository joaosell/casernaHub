import { FireOutlined } from "@ant-design/icons";
import { Card, Flex, Skeleton, Typography } from "antd";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { topicsApi, type TopicSummary } from "../api/topics";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { SectionLabel } from "./SectionLabel";

const LIMIT = 5;
let cache: Promise<TopicSummary[]> | null = null;

function loadPopular(): Promise<TopicSummary[]> {
  cache ??= topicsApi
    .list({ page: 1, pageSize: LIMIT, sort: "top" })
    .then((page) => page.items)
    .catch((error: unknown) => {
      cache = null;
      throw error;
    });
  return cache;
}

export function invalidatePopularTopics() {
  cache = null;
}

export function PopularTopics() {
  const [items, setItems] = useState<TopicSummary[]>();

  useEffect(() => {
    let active = true;
    loadPopular().then(
      (list) => active && setItems(list),
      () => active && setItems([]),
    );
    return () => {
      active = false;
    };
  }, []);

  if (items && items.length === 0) {
    return null;
  }

  return (
    <Card
      size="small"
      title={<SectionLabel icon={<FireOutlined />}>Em alta</SectionLabel>}
    >
      {items ? (
        <Flex vertical gap={14}>
          {items.map((topic, index) => (
            <Flex key={topic.id} gap={10}>
              <Typography.Text
                strong
                className="display"
                style={{ width: 16, flexShrink: 0, color: colors.olive }}
              >
                {index + 1}
              </Typography.Text>
              <Flex vertical style={{ minWidth: 0 }}>
                <Link
                  to={paths.topic(topic.id)}
                  style={{
                    fontWeight: 600,
                    lineHeight: 1.3,
                    display: "block",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {topic.title}
                </Link>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {topic.likes} FO+ · {topic.commentsCount}{" "}
                  {topic.commentsCount === 1 ? "comentário" : "comentários"}
                </Typography.Text>
              </Flex>
            </Flex>
          ))}
        </Flex>
      ) : (
        <Skeleton active title={false} paragraph={{ rows: 5 }} />
      )}
    </Card>
  );
}
