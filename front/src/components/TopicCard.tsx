import { MessageOutlined } from "@ant-design/icons";
import { Card, Flex, Image, Typography } from "antd";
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
      style={{ borderLeft: `4px solid ${colors.olive}`, cursor: "default" }}
      styles={{ body: { padding: "28px 32px 20px" } }}
    >
      <Flex vertical gap={14}>
        <AuthorLine
          author={topic.author}
          createdAt={topic.createdAt}
          size="large"
        />
        <Link to={link}>
          <Typography.Title
            level={3}
            style={{ margin: 0, fontSize: 26, lineHeight: 1.25 }}
          >
            {topic.title}
          </Typography.Title>
        </Link>
        <CategoryTags categories={topic.categories} />
        {topic.excerpt && (
          <Typography.Paragraph
            style={{
              margin: 0,
              fontSize: 16,
              lineHeight: 1.65,
              overflowWrap: "anywhere",
            }}
          >
            {topic.excerpt}
          </Typography.Paragraph>
        )}
        {topic.images.length > 0 && (
          <Image.PreviewGroup>
            <Flex gap={8} wrap>
              {topic.images.map((src) => (
                <Image
                  key={src}
                  src={src}
                  alt="Imagem do tópico"
                  height={180}
                  style={{
                    maxWidth: "100%",
                    objectFit: "cover",
                    borderRadius: 8,
                    border: `1px solid ${colors.border}`,
                  }}
                />
              ))}
            </Flex>
          </Image.PreviewGroup>
        )}
        <Flex
          align="center"
          wrap
          gap="4px 12px"
          style={{
            marginTop: 4,
            paddingTop: 12,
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
