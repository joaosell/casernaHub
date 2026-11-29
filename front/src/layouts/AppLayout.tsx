import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Grid, Layout, Typography } from "antd";
import { Link, Outlet, ScrollRestoration, useNavigate } from "react-router";
import logo from "../assets/logo.png";
import { useAuth } from "../auth/auth-context";
import { TopicComposerProvider } from "../composer/TopicComposerProvider";
import { useTopicComposer } from "../composer/topic-composer-context";
import { paths } from "../routes/paths";
import { colors } from "../theme";
import { UserMenu } from "./UserMenu";

const CONTENT_WIDTH = 1200;

function HeaderActions() {
  const { user, isLoading } = useAuth();
  const { openNew } = useTopicComposer();
  const screens = Grid.useBreakpoint();
  const navigate = useNavigate();

  if (isLoading) {
    return null;
  }
  if (user) {
    return (
      <>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          aria-label="Novo tópico"
          onClick={openNew}
        >
          {screens.sm && "Novo tópico"}
        </Button>
        <UserMenu user={user} />
      </>
    );
  }
  return (
    <>
      <Button type="text" onClick={() => navigate(paths.login)}>
        Entrar
      </Button>
      <Button type="primary" onClick={() => navigate(paths.register)}>
        Cadastrar
      </Button>
    </>
  );
}

export function AppLayout() {
  return (
    <TopicComposerProvider>
      <AppShell />
    </TopicComposerProvider>
  );
}

function AppShell() {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <ScrollRestoration />
      <Layout.Header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          borderBottom: `2px solid ${colors.oliveDark}`,
        }}
      >
        <Flex
          align="center"
          justify="space-between"
          gap="middle"
          style={{ height: "100%", maxWidth: CONTENT_WIDTH, margin: "0 auto" }}
        >
          <Link
            to={paths.home}
            aria-label="CasernaHub - início"
            style={{ display: "flex" }}
          >
            <img src={logo} alt="CasernaHub" height={30} />
          </Link>
          <Flex align="center" gap="small">
            <HeaderActions />
          </Flex>
        </Flex>
      </Layout.Header>

      <Layout.Content style={{ padding: "24px 16px 48px" }}>
        <div style={{ maxWidth: CONTENT_WIDTH, margin: "0 auto" }}>
          <Outlet />
        </div>
      </Layout.Content>

      <Layout.Footer>
        <Flex vertical align="center" gap={4}>
          <Flex align="center" gap="small">
            <img
              src="/favicon.png"
              alt=""
              width={18}
              height={18}
              style={{ filter: "brightness(0) invert(1)" }}
            />
            <Typography.Text
              strong
              className="display"
              style={{
                color: "#fff",
                fontSize: 15,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              CasernaHub
            </Typography.Text>
          </Flex>
          <Typography.Text
            style={{ color: "rgba(255, 255, 255, 0.72)", fontSize: 13 }}
          >
            Fórum da comunidade cívico-militar · © 2026 · Feito por João Sell e
            Pedro Paoli
          </Typography.Text>
        </Flex>
      </Layout.Footer>
    </Layout>
  );
}
