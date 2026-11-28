import { Navigate, Outlet } from "react-router";
import { PageLoader } from "../components/PageLoader";
import { paths } from "../routes/paths";
import { useAuth } from "./auth-context";

export function GuestRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }
  if (user) {
    return <Navigate to={paths.home} replace />;
  }
  return <Outlet />;
}
