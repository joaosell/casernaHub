import { Alert, App, Button, Form, Input } from "antd";
import { Link, useLocation, useNavigate } from "react-router";
import type { RegisterInput } from "../api/auth";
import { useAuth } from "../auth/auth-context";
import { redirectTarget } from "../auth/redirect";
import { AuthCard } from "../components/AuthCard";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { paths } from "../routes/paths";

export function RegisterPage() {
  const [form] = Form.useForm<RegisterInput>();
  const { register } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      const user = await register(values);
      message.success(
        `Conta criada! Boas-vindas ao CasernaHub, ${user.name.split(" ")[0]}.`,
      );
      navigate(redirectTarget(location), { replace: true });
    },
  );

  return (
    <AuthCard
      title="Criar conta"
      subtitle="Cadastre-se para criar tópicos, comentar e votar."
      footer={
        <>
          Já tem conta?{" "}
          <Link to={paths.login} state={location.state}>
            Entrar
          </Link>
        </>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark="optional"
        onFinish={onFinish}
        onValuesChange={clearFormError}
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
          label="Nome de usuário"
          name="username"
          normalize={(value: string = "") => value.toLowerCase()}
          validateFirst
          extra="Apenas letras sem acento, números e sublinhado (_)."
          rules={[
            { required: true, message: "Informe o nome de usuário" },
            {
              min: 3,
              max: 30,
              message: "O nome de usuário deve ter entre 3 e 30 caracteres",
            },
            {
              pattern: /^[a-z0-9_]+$/,
              message: "Use apenas letras sem acento, números e _",
            },
          ]}
        >
          <Input prefix="@" autoComplete="username" />
        </Form.Item>

        <Form.Item
          label="E-mail"
          name="email"
          validateFirst
          rules={[
            { required: true, message: "Informe o e-mail" },
            { type: "email", message: "Informe um e-mail válido" },
            { max: 255, message: "O e-mail deve ter no máximo 255 caracteres" },
          ]}
        >
          <Input autoComplete="email" inputMode="email" />
        </Form.Item>

        <Form.Item
          label="Senha"
          name="password"
          validateFirst
          extra="De 6 a 15 caracteres, com pelo menos uma letra maiúscula e um número."
          rules={[
            { required: true, message: "Informe a senha" },
            {
              min: 6,
              max: 15,
              message: "A senha deve ter entre 6 e 15 caracteres",
            },
            {
              pattern: /^(?=.*\p{Lu})(?=.*\d)/u,
              message:
                "A senha deve ter pelo menos uma letra maiúscula e um número",
            },
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>

        <Form.Item
          label="Confirme a senha"
          name="passwordConfirmation"
          dependencies={["password"]}
          validateFirst
          rules={[
            { required: true, message: "Confirme a senha" },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                value === getFieldValue("password")
                  ? Promise.resolve()
                  : Promise.reject(new Error("As senhas não conferem")),
            }),
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>

        <Form.Item
          label="Bio"
          name="bio"
          rules={[
            { max: 500, message: "A bio deve ter no máximo 500 caracteres" },
          ]}
        >
          <Input.TextArea
            maxLength={500}
            showCount
            autoSize={{ minRows: 3, maxRows: 6 }}
            placeholder="Conte um pouco sobre você"
          />
        </Form.Item>

        {formError && (
          <Alert
            type="error"
            showIcon
            title={formError}
            style={{ marginBottom: 24 }}
          />
        )}

        <Button type="primary" htmlType="submit" block loading={submitting}>
          Criar conta
        </Button>
      </Form>
    </AuthCard>
  );
}
