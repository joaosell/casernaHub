import { Button, Flex, Form } from "antd";
import { useState } from "react";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { combineContent, splitContent } from "../utils/contentImages";
import { ImageTextField } from "./ImageTextField";

interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  onCancel?: () => void;
  initialValue?: string;
  submitLabel?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

export function CommentForm({
  onSubmit,
  onCancel,
  initialValue = "",
  submitLabel = "Comentar",
  placeholder = "Escreva seu comentário",
  autoFocus = false,
}: CommentFormProps) {
  const initial = splitContent(initialValue);
  const [form] = Form.useForm<{ content: string }>();
  const [attachments, setAttachments] = useState<string[]>(initial.images);

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async ({ content }) => {
      await onSubmit(combineContent(content ?? "", attachments));
      form.resetFields();
      setAttachments([]);
    },
  );

  return (
    <Form
      form={form}
      onFinish={onFinish}
      onValuesChange={clearFormError}
      initialValues={{ content: initial.prose }}
    >
      <Form.Item
        name="content"
        help={formError ?? undefined}
        validateStatus={formError ? "error" : undefined}
        rules={[
          { max: 5000, message: "Máximo de 5000 caracteres" },
          {
            validator: (_, value: string) =>
              (value && value.trim()) || attachments.length > 0
                ? Promise.resolve()
                : Promise.reject(new Error("Escreva algo ou anexe uma imagem")),
          },
        ]}
        style={{ marginBottom: 8 }}
      >
        <ImageTextField
          placeholder={placeholder}
          minRows={2}
          maxRows={10}
          maxLength={5000}
          autoFocus={autoFocus}
          attachments={attachments}
          onAttach={(url) => {
            setAttachments((list) => [...list, url]);
            form.setFields([{ name: "content", errors: [] }]);
            clearFormError();
          }}
          onRemove={(index) =>
            setAttachments((list) => list.filter((_, i) => i !== index))
          }
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
              form.submit();
            }
          }}
        />
      </Form.Item>
      <Flex justify="end" gap={8}>
        {onCancel && (
          <Button onClick={onCancel} disabled={submitting}>
            Cancelar
          </Button>
        )}
        <Button type="primary" htmlType="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </Flex>
    </Form>
  );
}
