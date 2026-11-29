import { Alert, App, Form, Input, Modal } from "antd";
import type { AuthUser } from "../api/auth";
import { usersApi, type ProfileInput } from "../api/users";
import { useAuth } from "../auth/auth-context";
import { useFormSubmit } from "../hooks/useFormSubmit";

interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (user: AuthUser) => void;
}

export function EditProfileModal({
  open,
  onClose,
  onSaved,
}: EditProfileModalProps) {
  const [form] = Form.useForm<ProfileInput>();
  const { user, setUser } = useAuth();
  const { message } = App.useApp();

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      const updated = await usersApi.updateMe({
        name: values.name,
        bio: values.bio ?? null,
      });
      setUser(updated);
      onSaved(updated);
      message.success("Perfil atualizado.");
      onClose();
    },
  );

  return (
    <Modal
      open={open}
      title="Editar perfil"
      okText="Salvar"
      cancelText="Cancelar"
      okButtonProps={{ htmlType: "submit" }}
      confirmLoading={submitting}
      onCancel={() => {
        clearFormError();
        onClose();
      }}
      destroyOnHidden
      modalRender={(dom) => (
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          preserve={false}
          initialValues={{ name: user?.name, bio: user?.bio ?? "" }}
          onFinish={onFinish}
          onValuesChange={clearFormError}
        >
          {dom}
        </Form>
      )}
    >
      <Form.Item
        label="Nome completo"
        name="name"
        validateFirst
        rules={[
          { required: true, whitespace: true, message: "Informe o nome" },
          {
            min: 2,
            max: 100,
            transform: (value: string = "") =>
              value.replace(/\s+/g, " ").trim(),
            message: "O nome deve ter entre 2 e 100 caracteres",
          },
          {
            pattern: /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u,
            transform: (value: string = "") =>
              value.replace(/\s+/g, " ").trim(),
            message: "O nome deve conter apenas letras e espaços",
          },
        ]}
      >
        <Input autoComplete="name" autoFocus />
      </Form.Item>
      <Form.Item
        label="Biografia"
        name="bio"
        extra="Conte sua ligação com o meio militar (ex.: oficial da reserva, fã de história militar)."
      >
        <Input.TextArea
          maxLength={500}
          showCount
          autoSize={{ minRows: 3, maxRows: 6 }}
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
