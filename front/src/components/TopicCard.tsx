import { MessageOutlined } from "@ant-design/icons";
import { Card, Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { topicsApi, type TopicSummary } from "../api/topics";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { AuthorLine } from "./AuthorLine";
import { CategoryTags } from "./CategoryTags";
import { FavoriteButton } from "./FavoriteButton";
import { VoteButtons } from "./VoteButtons";

interface TopicCardProps {
  topic: TopicSummary;
  actions?: ReactNode;
  onFavoriteChange?: (favorited: boolean) => void;
}

export function TopicCard({
  topic,
  actions,
  onFavoriteChange,
}: TopicCardProps) {
  const link = paths.topic(topic.id);

  return (
    <Card
      hoverable
      style={{ borderLeft: `3px solid ${colors.olive}`, cursor: "default" }}
      styles={{ body: { padding: "16px 20px 12px" } }}
    >
      <Flex vertical gap={8}>
        <AuthorLine author={topic.author} createdAt={topic.createdAt} />
        <Link to={link}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            {topic.title}
          </Typography.Title>
        </Link>
        <CategoryTags categories={topic.categories} />
        {topic.excerpt && (
          <Typography.Paragraph style={{ margin: 0, overflowWrap: "anywhere" }}>
            {topic.excerpt}
          </Typography.Paragraph>
        )}
        <Flex
          align="center"
          wrap
          gap="4px 12px"
          style={{
            marginTop: 4,
            paddingTop: 10,
            borderTop: `1px solid ${colors.border}`,
          }}
        >
          <VoteButtons
            likes={topic.likes}
            dislikes={topic.dislikes}
            myVote={topic.myVote}
            onVote={(type) => topicsApi.vote(topic.id, type)}
          />
          <Link to={`${link}#comentarios`}>
            <Typography.Text type="secondary" style={{ fontSize: 13 }}>
              <MessageOutlined /> {topic.commentsCount}{" "}
              {topic.commentsCount === 1 ? "comentário" : "comentários"}
            </Typography.Text>
          </Link>
          <Flex gap={4} style={{ marginLeft: "auto" }}>
            {actions}
            <FavoriteButton
              topicId={topic.id}
              favorited={topic.favorited}
              onChange={onFavoriteChange}
            />
          </Flex>
        </Flex>
      </Flex>
    </Card>
  );
}
