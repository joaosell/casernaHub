import { App, Avatar, Button, Dropdown, theme } from "antd";
import { useNavigate } from "react-router";
import type { AuthUser } from "../api/auth";
import { errorMessage } from "../api/client";
import { useAuth } from "../auth/auth-context";
import { paths } from "../routes/paths";

export function UserMenu({ user }: { user: AuthUser }) {
  const { logout } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { token } = theme.useToken();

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
            children: [{ key: "logout", label: "Sair" }],
          },
        ],
        onClick: ({ key }) => {
          if (key === "logout") {
            void handleLogout();
          }
        },
      }}
      trigger={["click"]}
      placement="bottomRight"
    >
      <Button ghost>
        <Avatar
          size={20}
          style={{
            fontSize: 12,
            backgroundColor: token.colorBgLayout,
            color: token.colorPrimary,
          }}
        >
          {user.name.charAt(0).toUpperCase()}
        </Avatar>
        {user.name.split(" ")[0]}
      </Button>
    </Dropdown>
  );
}
