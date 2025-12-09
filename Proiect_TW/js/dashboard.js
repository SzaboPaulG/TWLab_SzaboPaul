function renderDashboardQuizzes() {
  const tbody = document.getElementById("quizTableBody");
  const quizzes = loadQuizzes();
  tbody.innerHTML = "";

  if (quizzes.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "No quizzes created yet.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  quizzes.forEach(function (quiz) {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = quiz.name;
    tr.appendChild(nameTd);

    const qCountTd = document.createElement("td");
    qCountTd.textContent = quiz.questionCount;
    tr.appendChild(qCountTd);

    const actionsTd = document.createElement("td");

    const gradeLink = document.createElement("a");
    gradeLink.href = "./upload-results.html?quizId=" + encodeURIComponent(quiz.id);
    gradeLink.className = "link-button";
    gradeLink.textContent = "Grade";

    const viewLink = document.createElement("a");
    viewLink.href = "./results.html?quizId=" + encodeURIComponent(quiz.id);
    viewLink.className = "link-button";
    viewLink.textContent = "View results";

    const badge = document.createElement("span");

    actionsTd.appendChild(gradeLink);
    actionsTd.appendChild(viewLink);
    actionsTd.appendChild(badge);

    tr.appendChild(actionsTd);
    tbody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", renderDashboardQuizzes);
