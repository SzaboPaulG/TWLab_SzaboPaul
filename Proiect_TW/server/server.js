import express from "express";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();
const app = express();


function parseJsonField(value) {
  try { return JSON.parse(value); } catch { return null; }
}

function stringifyJsonField(value) {
  return JSON.stringify(value);
}


const SESSION_SECRET = process.env.SESSION_SECRET || "dev_secret_change_me";

app.use(express.json({ limit: "1mb" }));
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax" }
}));

const publicRoot = path.join(__dirname, "..");
app.use(express.static(publicRoot));

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "unauthorized" });
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user) return res.status(401).json({ error: "unauthorized" });
    if (req.session.user.role !== role) return res.status(403).json({ error: "forbidden" });
    next();
  };
}

app.get("/", (req, res) => {
  res.redirect("/html/login.html");
});

app.get("/api/auth/me", (req, res) => {
  res.json({ user: req.session.user || null });
});

app.post("/api/auth/register", async (req, res) => {
  const { email, password, name, role } = req.body || {};
  if (!email || !password || !name || (role !== "TEACHER" && role !== "STUDENT")) {
    return res.status(400).json({ error: "invalid_input" });
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "email_taken" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, name, role, passwordHash } });

  req.session.user = { id: user.id, email: user.email, name: user.name, role: user.role };
  res.json({ ok: true, user: req.session.user });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "invalid_input" });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "invalid_credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "invalid_credentials" });

  req.session.user = { id: user.id, email: user.email, name: user.name, role: user.role };
  res.json({ ok: true, user: req.session.user });
});

app.post("/api/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.get("/api/teacher/quizzes", requireRole("TEACHER"), async (req, res) => {
  const quizzes = await prisma.quiz.findMany({
    where: { teacherId: req.session.user.id },
    orderBy: { createdAt: "desc" }
  });
  res.json({ quizzes });
});

app.post("/api/teacher/quizzes", requireRole("TEACHER"), async (req, res) => {
  const { title, questionCount, answerKey } = req.body || {};
  if (!title || !Number.isInteger(questionCount) || questionCount <= 0 || !Array.isArray(answerKey) || answerKey.length !== questionCount) {
    return res.status(400).json({ error: "invalid_input" });
  }

  const quiz = await prisma.quiz.create({
    data: {
      title,
      questionCount,
      answerKey: stringifyJsonField(answerKey),
      teacherId: req.session.user.id
    }
  });

  res.json({ quiz });
});

app.get("/api/teacher/students", requireRole("TEACHER"), async (req, res) => {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" }
  });
  res.json({ students });
});

app.get("/api/teacher/quizzes/:quizId/results", requireRole("TEACHER"), async (req, res) => {
  const quizId = Number(req.params.quizId);
  const quiz = await prisma.quiz.findFirst({ where: { id: quizId, teacherId: req.session.user.id } });
  if (!quiz) return res.status(404).json({ error: "not_found" });

  const attempts = await prisma.attempt.findMany({
    where: { quizId },
    include: { student: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "desc" }
  });

  res.json({ quiz, attempts });
});

app.post("/api/teacher/quizzes/:quizId/grade", requireRole("TEACHER"), async (req, res) => {
  const quizId = Number(req.params.quizId);
  const { studentId, answers } = req.body || {};
  if (!Number.isInteger(studentId) || !Array.isArray(answers)) return res.status(400).json({ error: "invalid_input" });

  const quiz = await prisma.quiz.findFirst({ where: { id: quizId, teacherId: req.session.user.id } });
  if (!quiz) return res.status(404).json({ error: "not_found" });

  if (answers.length !== quiz.questionCount) return res.status(400).json({ error: "invalid_answers" });

  const student = await prisma.user.findFirst({ where: { id: studentId, role: "STUDENT" } });
  if (!student) return res.status(404).json({ error: "student_not_found" });

  let score = 0;
  const key = parseJsonField(quiz.answerKey) || [];
  for (let i = 0; i < quiz.questionCount; i++) {
    if (answers[i] === key[i]) score++;
  }
  const percentage = quiz.questionCount > 0 ? Math.round((score / quiz.questionCount) * 100) : 0;

  const attempt = await prisma.attempt.create({
    data: {
      quizId,
      studentId,
      answers: stringifyJsonField(answers),
      score,
      percentage
    }
  });

  res.json({ attempt });
});

app.get("/api/student/quizzes", requireRole("STUDENT"), async (req, res) => {
  const quizzes = await prisma.quiz.findMany({
    select: { id: true, title: true, questionCount: true, createdAt: true },
    orderBy: { createdAt: "desc" }
  });
  res.json({ quizzes });
});

app.get("/api/student/quizzes/:quizId", requireRole("STUDENT"), async (req, res) => {
  const quizId = Number(req.params.quizId);
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    select: { id: true, title: true, questionCount: true }
  });
  if (!quiz) return res.status(404).json({ error: "not_found" });
  res.json({ quiz });
});

app.post("/api/student/quizzes/:quizId/submit", requireRole("STUDENT"), async (req, res) => {
  const quizId = Number(req.params.quizId);
  const { answers } = req.body || {};
  if (!Array.isArray(answers)) return res.status(400).json({ error: "invalid_input" });

  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) return res.status(404).json({ error: "not_found" });
  if (answers.length !== quiz.questionCount) return res.status(400).json({ error: "invalid_answers" });

  let score = 0;
  const key = parseJsonField(quiz.answerKey) || [];
  for (let i = 0; i < quiz.questionCount; i++) {
    if (answers[i] === key[i]) score++;
  }
  const percentage = quiz.questionCount > 0 ? Math.round((score / quiz.questionCount) * 100) : 0;

  const attempt = await prisma.attempt.create({
    data: {
      quizId,
      studentId: req.session.user.id,
      answers: stringifyJsonField(answers),
      score,
      percentage
    }
  });

  res.json({ attempt });
});

app.get("/api/student/results", requireRole("STUDENT"), async (req, res) => {
  const attempts = await prisma.attempt.findMany({
    where: { studentId: req.session.user.id },
    include: { quiz: { select: { id: true, title: true, questionCount: true } } },
    orderBy: { createdAt: "desc" }
  });
  res.json({ attempts });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});
