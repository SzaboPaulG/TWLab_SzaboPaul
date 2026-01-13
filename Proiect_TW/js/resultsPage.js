let resultsChart = null;

function qp(name) {
  const p = new URLSearchParams(window.location.search);
  return p.get(name);
}

function getScoreClass(percentage) {
  if (percentage >= 80) return "score-badge-high";
  if (percentage >= 60) return "score-badge-mid";
  return "score-badge-low";
}

async function populateSelect() {
  const select = document.getElementById("quizResultsSelect");
  select.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a quiz";
  select.appendChild(placeholder);

  const data = await apiGet("/api/teacher/quizzes");
  const quizzes = data.quizzes || [];
  quizzes.forEach(function (q) {
    const o = document.createElement("option");
    o.value = q.id;
    o.textContent = q.title + " (" + q.questionCount + ")";
    select.appendChild(o);
  });

  const pre = qp("quizId");
  if (pre) select.value = pre;
}

async function renderResults() {
  const select = document.getElementById("quizResultsSelect");
  const quizId = select.value;
  const card = document.getElementById("resultsCard");
  const tbody = document.getElementById("resultsTableBody");
  const statsLine = document.getElementById("statsLine");
  const canvas = document.getElementById("resultsChart");

  tbody.innerHTML = "";
  statsLine.textContent = "";
  statsLine.className = "message";

  if (!quizId) {
    card.style.display = "none";
    if (resultsChart) { resultsChart.destroy(); resultsChart = null; }
    return;
  }

  try {
    const data = await apiGet("/api/teacher/quizzes/" + quizId + "/results");
    const quiz = data.quiz;
    const attempts = data.attempts || [];

    card.style.display = "block";

    if (attempts.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 3;
      td.textContent = "No results for this quiz yet.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      if (resultsChart) { resultsChart.destroy(); resultsChart = null; }
      return;
    }

    let total = 0;
    let best = 0;

    const labels = [];
    const values = [];

    attempts.slice().reverse().forEach(function (a) {
      const tr = document.createElement("tr");

      const t1 = document.createElement("td");
      t1.textContent = a.student.name;
      tr.appendChild(t1);

      const t2 = document.createElement("td");
      t2.textContent = a.score + " / " + quiz.questionCount;
      tr.appendChild(t2);

      const t3 = document.createElement("td");
      t3.textContent = a.percentage + " %";
      t3.className = getScoreClass(a.percentage);
      tr.appendChild(t3);

      tbody.appendChild(tr);

      total += a.percentage;
      if (a.percentage > best) best = a.percentage;
      labels.push(a.student.name);
      values.push(a.percentage);
    });

    const avg = Math.round(total / attempts.length);
    statsLine.textContent = "Average: " + avg + "%, best: " + best + "%, students: " + attempts.length;
    statsLine.className = "message ok";

    if (resultsChart) resultsChart.destroy();
    resultsChart = new Chart(canvas, {
      type: "bar",
      data: { labels, datasets: [{ label: "Percentage", data: values }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }
    });
  } catch (e) {
    card.style.display = "block";
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "Failed to load results.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    if (resultsChart) { resultsChart.destroy(); resultsChart = null; }
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  await requireAuth("TEACHER");
  await populateSelect();
  const select = document.getElementById("quizResultsSelect");
  select.addEventListener("change", renderResults);
  if (select.value) await renderResults();
});
