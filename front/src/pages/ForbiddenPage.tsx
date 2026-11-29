import { Button, Result } from "antd";
import { useNavigate } from "react-router";
import { paths } from "../routes/paths";

export function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <Result
      status="403"
      title="Acesso restrito"
      subTitle="Esta área é exclusiva para moderadores e administradores."
      extra={
        <Button type="primary" onClick={() => navigate(paths.home)}>
          Voltar ao fórum
        </Button>
      }
    />
  );
}
