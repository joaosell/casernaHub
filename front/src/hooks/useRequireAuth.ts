import { App } from "antd";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/auth-context";
import { paths } from "../routes/paths";

export function useRequireAuth() {
  const { user } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();

  return function requireAuth(action: string): boolean {
    if (user) return true;
    message.info(`Entre na sua conta para ${action}.`);
    navigate(paths.login, { state: { from: location } });
    return false;
  };
}
