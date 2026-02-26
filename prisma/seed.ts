import { PrismaClient } from "@/app/generated/prisma/client";
import { Role } from "@/app/generated/prisma/enums";
import { logger } from "@/lib/logger";

import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  logger.info("🌱 Seeding started...");

  // =========================
  // 1️⃣ Create School
  // =========================
  const school = await prisma.school.upsert({
    where: { keyword: "demo-high-school" },
    update: {},
    create: {
      keyword: "demo-high-school",
      name: "Demo High School",
    },
  });

  const schoolId = school.id;

  // =========================
  // 2️⃣ Create Classes (6–10)
  // =========================
  const classNames = ["6th", "7th", "8th", "9th", "10th"];

  for (let i = 0; i < classNames.length; i++) {
    await prisma.class.upsert({
      where: { id: i + 6 },
      update: {},
      create: {
        id: i + 6,
        name: classNames[i],
      },
    });
  }

  // =========================
  // 3️⃣ Create Subjects
  // =========================
  const subjectNames = ["Math", "Science", "Social"];
  const subjects = [];

  for (const name of subjectNames) {
    const subject = await prisma.subject.create({
      data: { name },
    });
    subjects.push(subject);
  }

  // =========================
  // 4️⃣ Enable Subjects for School
  // =========================
  for (const subject of subjects) {
    await prisma.schoolSubject.upsert({
      where: {
        school_id_subject_id: {
          school_id: schoolId,
          subject_id: subject.id,
        },
      },
      update: {},
      create: {
        school_id: schoolId,
        subject_id: subject.id,
      },
    });
  }

  // =========================
  // 5️⃣ Map Subjects to Classes
  // =========================
  const classes = await prisma.class.findMany();

  for (const cls of classes) {
    for (const subject of subjects) {
      await prisma.classSubject.create({
        data: {
          class_id: cls.id,
          subject_id: subject.id,
        },
      });
    }
  }

  //admin default password is - Pwd@123
  await prisma.user.upsert({
    where: {
      id_school_id: {
        id: 1,
        school_id: schoolId,
      },
    },
    update: {},
    create: {
      id: 1,
      school_id: schoolId,
      name: "Admin",
      role: Role.admin,
      password_hash: "$2b$12$FQwpeSj3zcQda2ndfdVu9u42UzcmBIWSnVyljP.tydQJoUgdcHSny",
    },
  });

  // Student default password is - Pwd@123
  await prisma.user.upsert({
    where: {
      id_school_id: {
        id: 2,
        school_id: schoolId,
      },
    },
    update: {
      password_hash: "$2b$12$8SrIWqigO3Pf9LHGK7Yf7OVp6m3E20tsVTSBjGCJSOt3W3poN.oIS",
    },
    create: {
      id: 2,
      school_id: schoolId,
      name: "Student Test",
      role: Role.student,
      password_hash: "$2b$12$8SrIWqigO3Pf9LHGK7Yf7OVp6m3E20tsVTSBjGCJSOt3W3poN.oIS",
    },
  });

  // =========================
  // 6️⃣ Seed XP rules
  // =========================
  const xpRules = [
    { activity_type: "LOGIN", activity_displayname: "Login", xp_points: 3 },
    { activity_type: "STREAK_LOGIN_3D", activity_displayname: "3-day login streak", xp_points: 10 },
    { activity_type: "REVISION_COMPLETE", activity_displayname: "Revision completed", xp_points: 5 },
    { activity_type: "NEW_TOPIC_COMPLETE", activity_displayname: "New topic completed", xp_points: 3 },
    { activity_type: "ANSWER_CORRECT", activity_displayname: "Correct answer", xp_points: 1 },
    { activity_type: "ANSWER_WRONG", activity_displayname: "Wrong answer", xp_points: -1 },
    { activity_type: "DID_FLASHCARDS", activity_displayname: "Flashcards session", xp_points: 8 },
    { activity_type: "LOGIN_MISSED_7DAYS", activity_displayname: "Missed login 7 days", xp_points: -50 },
  ] as const;

  for (const rule of xpRules) {
    await prisma.xpRule.upsert({
      where: { activity_type: rule.activity_type },
      update: { xp_points: rule.xp_points, activity_displayname: rule.activity_displayname },
      create: rule,
    });
  }
}

main().catch((e) => {
  logger.error(e);
  process.exit(1);
});
