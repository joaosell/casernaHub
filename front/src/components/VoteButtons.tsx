import { DislikeOutlined, LikeOutlined } from "@ant-design/icons";
import { App, Button, Flex } from "antd";
import { useState } from "react";
import { errorMessage } from "../api/client";
import type { VoteSummary, VoteType } from "../api/types";
import { useRequireAuth } from "../hooks/useRequireAuth";

interface VoteButtonsProps extends VoteSummary {
  onVote: (type: VoteType | null) => Promise<VoteSummary>;
}

export function VoteButtons({
  likes,
  dislikes,
  myVote,
  onVote,
}: VoteButtonsProps) {
  const [summary, setSummary] = useState({ likes, dislikes, myVote });
  const [source, setSource] = useState({ likes, dislikes, myVote });
  const [pending, setPending] = useState(false);
  const requireAuth = useRequireAuth();
  const { message } = App.useApp();

  if (
    source.likes !== likes ||
    source.dislikes !== dislikes ||
    source.myVote !== myVote
  ) {
    setSource({ likes, dislikes, myVote });
    setSummary({ likes, dislikes, myVote });
  }

  async function vote(type: VoteType) {
    if (!requireAuth("votar")) return;
    setPending(true);
    try {
      setSummary(await onVote(summary.myVote === type ? null : type));
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  const liked = summary.myVote === "like";
  const disliked = summary.myVote === "dislike";

  return (
    <Flex gap={4}>
      <Button
        size="small"
        color={liked ? "primary" : "default"}
        variant={liked ? "solid" : "outlined"}
        icon={<LikeOutlined />}
        disabled={pending}
        title="Curtir"
        aria-pressed={liked}
        aria-label={`Curtir (${summary.likes})`}
        onClick={() => void vote("like")}
      >
        {summary.likes}
      </Button>
      <Button
        size="small"
        color={disliked ? "danger" : "default"}
        variant={disliked ? "solid" : "outlined"}
        icon={<DislikeOutlined />}
        disabled={pending}
        title="Não curtir"
        aria-pressed={disliked}
        aria-label={`Não curtir (${summary.dislikes})`}
        onClick={() => void vote("dislike")}
      >
        {summary.dislikes}
      </Button>
    </Flex>
  );
}
