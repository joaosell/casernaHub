import {
  DownOutlined,
  LogoutOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { App, Button, Dropdown } from "antd";
import { useNavigate } from "react-router";
import type { AuthUser } from "../api/auth";
import { errorMessage } from "../api/client";
import { useAuth } from "../auth/auth-context";
import { UserAvatar } from "../components/UserAvatar";
import { paths } from "../routes/paths";
import { isStaff } from "../utils/roles";

export function UserMenu({ user }: { user: AuthUser }) {
  const { logout } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      message.success("Você saiu da sua conta.");
      navigate(paths.home);
    } catch (error) {
      message.error(errorMessage(error));
    }
  }

  return (
    <Dropdown
      menu={{
        items: [
          {
            type: "group",
            label: `@${user.username}`,
            children: [
              { key: "profile", icon: <UserOutlined />, label: "Meu perfil" },
              ...(isStaff(user)
                ? [
                    {
                      key: "admin",
                      icon: <SafetyCertificateOutlined />,
                      label: "Painel de moderação",
                    },
                  ]
                : []),
              {
                key: "logout",
                icon: <LogoutOutlined />,
                label: "Sair",
                danger: true,
              },
            ],
          },
        ],
        onClick: ({ key }) => {
          if (key === "profile") {
            navigate(paths.profile(user.username));
          }
          if (key === "admin") {
            navigate(paths.admin);
          }
          if (key === "logout") {
            void handleLogout();
          }
        },
      }}
      trigger={["click"]}
      placement="bottomRight"
    >
      <Button type="text" style={{ paddingInline: 8 }}>
        <UserAvatar name={user.name} src={user.avatarUrl} size={26} />
        {user.name.split(" ")[0]}
        <DownOutlined style={{ fontSize: 10 }} />
      </Button>
    </Dropdown>
  );
}
