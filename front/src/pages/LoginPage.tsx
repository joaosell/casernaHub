import { Alert, App, Button, Form, Input } from "antd";
import { Link, useLocation, useNavigate } from "react-router";
import type { LoginInput } from "../api/auth";
import { useAuth } from "../auth/auth-context";
import { redirectTarget } from "../auth/redirect";
import { AuthCard } from "../components/AuthCard";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { paths } from "../routes/paths";

export function LoginPage() {
  const [form] = Form.useForm<LoginInput>();
  const { login } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      const user = await login(values);
      message.success(`Olá, ${user.name.split(" ")[0]}!`);
      navigate(redirectTarget(location), { replace: true });
    },
  );

  return (
    <AuthCard
      title="Entrar"
      subtitle="Acesse sua conta para participar das discussões."
      footer={
        <>
          Ainda não tem conta?{" "}
          <Link to={paths.register} state={location.state}>
            Cadastre-se
          </Link>
        </>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
        onValuesChange={clearFormError}
      >
        <Form.Item
          label="E-mail"
          name="email"
          validateFirst
          rules={[
            { required: true, message: "Informe o e-mail" },
            { type: "email", message: "Informe um e-mail válido" },
          ]}
        >
          <Input autoComplete="email" inputMode="email" autoFocus />
        </Form.Item>

        <Form.Item
          label="Senha"
          name="password"
          rules={[{ required: true, message: "Informe a senha" }]}
        >
          <Input.Password autoComplete="current-password" />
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
          Entrar
        </Button>
      </Form>
    </AuthCard>
  );
}
