import { NotificationOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Skeleton, Typography } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { announcementsApi, type Announcement } from "../api/announcements";
import { useAuth } from "../auth/auth-context";
import { paths } from "../routes/paths";
import { colors } from "../theme";

export function CommunityNotices() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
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
      {!isLoading && !user && (
        <Card
          size="small"
          title="Aliste-se"
          style={{ borderTop: `3px solid ${colors.olive}` }}
        >
          <Typography.Paragraph>
            Crie sua conta para publicar histórias, comentar e salvar tópicos.
          </Typography.Paragraph>
          <Button type="primary" block onClick={() => navigate(paths.register)}>
            Criar conta
          </Button>
        </Card>
      )}

      {!items && (
        <Card size="small">
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      )}

      {announcements?.map((item) => (
        <Card
          key={item.id}
          size="small"
          style={{
            background: colors.oliveDark,
            borderColor: colors.oliveDark,
          }}
        >
          <Typography.Text
            strong
            className="display"
            style={{ display: "block", fontSize: 16, color: "#ffffff" }}
          >
            <NotificationOutlined /> {item.title}
          </Typography.Text>
          <Typography.Text
            style={{ fontSize: 13, color: "rgba(255, 255, 255, 0.85)" }}
          >
            {item.content}
          </Typography.Text>
        </Card>
      ))}

      {!!rules?.length && (
        <Card size="small" title="Regras da comunidade">
          <Flex vertical gap={12}>
            {rules.map((rule, index) => (
              <Flex key={rule.id} gap={10}>
                <Typography.Text
                  strong
                  className="display"
                  style={{ width: 20, flexShrink: 0, color: colors.olive }}
                >
                  {String(index + 1).padStart(2, "0")}
                </Typography.Text>
                <Flex vertical>
                  <Typography.Text strong style={{ fontSize: 14 }}>
                    {rule.title}
                  </Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 13 }}>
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
