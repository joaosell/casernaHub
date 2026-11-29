import { Alert, Form, Input, Modal, Skeleton, Tag, Typography } from "antd";
import { topicsApi, type TopicDetail, type TopicInput } from "../api/topics";
import { useCategories } from "../hooks/useCategories";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { colors } from "../theme";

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

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      onSaved(
        topic
          ? await topicsApi.update(topic.id, values)
          : await topicsApi.create(values),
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
            content: topic?.content,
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
        extra="Use **negrito**, deixe uma linha em branco entre parágrafos e cole links de imagens."
        rules={[
          {
            required: true,
            whitespace: true,
            message: "Escreva o conteúdo do tópico",
          },
          {
            min: 10,
            max: 20000,
            message: "O conteúdo deve ter entre 10 e 20000 caracteres",
          },
        ]}
      >
        <Input.TextArea
          placeholder="Conte sua história ou abra a discussão..."
          autoSize={{ minRows: 6, maxRows: 16 }}
          maxLength={20000}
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
