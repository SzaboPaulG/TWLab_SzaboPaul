import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const teacherEmail = "teacher@example.com";
  const studentEmail = "student@example.com";

  const teacherPass = await bcrypt.hash("teacher123", 10);
  const studentPass = await bcrypt.hash("student123", 10);

  await prisma.user.upsert({
    where: { email: teacherEmail },
    update: {},
    create: { email: teacherEmail, name: "Demo Teacher", passwordHash: teacherPass, role: "TEACHER" }
  });

  await prisma.user.upsert({
    where: { email: studentEmail },
    update: {},
    create: { email: studentEmail, name: "Demo Student", passwordHash: studentPass, role: "STUDENT" }
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
