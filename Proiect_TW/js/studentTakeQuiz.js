const opts = ["A", "B", "C", "D"];

function qp(name) {
  const p = new URLSearchParams(window.location.search);
  return p.get(name);
}

function renderBubbles(count) {
  const container = document.getElementById("answersContainer");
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
      input.name = "q-" + i;
      input.id = "q-" + i + "-" + o;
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
    const checked = document.querySelector('input[name="q-' + i + '"]:checked');
    answers.push(checked ? checked.value : "A");
  }
  return answers;
}

document.addEventListener("DOMContentLoaded", async function () {
  await requireAuth("STUDENT");
  const quizId = Number(qp("quizId"));
  const msg = document.getElementById("msg");

  if (!quizId) {
    msg.textContent = "Missing quiz.";
    msg.className = "message error";
    return;
  }

  try {
    const data = await apiGet("/api/student/quizzes/" + quizId);
    document.getElementById("title").textContent = data.quiz.title;
    renderBubbles(data.quiz.questionCount);

    document.getElementById("submitBtn").addEventListener("click", async function () {
      msg.textContent = "";
      msg.className = "message";
      try {
        const answers = collectAnswers(data.quiz.questionCount);
        await apiPost("/api/student/quizzes/" + quizId + "/submit", { answers });
        msg.textContent = "Submitted.";
        msg.className = "message ok";
      } catch (e) {
        msg.textContent = "Submit failed.";
        msg.className = "message error";
      }
    });
  } catch (e) {
    msg.textContent = "Failed to load quiz.";
    msg.className = "message error";
  }
});
