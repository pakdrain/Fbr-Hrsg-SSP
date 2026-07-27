export const canAccessScreen = (screenKey) => {
  try {
    // Always allow response page for all users
    if (screenKey.toLowerCase() === "response") {
      console.log("Response page always accessible");
      return true;
    }

    const rawPermissions = sessionStorage.getItem("userRolePermissions");
    console.log("Raw Permissions from sessionStorage:", rawPermissions);

    if (!rawPermissions) return false;

    const rolePermissions = JSON.parse(rawPermissions);

    // Normalize keys to lowercase
    const normalizedKey = screenKey?.toLowerCase();
    const normalizedPermissions = Object.fromEntries(
      Object.entries(rolePermissions).map(([k, v]) => [k.toLowerCase(), v])
    );

    console.log("Checking access for:", normalizedKey, "=", normalizedPermissions[normalizedKey]);

    return normalizedPermissions[normalizedKey] === true;
  } catch (err) {
    console.error("Error in canAccessScreen:", err);
    return false;
  }
};