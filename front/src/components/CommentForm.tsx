import { Button, Flex, Form, Input } from "antd";
import { useFormSubmit } from "../hooks/useFormSubmit";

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
  const [form] = Form.useForm<{ content: string }>();
  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async ({ content }) => {
      await onSubmit(content.trim());
      form.resetFields();
    },
  );

  return (
    <Form
      form={form}
      onFinish={onFinish}
      onValuesChange={clearFormError}
      initialValues={{ content: initialValue }}
    >
      <Form.Item
        name="content"
        help={formError ?? undefined}
        validateStatus={formError ? "error" : undefined}
        rules={[
          { required: true, whitespace: true, message: "Escreva o comentário" },
          { max: 5000, message: "Máximo de 5000 caracteres" },
        ]}
        style={{ marginBottom: 8 }}
      >
        <Input.TextArea
          placeholder={placeholder}
          autoSize={{ minRows: 2, maxRows: 10 }}
          maxLength={5000}
          autoFocus={autoFocus}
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
