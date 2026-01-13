const opts = ["A", "B", "C", "D"];

function qp(name) {
  const p = new URLSearchParams(window.location.search);
  return p.get(name);
}

async function populateQuizSelect() {
  const select = document.getElementById("quizSelect");
  select.innerHTML = "";
  const ph = document.createElement("option");
  ph.value = "";
  ph.textContent = "Select a quiz";
  select.appendChild(ph);

  const data = await apiGet("/api/teacher/quizzes");
  const quizzes = data.quizzes || [];
  quizzes.forEach(function (q) {
    const o = document.createElement("option");
    o.value = q.id;
    o.textContent = q.title + " (" + q.questionCount + " questions)";
    select.appendChild(o);
  });

  const pre = qp("quizId");
  if (pre) select.value = pre;
}

async function populateStudentSelect() {
  const select = document.getElementById("studentSelect");
  select.innerHTML = "";
  const ph = document.createElement("option");
  ph.value = "";
  ph.textContent = "Select a student";
  select.appendChild(ph);

  const data = await apiGet("/api/teacher/students");
  const students = data.students || [];
  students.forEach(function (s) {
    const o = document.createElement("option");
    o.value = s.id;
    o.textContent = s.name + " (" + s.email + ")";
    select.appendChild(o);
  });
}

function renderBubbles(count) {
  const container = document.getElementById("studentAnswersContainer");
  container.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const row = document.createElement("div");
    row.className = "bubble-row";

    const label = document.createElement("div");
    label.className = "bubble-label";
    label.textContent = "Question " + (i + 1);
    row.appendChild(label);

    const group = document.createElement("div");
    group.className = "bubble-group";

    opts.forEach(function (o, idx) {
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "ans-" + i;
      input.id = "ans-" + i + "-" + o;
      input.value = o;
      if (idx === 0) input.checked = true;

      const bubble = document.createElement("label");
      bubble.className = "bubble-option";
      bubble.htmlFor = input.id;
      bubble.textContent = o;

      group.appendChild(input);
      group.appendChild(bubble);
    });

    row.appendChild(group);
    container.appendChild(row);
  }
}

function collectAnswers(count) {
  const answers = [];
  for (let i = 0; i < count; i++) {
    const checked = document.querySelector('input[name="ans-' + i + '"]:checked');
    answers.push(checked ? checked.value : "A");
  }
  return answers;
}

async function renderExistingResults(quizId) {
  const card = document.getElementById("existingResultsCard");
  const tbody = document.getElementById("existingResultsBody");
  tbody.innerHTML = "";

  if (!quizId) {
    card.style.display = "none";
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
      return;
    }

    attempts.forEach(function (a) {
      const tr = document.createElement("tr");

      const t1 = document.createElement("td");
      t1.textContent = a.student.name;
      tr.appendChild(t1);

      const t2 = document.createElement("td");
      t2.textContent = a.score + " / " + quiz.questionCount;
      tr.appendChild(t2);

      const t3 = document.createElement("td");
      t3.textContent = a.percentage + " %";
      tr.appendChild(t3);

      tbody.appendChild(tr);
    });
  } catch (e) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "Failed to load results.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    card.style.display = "block";
  }
}

async function handleQuizChange() {
  const select = document.getElementById("quizSelect");
  const card = document.getElementById("studentFormCard");
  const quizId = select.value;

  if (!quizId) {
    card.style.display = "none";
    await renderExistingResults(null);
    return;
  }

  try {
    const data = await apiGet("/api/teacher/quizzes/" + quizId + "/results");
    renderBubbles(data.quiz.questionCount);
    card.style.display = "block";
    await renderExistingResults(quizId);
  } catch (e) {
    card.style.display = "none";
    await renderExistingResults(null);
  }
}

async function handleSave() {
  const quizId = document.getElementById("quizSelect").value;
  const studentId = Number(document.getElementById("studentSelect").value);
  const msg = document.getElementById("resultMessage");

  msg.textContent = "";
  msg.className = "message";

  if (!quizId) {
    msg.textContent = "Select a quiz first.";
    msg.className = "message error";
    return;
  }

  if (!studentId) {
    msg.textContent = "Select a student.";
    msg.className = "message error";
    return;
  }

  try {
    const data = await apiGet("/api/teacher/quizzes/" + quizId + "/results");
    const count = data.quiz.questionCount;
    const answers = collectAnswers(count);

    await apiPost("/api/teacher/quizzes/" + quizId + "/grade", { studentId, answers });
    msg.textContent = "Saved.";
    msg.className = "message ok";
    await renderExistingResults(quizId);
  } catch (e) {
    msg.textContent = "Save failed.";
    msg.className = "message error";
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  await requireAuth("TEACHER");
  await populateQuizSelect();
  await populateStudentSelect();

  const quizSelect = document.getElementById("quizSelect");
  quizSelect.addEventListener("change", handleQuizChange);

  if (quizSelect.value) await handleQuizChange();

  document.getElementById("saveResultButton").addEventListener("click", handleSave);
});
