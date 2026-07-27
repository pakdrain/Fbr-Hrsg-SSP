import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children, requiredPermission = "" }) {
  // Use sessionStorage consistently (matches your login code)
  const isLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";
  const permissions = JSON.parse(sessionStorage.getItem("userRolePermissions") || "{}");

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (requiredPermission) {
    const normalizedKey = requiredPermission.toLowerCase();
    const normalizedPermissions = Object.fromEntries(
      Object.entries(permissions).map(([k, v]) => [k.toLowerCase(), v])
    );

    if (normalizedPermissions[normalizedKey] !== true) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}
