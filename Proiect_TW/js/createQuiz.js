const answerOptions = ["A", "B", "C", "D"];

function renderAnswerKeyInputs() {
  const container = document.getElementById("answerKeyContainer");
  const countInput = document.getElementById("questionCount");
  const count = parseInt(countInput.value, 10);

  container.innerHTML = "";

  if (isNaN(count) || count <= 0) return;

  for (let i = 0; i < count; i++) {
    const row = document.createElement("div");
    row.className = "bubble-row";

    const label = document.createElement("div");
    label.className = "bubble-label";
    label.textContent = "Question " + (i + 1);
    row.appendChild(label);

    const group = document.createElement("div");
    group.className = "bubble-group";

    answerOptions.forEach(function (opt, idx) {
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "key-" + i;
      input.id = "key-" + i + "-" + opt;
      input.value = opt;
      if (idx === 0) input.checked = true;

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

async function handleSaveQuiz() {
  const nameInput = document.getElementById("quizName");
  const countInput = document.getElementById("questionCount");
  const container = document.getElementById("answerKeyContainer");
  const message = document.getElementById("quizMessage");

  const title = nameInput.value.trim();
  const questionCount = parseInt(countInput.value, 10);

  message.textContent = "";
  message.className = "message";

  if (!title) {
    message.textContent = "Quiz name is required.";
    message.className = "message error";
    return;
  }

  if (isNaN(questionCount) || questionCount <= 0) {
    message.textContent = "Number of questions must be a positive number.";
    message.className = "message error";
    return;
  }

  const groups = container.querySelectorAll(".bubble-group");
  if (groups.length !== questionCount) {
    message.textContent = "Answer key is not complete.";
    message.className = "message error";
    return;
  }

  const answerKey = [];
  for (let i = 0; i < groups.length; i++) {
    const checked = groups[i].querySelector('input[type="radio"]:checked');
    if (!checked) {
      message.textContent = "Answer key is not complete.";
      message.className = "message error";
      return;
    }
    answerKey.push(checked.value);
  }

  try {
    await apiPost("/api/teacher/quizzes", { title, questionCount, answerKey });
    message.textContent = "Quiz saved.";
    message.className = "message ok";
    nameInput.value = "";
    countInput.value = 5;
    renderAnswerKeyInputs();
  } catch (e) {
    message.textContent = "Save failed.";
    message.className = "message error";
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  await requireAuth("TEACHER");
  renderAnswerKeyInputs();
  document.getElementById("questionCount").addEventListener("change", renderAnswerKeyInputs);
  document.getElementById("saveQuizButton").addEventListener("click", handleSaveQuiz);
});
