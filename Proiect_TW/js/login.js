document.addEventListener("DOMContentLoaded", function () {
  const btn = document.getElementById("loginBtn");
  const msg = document.getElementById("msg");

  btn.addEventListener("click", async function () {
    msg.textContent = "";
    msg.className = "message";
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const data = await apiPost("/api/auth/login", { email, password });
      if (data.user.role === "TEACHER") window.location.href = "./dashboard.html";
      else window.location.href = "./student-dashboard.html";
    } catch (e) {
      msg.textContent = "Login failed.";
      msg.className = "message error";
    }
  });
});
