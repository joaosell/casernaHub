import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Grid, Layout, Typography } from "antd";
import { Link, Outlet, ScrollRestoration, useNavigate } from "react-router";
import logoName from "../assets/logo-name.png";
import { useAuth } from "../auth/auth-context";
import { TopicComposerProvider } from "../composer/TopicComposerProvider";
import { useTopicComposer } from "../composer/topic-composer-context";
import { paths } from "../routes/paths";
import { camoBackground, camoDarkBackground, colors } from "../theme";
import { HeaderSearch } from "./HeaderSearch";
import { UserMenu } from "./UserMenu";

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
    <Layout style={{ minHeight: "100vh", ...camoBackground }}>
      <ScrollRestoration />
      <Layout.Header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          borderBottom: `3px solid ${colors.olive}`,
        }}
      >
        <Flex align="center" gap="middle" style={{ height: "100%" }}>
          <Flex style={{ flex: "1 1 0" }}>
            <Link
              to={paths.home}
              aria-label="CasernaHub - início"
              style={{ display: "flex" }}
            >
              <img src={logoName} alt="CasernaHub" height={24} />
            </Link>
          </Flex>
          <Flex vertical style={{ flex: "0 1 640px", minWidth: 0 }}>
            <HeaderSearch />
          </Flex>
          <Flex
            align="center"
            justify="end"
            gap="small"
            style={{ flex: "1 1 0" }}
          >
            <HeaderActions />
          </Flex>
        </Flex>
      </Layout.Header>

      <Layout.Content style={{ padding: "24px clamp(12px, 1.5vw, 24px) 48px" }}>
        <Outlet />
      </Layout.Content>

      <Layout.Footer
        style={{
          ...camoDarkBackground,
          borderTop: `3px solid ${colors.khaki}`,
        }}
      >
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
            Fórum da comunidade cívico-militar · 2026 · Feito por João Sell e
            Pedro Paoli
          </Typography.Text>
        </Flex>
      </Layout.Footer>
    </Layout>
  );
}
