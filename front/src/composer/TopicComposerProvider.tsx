import { App } from "antd";
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import type { TopicDetail } from "../api/topics";
import { TopicFormModal } from "../components/TopicFormModal";
import { useRequireAuth } from "../hooks/useRequireAuth";
import { paths } from "../routes/paths";
import { TopicComposerContext } from "./topic-composer-context";

interface ComposerState {
  open: boolean;
  topic?: TopicDetail;
  onSaved?: (topic: TopicDetail) => void;
}

export function TopicComposerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ComposerState>({ open: false });
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();

  function openNew() {
    if (requireAuth("criar um tópico")) setState({ open: true });
  }

  function openEdit(topic: TopicDetail, onSaved: (topic: TopicDetail) => void) {
    setState({ open: true, topic, onSaved });
  }

  function close() {
    setState((current) => ({ ...current, open: false }));
  }

  function handleSaved(saved: TopicDetail) {
    close();
    if (state.topic) {
      message.success("Tópico atualizado.");
      state.onSaved?.(saved);
    } else {
      message.success("Tópico publicado!");
      navigate(paths.topic(saved.id));
    }
  }

  return (
    <TopicComposerContext value={{ openNew, openEdit }}>
      {children}
      <TopicFormModal
        open={state.open}
        topic={state.topic}
        onCancel={close}
        onSaved={handleSaved}
      />
    </TopicComposerContext>
  );
}
