const studentAnswerOptions = ["A", "B", "C", "D"];

function populateQuizSelect() {
  const select = document.getElementById("quizSelect");
  const quizzes = loadQuizzes();

  select.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a quiz";
  select.appendChild(placeholder);

  quizzes.forEach(function (quiz) {
    const option = document.createElement("option");
    option.value = quiz.id;
    option.textContent = quiz.name + " (" + quiz.questionCount + " questions)";
    select.appendChild(option);
  });

  if (typeof getQueryParam === "function") {
    const preselectId = getQueryParam("quizId");
    if (preselectId) {
      select.value = preselectId;
    }
  }
}

function renderStudentAnswerInputs(quiz) {
  const container = document.getElementById("studentAnswersContainer");
  container.innerHTML = "";

  for (let i = 0; i < quiz.questionCount; i++) {
    const row = document.createElement("div");
    row.className = "bubble-row";

    const label = document.createElement("div");
    label.className = "bubble-label";
    label.textContent = "Question " + (i + 1);
    row.appendChild(label);

    const group = document.createElement("div");
    group.className = "bubble-group";
    group.dataset.index = String(i);

    studentAnswerOptions.forEach(function (opt, idx) {
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "ans-" + i;
      input.id = "ans-" + i + "-" + opt;
      input.value = opt;
      if (idx === 0) {
        input.checked = true;
      }

      const bubble = document.createElement("label");
      bubble.className = "bubble-option";
      bubble.htmlFor = input.id;
      bubble.textContent = opt;

      group.appendChild(input);
      group.appendChild(bubble);
    });

    row.appendChild(group);
    container.appendChild(row);
  }
}

function renderExistingResults(quizId) {
  const card = document.getElementById("existingResultsCard");
  const tbody = document.getElementById("existingResultsBody");

  if (!quizId) {
    card.style.display = "none";
    tbody.innerHTML = "";
    return;
  }

  const quizzes = loadQuizzes();
  const quiz = quizzes.find(function (q) {
    return q.id === quizId;
  });

  if (!quiz) {
    card.style.display = "none";
    tbody.innerHTML = "";
    return;
  }

  const results = loadResults().filter(function (r) {
    return r.quizId === quizId;
  });

  tbody.innerHTML = "";

  if (results.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "No results for this quiz yet.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    card.style.display = "block";
    return;
  }

  results.forEach(function (result) {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = result.studentName;
    tr.appendChild(nameTd);

    const scoreTd = document.createElement("td");
    scoreTd.textContent = result.score + " / " + quiz.questionCount;
    tr.appendChild(scoreTd);

    const percTd = document.createElement("td");
    percTd.textContent = result.percentage + " %";
    tr.appendChild(percTd);

    tbody.appendChild(tr);
  });

  card.style.display = "block";
}

function handleQuizChange() {
  const select = document.getElementById("quizSelect");
  const card = document.getElementById("studentFormCard");
  const selectedId = select.value;
  const quizzes = loadQuizzes();
  const quiz = quizzes.find(function (q) {
    return q.id === selectedId;
  });

  if (!quiz) {
    card.style.display = "none";
    renderExistingResults(null);
    return;
  }

  renderStudentAnswerInputs(quiz);
  card.style.display = "block";

  const message = document.getElementById("resultMessage");
  message.textContent = "";
  message.className = "message";

  renderExistingResults(quiz.id);
}

function handleSaveResult() {
  const quizSelect = document.getElementById("quizSelect");
  const studentNameInput = document.getElementById("studentName");
  const answersContainer = document.getElementById("studentAnswersContainer");
  const message = document.getElementById("resultMessage");

  const quizId = quizSelect.value;
  const studentName = studentNameInput.value.trim();

  if (!quizId) {
    message.textContent = "Select a quiz first.";
    message.className = "message error";
    return;
  }

  if (!studentName) {
    message.textContent = "Student name is required.";
    message.className = "message error";
    return;
  }

  const quizzes = loadQuizzes();
  const quiz = quizzes.find(function (q) {
    return q.id === quizId;
  });

  if (!quiz) {
    message.textContent = "Quiz not found.";
    message.className = "message error";
    return;
  }

  const groups = answersContainer.querySelectorAll(".bubble-group");
  if (groups.length !== quiz.questionCount) {
    message.textContent = "Answers are not complete.";
    message.className = "message error";
    return;
  }

  const answers = [];
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    const checked = group.querySelector('input[type="radio"]:checked');
    if (!checked || !studentAnswerOptions.includes(checked.value)) {
      message.textContent = "Invalid answer detected.";
      message.className = "message error";
      return;
    }
    answers.push(checked.value);
  }

  let score = 0;
  for (let i = 0; i < quiz.questionCount; i++) {
    if (answers[i] === quiz.answerKey[i]) {
      score++;
    }
  }

  const percentage = quiz.questionCount > 0 ? Math.round((score / quiz.questionCount) * 100) : 0;

  const result = {
    id: generateId("res"),
    quizId: quizId,
    studentName: studentName,
    answers: answers,
    score: score,
    percentage: percentage
  };

  addResult(result);

  message.textContent = "Result saved. Score: " + score + " / " + quiz.questionCount + " (" + percentage + "%)";
  message.className = "message ok";
  studentNameInput.value = "";

  renderExistingResults(quizId);
}

document.addEventListener("DOMContentLoaded", function () {
  populateQuizSelect();
  const quizSelect = document.getElementById("quizSelect");
  quizSelect.addEventListener("change", handleQuizChange);

  if (quizSelect.value) {
    handleQuizChange();
  }

  const saveButton = document.getElementById("saveResultButton");
  saveButton.addEventListener("click", handleSaveResult);
});

