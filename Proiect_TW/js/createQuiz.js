const answerOptions = ["A", "B", "C", "D"];

function renderAnswerKeyInputs() {
  const container = document.getElementById("answerKeyContainer");
  const countInput = document.getElementById("questionCount");
  const count = parseInt(countInput.value, 10);

  container.innerHTML = "";

  if (isNaN(count) || count <= 0) {
    return;
  }

  for (let i = 0; i < count; i++) {
    const row = document.createElement("div");
    row.className = "bubble-row";

    const label = document.createElement("div");
    label.className = "bubble-label";
    label.textContent = "Question " + (i + 1);
    row.appendChild(label);

    const group = document.createElement("div");
    group.className = "bubble-group";
    group.dataset.index = String(i);

    answerOptions.forEach(function (opt, idx) {
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "key-" + i;
      input.id = "key-" + i + "-" + opt;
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

function handleSaveQuiz() {
  const nameInput = document.getElementById("quizName");
  const countInput = document.getElementById("questionCount");
  const container = document.getElementById("answerKeyContainer");
  const message = document.getElementById("quizMessage");

  const name = nameInput.value.trim();
  const count = parseInt(countInput.value, 10);

  if (!name) {
    message.textContent = "Quiz name is required.";
    message.className = "message error";
    return;
  }

  if (isNaN(count) || count <= 0) {
    message.textContent = "Number of questions must be a positive number.";
    message.className = "message error";
    return;
  }

  const groups = container.querySelectorAll(".bubble-group");
  if (groups.length !== count) {
    message.textContent = "Answer is not complete.";
    message.className = "message error";
    return;
  }

  const answerKey = [];
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    const checked = group.querySelector('input[type="radio"]:checked');
    if (!checked || !answerOptions.includes(checked.value)) {
      message.textContent = "Invalid answer";
      message.className = "message error";
      return;
    }
    answerKey.push(checked.value);
  }

  const quiz = {
    id: generateId("quiz"),
    name: name,
    questionCount: count,
    answerKey: answerKey
  };

  addQuiz(quiz);

  message.textContent = "Quiz saved successfully.";
  message.className = "message ok";
  nameInput.value = "";
  countInput.value = 5;
  renderAnswerKeyInputs();
}

document.addEventListener("DOMContentLoaded", function () {
  renderAnswerKeyInputs();
  const countInput = document.getElementById("questionCount");
  const saveButton = document.getElementById("saveQuizButton");

  countInput.addEventListener("change", renderAnswerKeyInputs);
  saveButton.addEventListener("click", handleSaveQuiz);
});
