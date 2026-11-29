import { Tabs, Typography } from "antd";
import { useSearchParams } from "react-router";
import { useAuth } from "../auth/auth-context";
import { isAdmin } from "../utils/roles";
import { AnnouncementsTab } from "./admin/AnnouncementsTab";
import { CategoriesTab } from "./admin/CategoriesTab";
import { CommentsTab } from "./admin/CommentsTab";
import { TopicsTab } from "./admin/TopicsTab";
import { UsersTab } from "./admin/UsersTab";

export function AdminPage() {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const tabs = [
    { key: "usuarios", label: "Usuários", children: <UsersTab /> },
    { key: "topicos", label: "Tópicos recentes", children: <TopicsTab /> },
    {
      key: "comentarios",
      label: "Comentários recentes",
      children: <CommentsTab />,
    },
    { key: "avisos", label: "Regras e avisos", children: <AnnouncementsTab /> },
    ...(isAdmin(user)
      ? [
          {
            key: "categorias",
            label: "Categorias",
            children: <CategoriesTab />,
          },
        ]
      : []),
  ];
  const activeTab =
    tabs.find((tab) => tab.key === params.get("aba"))?.key ?? "usuarios";

  return (
    <>
      <Typography.Title level={2} style={{ marginBottom: 4 }}>
        Painel de moderação
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        Gerencie usuários, remova conteúdo que viole as regras e publique avisos
        para a comunidade.
      </Typography.Paragraph>
      <Tabs
        activeKey={activeTab}
        onChange={(key) =>
          setParams(key === "usuarios" ? {} : { aba: key }, { replace: true })
        }
        destroyOnHidden
        items={tabs}
      />
    </>
  );
}
