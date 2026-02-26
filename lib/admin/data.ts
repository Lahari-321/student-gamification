import { prisma } from "@/lib/prisma";

/* ---------------- USERS ---------------- */

export async function fetchUserById(userId: number, schoolId: number) {
  return await prisma.user.findUnique({
    where: {
      id_school_id: {
        id: userId,
        school_id: schoolId,
      },
    },
  });
}

export async function fetchUsers(schoolId: number) {
  return await prisma.user.findMany({
    where: { school_id: schoolId },
    orderBy: { name: "asc" },
  });
}

/* ---------------- SCHOOL ---------------- */

export async function fetchSchool(schoolId: number) {
  return await prisma.school.findUnique({
    where: { id: schoolId },
  });
}

/* ---------------- SUBJECTS ---------------- */

export async function fetchSubjects(schoolId: number) {
  return await prisma.subject.findMany({
    where: {
      is_active: true,
      school_subjects: {
        some: {
          school_id: schoolId,
          is_enabled: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

/* ---------------- CLASSES ---------------- */

export async function fetchClasses() {
  return await prisma.class.findMany({
    orderBy: { id: "asc" },
  });
}

/* ---------------- CLASS SUBJECTS ---------------- */

export async function fetchClassSubjects() {
  const data = await prisma.classSubject.findMany({
    include: {
      class: true,
      subject: true,
    },
  });

  return data.map((cs) => ({
    id: cs.id,
    classId: cs.class_id,
    subjectId: cs.subject_id,
    class: cs.class,
    subject: cs.subject,
  }));
}

/* ---------------- USER SUBJECTS ---------------- */

export async function fetchUserSubjects(userId: number, schoolId: number) {
  return await prisma.userSubject.findMany({
    where: {
      user_id: userId,
      school_id: schoolId,
    },
  });
}
