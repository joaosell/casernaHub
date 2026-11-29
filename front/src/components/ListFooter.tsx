import { Alert, Button, Card, Empty, Skeleton } from "antd";

interface ListState {
  items: unknown[];
  loading: boolean;
  hasMore: boolean;
  error: string | null;
  loadMore: () => void;
  reload: () => void;
}

export function ListFooter({
  list,
  empty,
}: {
  list: ListState;
  empty: string;
}) {
  if (list.error) {
    return (
      <Alert
        type="error"
        showIcon
        title={list.error}
        action={<Button onClick={list.reload}>Tentar de novo</Button>}
      />
    );
  }
  if (list.loading) {
    return (
      <Card>
        <Skeleton active avatar={{ size: "small" }} />
      </Card>
    );
  }
  if (list.items.length === 0) {
    return (
      <Card>
        <Empty description={empty} />
      </Card>
    );
  }
  if (list.hasMore) {
    return (
      <Button block onClick={list.loadMore}>
        Carregar mais
      </Button>
    );
  }
  return null;
}
