import { Alert, Form, Input, Modal, Skeleton, Tag, Typography } from "antd";
import { useState } from "react";
import { topicsApi, type TopicDetail, type TopicInput } from "../api/topics";
import { useCategories } from "../hooks/useCategories";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { colors } from "../theme";
import { combineContent, splitContent } from "../utils/contentImages";
import { ImageTextField } from "./ImageTextField";

interface TopicFormModalProps {
  open: boolean;
  topic?: TopicDetail;
  onCancel: () => void;
  onSaved: (topic: TopicDetail) => void;
}

export function TopicFormModal({
  open,
  topic,
  onCancel,
  onSaved,
}: TopicFormModalProps) {
  const [form] = Form.useForm<TopicInput>();
  const categories = useCategories();
  const initial = splitContent(topic?.content ?? "");
  const [attachments, setAttachments] = useState<string[]>(initial.images);

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setAttachments(splitContent(topic?.content ?? "").images);
    }
  }

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      const content = combineContent(values.content ?? "", attachments);
      onSaved(
        topic
          ? await topicsApi.update(topic.id, { ...values, content })
          : await topicsApi.create({ ...values, content }),
      );
    },
  );

  return (
    <Modal
      open={open}
      title={topic ? "Editar tópico" : "Novo tópico"}
      okText={topic ? "Salvar" : "Publicar"}
      cancelText="Cancelar"
      okButtonProps={{ htmlType: "submit" }}
      cancelButtonProps={{ disabled: submitting }}
      confirmLoading={submitting}
      onCancel={() => {
        clearFormError();
        onCancel();
      }}
      mask={{ closable: false }}
      width={640}
      destroyOnHidden
      modalRender={(dom) => (
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          preserve={false}
          initialValues={{
            title: topic?.title,
            content: initial.prose,
            categoryIds: topic?.categories.map((category) => category.id) ?? [],
          }}
          onFinish={onFinish}
          onValuesChange={clearFormError}
        >
          {dom}
        </Form>
      )}
    >
      <Form.Item
        label="Título"
        name="title"
        validateFirst
        rules={[
          { required: true, whitespace: true, message: "Informe o título" },
          {
            min: 5,
            max: 150,
            message: "O título deve ter entre 5 e 150 caracteres",
          },
        ]}
      >
        <Input
          placeholder="Título do tópico"
          maxLength={150}
          showCount
          autoFocus
        />
      </Form.Item>

      <Form.Item
        label={
          <span>
            Categorias{" "}
            <Typography.Text type="secondary">(até 5)</Typography.Text>
          </span>
        }
        name="categoryIds"
        rules={[
          {
            type: "array",
            required: true,
            min: 1,
            message: "Escolha pelo menos uma categoria",
          },
          { type: "array", max: 5, message: "Escolha no máximo 5 categorias" },
        ]}
      >
        {categories ? (
          <Tag.CheckableTagGroup<number>
            multiple
            options={categories.map((category) => ({
              value: category.id,
              label: category.name,
            }))}
            styles={{
              root: { display: "flex", flexWrap: "wrap", gap: 8 },
              item: {
                margin: 0,
                padding: "2px 12px",
                border: `1px solid ${colors.khaki}`,
                borderRadius: 999,
                fontWeight: 600,
              },
            }}
          />
        ) : (
          <Skeleton.Input active block />
        )}
      </Form.Item>

      <Form.Item
        label="Conteúdo"
        name="content"
        validateFirst
        rules={[
          {
            max: 20000,
            message: "O conteúdo deve ter no máximo 20000 caracteres",
          },
          {
            validator: (_, value: string) =>
              (value && value.trim()) || attachments.length > 0
                ? Promise.resolve()
                : Promise.reject(
                    new Error("Escreva algo ou anexe uma imagem"),
                  ),
          },
        ]}
      >
        <ImageTextField
          placeholder="Conte sua história ou abra a discussão..."
          minRows={6}
          maxRows={16}
          maxLength={20000}
          attachments={attachments}
          onAttach={(url) => {
            setAttachments((list) => [...list, url]);
            form.setFields([{ name: "content", errors: [] }]);
            clearFormError();
          }}
          onRemove={(index) =>
            setAttachments((list) => list.filter((_, i) => i !== index))
          }
        />
      </Form.Item>

      {formError && (
        <Alert
          type="error"
          showIcon
          title={formError}
          style={{ marginBottom: 16 }}
        />
      )}
    </Modal>
  );
}
