import { Alert, App, Form, Input, Modal } from "antd";
import { useState } from "react";
import type { AuthUser } from "../api/auth";
import { usersApi, type ProfileInput } from "../api/users";
import { useAuth } from "../auth/auth-context";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { AvatarUpload } from "./AvatarUpload";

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
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user?.avatarUrl ?? null,
  );

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setAvatarUrl(user?.avatarUrl ?? null);
    }
  }

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      const updated = await usersApi.updateMe({
        name: values.name,
        bio: values.bio ?? null,
        avatarUrl,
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
        label="Foto de perfil"
        extra="Clique na foto para alterar. PNG, JPG, WEBP ou GIF, até 5 MB."
      >
        <AvatarUpload
          name={user?.name ?? "?"}
          value={avatarUrl}
          onChange={setAvatarUrl}
        />
      </Form.Item>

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
