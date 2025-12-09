let resultsChart = null;

function populateResultsQuizSelect() {
  const select = document.getElementById("quizResultsSelect");
  const quizzes = loadQuizzes();
  quizzes.forEach(function (quiz) {
    const option = document.createElement("option");
    option.value = quiz.id;
    option.textContent = quiz.name + " (" + quiz.questionCount + " questions)";
    select.appendChild(option);
  });

  const preselectId = getQueryParam("quizId");
  if (preselectId) {
    select.value = preselectId;
  }
}

function getScoreClass(percentage) {
  if (percentage >= 80) return "score-badge-high";
  if (percentage >= 60) return "score-badge-mid";
  return "score-badge-low";
}

function handleResultsQuizChange() {
  const select = document.getElementById("quizResultsSelect");
  const card = document.getElementById("resultsCard");
  const tbody = document.getElementById("resultsTableBody");
  const statsLine = document.getElementById("statsLine");
  const chartCanvas = document.getElementById("resultsChart");

  const quizId = select.value;
  const quizzes = loadQuizzes();
  const quiz = quizzes.find(function (q) {
    return q.id === quizId;
  });

  if (!quiz) {
    card.style.display = "none";
    tbody.innerHTML = "";
    statsLine.textContent = "";
    statsLine.className = "message";
    if (resultsChart) {
      resultsChart.destroy();
      resultsChart = null;
    }
    return;
  }

  const allResults = loadResults().filter(function (r) {
    return r.quizId === quizId;
  });

  tbody.innerHTML = "";

  if (allResults.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.textContent = "No results for this quiz yet.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    card.style.display = "block";
    statsLine.textContent = "";
    statsLine.className = "message";
    if (resultsChart) {
      resultsChart.destroy();
      resultsChart = null;
    }
    return;
  }

  let totalPercentage = 0;
  let maxPercentage = 0;

  const labels = [];
  const data = [];

  allResults.forEach(function (result) {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = result.studentName;
    tr.appendChild(nameTd);

    const scoreTd = document.createElement("td");
    scoreTd.textContent = result.score + " / " + quiz.questionCount;
    tr.appendChild(scoreTd);

    const percTd = document.createElement("td");
    percTd.textContent = result.percentage + " %";
    percTd.className = getScoreClass(result.percentage);
    tr.appendChild(percTd);

    totalPercentage += result.percentage;
    if (result.percentage > maxPercentage) {
      maxPercentage = result.percentage;
    }

    labels.push(result.studentName);
    data.push(result.percentage);

    tbody.appendChild(tr);
  });

  const average = Math.round(totalPercentage / allResults.length);

  statsLine.textContent = "Average: " + average + "%, best: " + maxPercentage + "%, students: " + allResults.length;
  statsLine.className = "message ok";
  card.style.display = "block";

  if (resultsChart) {
    resultsChart.destroy();
  }

  resultsChart = new Chart(chartCanvas, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Percentage",
        data: data
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  populateResultsQuizSelect();
  const select = document.getElementById("quizResultsSelect");
  if (select.value) {
    handleResultsQuizChange();
  }
  select.addEventListener("change", handleResultsQuizChange);
});
