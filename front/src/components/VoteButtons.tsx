import { App, Button, Flex, Typography } from "antd";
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
        disabled={pending}
        aria-pressed={liked}
        aria-label={`Dar FO+ (${summary.likes})`}
        onClick={() => void vote("like")}
      >
        <FoLabel sign="+" /> {summary.likes}
      </Button>
      <Button
        size="small"
        color={disliked ? "danger" : "default"}
        variant={disliked ? "solid" : "outlined"}
        disabled={pending}
        aria-pressed={disliked}
        aria-label={`Dar FO− (${summary.dislikes})`}
        onClick={() => void vote("dislike")}
      >
        <FoLabel sign="−" /> {summary.dislikes}
      </Button>
    </Flex>
  );
}

function FoLabel({ sign }: { sign: "+" | "−" }) {
  return (
    <Typography.Text
      strong
      className="display"
      style={{ color: "inherit", letterSpacing: "0.04em" }}
    >
      FO{sign}
    </Typography.Text>
  );
}
