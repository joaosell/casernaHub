import { Button, Flex, Layout, Typography } from "antd";
import { Outlet, useNavigate } from "react-router";
import { paths } from "../routes/paths";

const CONTENT_WIDTH = 1200;

export function AppLayout() {
  const navigate = useNavigate();

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout.Header>
        <Flex
          align="center"
          justify="flex-end"
          gap="small"
          style={{ height: "100%", maxWidth: CONTENT_WIDTH, margin: "0 auto" }}
        >
          <Button ghost onClick={() => navigate(paths.login)}>
            Entrar
          </Button>
          <Button type="primary" onClick={() => navigate(paths.register)}>
            Cadastrar
          </Button>
        </Flex>
      </Layout.Header>

      <Layout.Content style={{ padding: 24 }}>
        <div style={{ maxWidth: CONTENT_WIDTH, margin: "0 auto" }}>
          <Outlet />
        </div>
      </Layout.Content>

      <Layout.Footer style={{ textAlign: "center" }}>
        <Typography.Text type="secondary">
          CasernaHub © 2026 · Feito por João Sell e Pedro Paoli
        </Typography.Text>
      </Layout.Footer>
    </Layout>
  );
}
