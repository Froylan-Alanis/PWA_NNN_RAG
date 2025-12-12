export function authHeaders(extra = {}) {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { "x-auth-token": token } : {}),
    ...extra,
  };
}
