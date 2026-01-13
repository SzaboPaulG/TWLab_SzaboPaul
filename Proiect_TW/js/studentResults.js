document.addEventListener("DOMContentLoaded", async function () {
  await requireAuth("STUDENT");
  const tbody = document.getElementById("body");
  tbody.innerHTML = "";
  try {
    const data = await apiGet("/api/student/results");
    const attempts = data.attempts || [];
    if (attempts.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 4;
      td.textContent = "No results yet.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    attempts.forEach(function (a) {
      const tr = document.createElement("tr");

      const t1 = document.createElement("td");
      t1.textContent = a.quiz.title;
      tr.appendChild(t1);

      const t2 = document.createElement("td");
      t2.textContent = a.score + " / " + a.quiz.questionCount;
      tr.appendChild(t2);

      const t3 = document.createElement("td");
      t3.textContent = a.percentage + " %";
      tr.appendChild(t3);

      const t4 = document.createElement("td");
      const d = new Date(a.createdAt);
      t4.textContent = d.toLocaleString();
      tr.appendChild(t4);

      tbody.appendChild(tr);
    });
  } catch (e) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = "Failed to load results.";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
});
