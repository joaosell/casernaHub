import { Flex } from "antd";
import { adminApi } from "../../api/admin";
import { CommentRow } from "../../components/CommentRow";
import { ListFooter } from "../../components/ListFooter";
import { usePagedList } from "../../hooks/usePagedList";

export function CommentsTab() {
  const list = usePagedList("admin-comentarios", (page) =>
    adminApi.comments({ page, pageSize: 15 }),
  );

  return (
    <Flex vertical gap={8}>
      {list.items.map((comment) => (
        <CommentRow
          key={comment.id}
          comment={comment}
          showAuthor
          onRemoved={list.reload}
        />
      ))}
      <ListFooter list={list} empty="Nenhum comentário publicado." />
    </Flex>
  );
}
