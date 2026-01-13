async function apiGet(url) {
  const r = await fetch(url, { credentials: "include" });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw data;
  return data;
}

async function apiPost(url, body) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body || {})
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw data;
  return data;
}

async function requireAuth(role) {
  const data = await apiGet("/api/auth/me");
  if (!data.user) {
    window.location.href = "./login.html";
    return null;
  }
  if (role && data.user.role !== role) {
    window.location.href = "./login.html";
    return null;
  }
  return data.user;
}

async function logout() {
  await apiPost("/api/auth/logout");
  window.location.href = "./login.html";
}
