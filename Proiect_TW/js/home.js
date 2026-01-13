document.addEventListener("DOMContentLoaded", async function () {
  const user = await requireAuth();
  if (!user) return;
  if (user.role === "TEACHER") return;
  window.location.href = "./student-dashboard.html";
});
