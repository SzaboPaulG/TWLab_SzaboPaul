const QUIZ_STORAGE_KEY = "qgms_quizzes";
const RESULTS_STORAGE_KEY = "qgms_results";

function loadQuizzes() {
  const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveQuizzes(quizzes) {
  localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizzes));
}

function addQuiz(quiz) {
  const quizzes = loadQuizzes();
  quizzes.push(quiz);
  saveQuizzes(quizzes);
}

function loadResults() {
  const raw = localStorage.getItem(RESULTS_STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveResults(results) {
  localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(results));
}

function addResult(result) {
  const results = loadResults();
  results.push(result);
  saveResults(results);
}

function generateId(prefix) {
  return prefix + "_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}
