import { NotificationOutlined } from "@ant-design/icons";
import { Card, Flex, Skeleton, Typography } from "antd";
import { useEffect, useState } from "react";
import { announcementsApi, type Announcement } from "../api/announcements";
import { colors } from "../theme";
import { SectionLabel } from "./SectionLabel";

export function CommunityNotices() {
  const [items, setItems] = useState<Announcement[]>();

  useEffect(() => {
    let active = true;
    announcementsApi.list().then(
      (list) => active && setItems(list),
      () => active && setItems([]),
    );
    return () => {
      active = false;
    };
  }, []);

  const announcements = items?.filter((item) => item.type === "announcement");
  const rules = items?.filter((item) => item.type === "rule");

  return (
    <Flex vertical gap={16}>
      {!items && (
        <Card>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      )}

      {announcements?.map((item) => (
        <Card
          key={item.id}
          style={{
            background: colors.oliveDark,
            borderColor: colors.oliveDark,
          }}
        >
          <Typography.Text
            strong
            className="display"
            style={{
              display: "block",
              marginBottom: 6,
              fontSize: 20,
              color: "#ffffff",
            }}
          >
            <NotificationOutlined /> {item.title}
          </Typography.Text>
          <Typography.Text
            style={{ fontSize: 15, color: "rgba(255, 255, 255, 0.85)" }}
          >
            {item.content}
          </Typography.Text>
        </Card>
      ))}

      {!!rules?.length && (
        <Card title={<SectionLabel>Regras da comunidade</SectionLabel>}>
          <Flex vertical gap={18}>
            {rules.map((rule, index) => (
              <Flex key={rule.id} gap={12}>
                <Typography.Text
                  strong
                  className="display"
                  style={{
                    width: 26,
                    flexShrink: 0,
                    fontSize: 18,
                    color: colors.olive,
                  }}
                >
                  {String(index + 1).padStart(2, "0")}
                </Typography.Text>
                <Flex vertical>
                  <Typography.Text strong style={{ fontSize: 16 }}>
                    {rule.title}
                  </Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 14 }}>
                    {rule.content}
                  </Typography.Text>
                </Flex>
              </Flex>
            ))}
          </Flex>
        </Card>
      )}
    </Flex>
  );
}
