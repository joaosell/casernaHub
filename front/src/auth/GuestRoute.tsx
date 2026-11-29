import { Navigate, Outlet, useLocation } from "react-router";
import { PageLoader } from "../components/PageLoader";
import { useAuth } from "./auth-context";
import { redirectTarget } from "./redirect";

export function GuestRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader />;
  }
  if (user) {
    return <Navigate to={redirectTarget(location)} replace />;
  }
  return <Outlet />;
}
