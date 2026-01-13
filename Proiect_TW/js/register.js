document.addEventListener("DOMContentLoaded", function () {
  const btn = document.getElementById("registerBtn");
  const msg = document.getElementById("msg");

  btn.addEventListener("click", async function () {
    msg.textContent = "";
    msg.className = "message";
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    try {
      const data = await apiPost("/api/auth/register", { name, email, password, role });
      if (data.user.role === "TEACHER") window.location.href = "./dashboard.html";
      else window.location.href = "./student-dashboard.html";
    } catch (e) {
      msg.textContent = "Register failed.";
      msg.className = "message error";
    }
  });
});
