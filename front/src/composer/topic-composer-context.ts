import { createContext, useContext } from "react";
import type { TopicDetail } from "../api/topics";

export interface TopicComposerValue {
  openNew: () => void;
  openEdit: (topic: TopicDetail, onSaved: (topic: TopicDetail) => void) => void;
}

export const TopicComposerContext = createContext<TopicComposerValue | null>(
  null,
);

export function useTopicComposer(): TopicComposerValue {
  const context = useContext(TopicComposerContext);
  if (!context) {
    throw new Error(
      "useTopicComposer precisa ser usado dentro de <TopicComposerProvider>",
    );
  }
  return context;
}
