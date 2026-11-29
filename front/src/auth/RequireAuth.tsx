import { Navigate, Outlet, useLocation } from "react-router";
import { PageLoader } from "../components/PageLoader";
import { ForbiddenPage } from "../pages/ForbiddenPage";
import { paths } from "../routes/paths";
import { isStaff } from "../utils/roles";
import { useAuth } from "./auth-context";

export function RequireAuth({ staff = false }: { staff?: boolean }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader />;
  }
  if (!user) {
    return <Navigate to={paths.login} state={{ from: location }} replace />;
  }
  if (staff && !isStaff(user)) {
    return <ForbiddenPage />;
  }
  return <Outlet />;
}
