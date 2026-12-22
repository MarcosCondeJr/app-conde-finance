import { Navigate, Outlet } from "react-router-dom";
import { PATHS } from "./paths";
import { useAuth } from "@/contexts/AuthContext";

/** Libera a rota só para admin. A API também barra quem não é admin */
export default function AdminRoute() {
  const { user } = useAuth();

  if (!user?.admin) {
    return <Navigate to={PATHS.home} replace />;
  }

  return <Outlet />;
}
