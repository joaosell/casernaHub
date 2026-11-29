import { BookFilled, BookOutlined } from "@ant-design/icons";
import { App, Button, Tooltip } from "antd";
import { useState } from "react";
import { errorMessage } from "../api/client";
import { topicsApi } from "../api/topics";
import { useRequireAuth } from "../hooks/useRequireAuth";

export function FavoriteButton({
  topicId,
  favorited,
  withLabel = false,
  onChange,
}: {
  topicId: number;
  favorited: boolean;
  withLabel?: boolean;
  onChange?: (favorited: boolean) => void;
}) {
  const [saved, setSaved] = useState(favorited);
  const [pending, setPending] = useState(false);
  const requireAuth = useRequireAuth();
  const { message } = App.useApp();

  async function toggle() {
    if (!requireAuth("salvar tópicos")) return;
    setPending(true);
    try {
      const result = await topicsApi.favorite(topicId, !saved);
      setSaved(result.favorited);
      onChange?.(result.favorited);
      message.success(
        result.favorited
          ? "Tópico salvo nos favoritos."
          : "Removido dos favoritos.",
      );
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  const label = saved ? "Salvo" : "Salvar";
  const button = (
    <Button
      size="small"
      type={saved ? "primary" : "text"}
      icon={saved ? <BookFilled /> : <BookOutlined />}
      loading={pending}
      aria-pressed={saved}
      aria-label={saved ? "Remover dos favoritos" : "Salvar nos favoritos"}
      onClick={() => void toggle()}
    >
      {withLabel && label}
    </Button>
  );
  return withLabel ? button : <Tooltip title={label}>{button}</Tooltip>;
}
