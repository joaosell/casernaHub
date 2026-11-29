import { DeleteOutlined } from "@ant-design/icons";
import { App, Button, Flex, Popconfirm } from "antd";
import { errorMessage } from "../../api/client";
import { topicsApi } from "../../api/topics";
import { ListFooter } from "../../components/ListFooter";
import { TopicCard } from "../../components/TopicCard";
import { usePagedList } from "../../hooks/usePagedList";

export function TopicsTab() {
  const list = usePagedList("admin-topicos", (page) =>
    topicsApi.list({ page, pageSize: 10 }),
  );
  const { message } = App.useApp();

  async function remove(id: number) {
    try {
      await topicsApi.remove(id);
      list.updateItem(
        (item) => item.id === id,
        () => null,
      );
      message.success("Tópico removido.");
    } catch (error) {
      message.error(errorMessage(error));
    }
  }

  return (
    <Flex vertical gap={12}>
      {list.items.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          actions={
            <Popconfirm
              title="Remover este tópico?"
              description="Os comentários também serão removidos."
              okText="Remover"
              okButtonProps={{ danger: true }}
              cancelText="Cancelar"
              onConfirm={() => remove(topic.id)}
            >
              <Button size="small" danger icon={<DeleteOutlined />}>
                Remover
              </Button>
            </Popconfirm>
          }
        />
      ))}
      <ListFooter list={list} empty="Nenhum tópico publicado." />
    </Flex>
  );
}
