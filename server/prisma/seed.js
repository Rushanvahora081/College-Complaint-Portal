import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@college.edu" },
    update: {},
    create: {
      email: "admin@college.edu",
      passwordHash,
      name: "System Admin",
      role: "ADMIN",
    },
  });

  const helperHash = await bcrypt.hash("helper123", 10);
  await prisma.user.upsert({
    where: { email: "helper@college.edu" },
    update: {},
    create: {
      email: "helper@college.edu",
      passwordHash: helperHash,
      name: "Staff Helper",
      role: "HELPER",
    },
  });

  const studentHash = await bcrypt.hash("student123", 10);
  await prisma.user.upsert({
    where: { email: "student@college.edu" },
    update: {},
    create: {
      email: "student@college.edu",
      passwordHash: studentHash,
      name: "Demo Student",
      role: "STUDENT",
    },
  });

  console.log("Seed OK: admin@college.edu / admin123, helper@college.edu / helper123, student@college.edu / student123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
