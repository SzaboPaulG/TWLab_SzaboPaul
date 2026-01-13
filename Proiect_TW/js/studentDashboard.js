document.addEventListener("DOMContentLoaded", async function () {
  await requireAuth("STUDENT");
  const tbody = document.getElementById("quizBody");
  tbody.innerHTML = "";
  try {
    const data = await apiGet("/api/student/quizzes");
    const quizzes = data.quizzes || [];
    if (quizzes.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 3;
      td.textContent = "No quizzes available.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    quizzes.forEach(function (q) {
      const tr = document.createElement("tr");

      const t1 = document.createElement("td");
      t1.textContent = q.title;
      tr.appendChild(t1);

      const t2 = document.createElement("td");
      t2.textContent = q.questionCount;
      tr.appendChild(t2);

      const t3 = document.createElement("td");
      const a = document.createElement("a");
      a.href = "./student-take-quiz.html?quizId=" + encodeURIComponent(q.id);
      a.className = "link-button";
      a.textContent = "Take";
      t3.appendChild(a);
      tr.appendChild(t3);

      tbody.appendChild(tr);
    });
  } catch (e) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "Failed to load quizzes.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
});
