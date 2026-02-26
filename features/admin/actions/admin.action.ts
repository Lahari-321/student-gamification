"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Role } from "@/app/generated/prisma/enums";
import bcrypt from "bcryptjs";
import { logger } from "@/lib/logger";

/* =========================================================
   UPDATE USER SUBJECTS
========================================================= */

export async function updateUserSubjects(
  userId: number,
  schoolId: number,
  classSubjectIds: number[],
) {
  try {
    await prisma.$transaction([
      prisma.userSubject.deleteMany({
        where: {
          user_id: userId,
          school_id: schoolId,
        },
      }),
      ...(classSubjectIds.length > 0
        ? [
            prisma.userSubject.createMany({
              data: classSubjectIds.map((id) => ({
                user_id: userId,
                school_id: schoolId,
                class_subject_id: id,
              })),
            }),
          ]
        : []),
    ]);

    revalidatePath(`/admin/users/${userId}`);
    return { success: true };
  } catch (error) {
    logger.error(`Failed to update subjects: ${error}`);
    return { success: false };
  }
}

/* =========================================================
   CREATE USER (UPDATED - NO MANUAL ID)
========================================================= */

export type CreateUserState = {
  success: boolean;
  message: string;
  error: string;
  newId?: number;
  name?: string;
  role?: string;
  password?: string;
};

function generateRandom8DigitNumber(): string {
  const min = 10000000;
  const max = 99999999;
  return Math.floor(Math.random() * (max - min + 1)) + min + "";
}

export async function createUser(
  prevState: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  try {
    const name = formData.get("name")?.toString().trim();
    const roleValue = formData.get("role")?.toString();
    const schoolIdStr = formData.get("schoolId")?.toString();
    logger.info(`name ${name}, role ${roleValue}, school ${schoolIdStr}`);

    if (!name || !roleValue || !schoolIdStr) {
      return {
        success: false,
        message: "",
        error: "Missing required fields",
      };
    }

    if (!Object.values(Role).includes(roleValue as Role)) {
      return {
        success: false,
        message: "",
        error: "Invalid role selected",
      };
    }

    const schoolId = Number(schoolIdStr);
    logger.info(schoolId);
    if (!Number.isInteger(schoolId)) {
      return {
        success: false,
        message: "",
        error: "Invalid school ID",
      };
    }
    // Determine the next user ID for the school
    const maxUser = await prisma.user.findFirst({
      where: { school_id: schoolId },
      orderBy: { id: "desc" },
      select: { id: true },
    });

    const newId = (maxUser?.id ?? 0) + 1;
    const password = generateRandom8DigitNumber();
    logger.info(`password : ${password}`);
    const passwordHash = await bcrypt.hash(password, 12);
    logger.info(`Hashed password : ${passwordHash}`);

    const user = await prisma.user.create({
      data: {
        id: newId,
        school_id: schoolId,
        name,
        role: roleValue as Role,
        password_hash: passwordHash,
      },
      select: {
        id: true,
        name: true,
        role: true,
      },
    });

    logger.info(`User created successfully: ${user.id}`);

    revalidatePath("/admin/users");

    return {
      success: true,
      message: "User created successfully",
      error: "",
      newId: user.id,
      name: user.name,
      role: user.role,
      password,
    };
  } catch (error) {
    logger.error(`Failed to create user: ${error}`);

    return {
      success: false,
      message: "",
      error: "Failed to create user",
    };
  }
}

/* =========================================================
   UPDATE USER
========================================================= */

type UpdateUserState = {
  success: boolean;
  error: string;
};

export async function updateUser(
  prevState: UpdateUserState,
  formData: FormData,
): Promise<UpdateUserState> {
  try {
    const idStr = formData.get("id")?.toString();
    const schoolIdStr = formData.get("schoolId")?.toString();
    const name = formData.get("name")?.toString().trim();
    const roleValue = formData.get("role")?.toString();

    if (!idStr || !schoolIdStr || !name || !roleValue) {
      return {
        success: false,
        error: "Missing required fields",
      };
    }

    if (!Object.values(Role).includes(roleValue as Role)) {
      return {
        success: false,
        error: "Invalid role selected",
      };
    }

    const id = Number(idStr);
    const schoolId = Number(schoolIdStr);

    if (!Number.isInteger(id) || !Number.isInteger(schoolId)) {
      return {
        success: false,
        error: "Invalid user or school ID",
      };
    }

    await prisma.user.update({
      where: {
        id_school_id: {
          id,
          school_id: schoolId,
        },
      },
      data: {
        name,
        role: roleValue as Role,
      },
    });

    revalidatePath(`/admin/users/${id}`);
    revalidatePath("/admin/users");

    return {
      success: true,
      error: "",
    };
  } catch (error) {
    logger.error(`Failed to update user: ${error}`);

    return {
      success: false,
      error: "Failed to update user",
    };
  }
}

/* =========================================================
   DELETE USER
========================================================= */

export async function deleteUser(userId: number, schoolId: number) {
  try {
    await prisma.user.delete({
      where: {
        id_school_id: {
          id: userId,
          school_id: schoolId,
        },
      },
    });

    revalidatePath(`/admin/users/${userId}`);
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    logger.error(`Failed to delete user: ${error}`);
    return { success: false, error: "Failed to delete user" };
  }
}
