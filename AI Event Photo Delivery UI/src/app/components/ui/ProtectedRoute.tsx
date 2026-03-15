import { Navigate } from "react-router";
import { isAuthenticated } from "../../../lib/auth";

interface Props {
  role: "admin" | "photographer";
  redirectTo?: string;
  children: React.ReactNode;
}

export default function ProtectedRoute({ role, redirectTo, children }: Props) {
  if (!isAuthenticated(role)) {
    const fallback = redirectTo || (role === "admin" ? "/" : "/photographer");
    return <Navigate to={fallback} replace />;
  }
  return <>{children}</>;
}
