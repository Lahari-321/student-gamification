import bcrypt from "bcryptjs";
import { ZodError } from "zod";

import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { Role } from "@/app/generated/prisma/enums"; // ✅ Import Prisma Role

export type LoginSuccess = {
  success: true;
  tokenPayload: {
    userId: number;
    schoolId: number;
    role: Role; //FIXED (not string)
  };
  mustChangePassword: boolean;
};

export type LoginFailure = {
  success: false;
  error: string;
};

export type LoginResult = LoginSuccess | LoginFailure;

export async function loginService(input: unknown): Promise<LoginResult> {
  try {
    const data = loginSchema.parse(input);
    logger.info(`Login attempt for school keyword: ${data.schoolKeyword}`);

    //Validate school
    const school = await prisma.school.findUnique({
      where: { keyword: data.schoolKeyword },
    });

    if (!school || !school.is_active) {
      logger.warn(`Invalid school: ${data.schoolKeyword}`);
      return { success: false, error: "Invalid school" };
    }

    //Validate user (composite key)
    const user = await prisma.user.findUnique({
      where: {
        id_school_id: {
          id: data.userId,
          school_id: school.id,
        },
      },
    });

    if (!user || !user.is_active) {
      logger.warn(`Invalid user: ${data.userId} for school ${data.schoolKeyword}`);
      return { success: false, error: "Invalid user credentials" };
    }

    //Validate password
    const match = await bcrypt.compare(data.password, user.password_hash);

    if (!match) {
      logger.warn(`Invalid password for user ${user.id}`);
      return { success: false, error: "Invalid password" };
    }

    logger.info(`User ${user.id} authenticated successfully`);

    //RETURN ROLE AS PRISMA ENUM
    return {
      success: true,
      tokenPayload: {
        userId: user.id,
        schoolId: school.id,
        role: user.role, // Already Role type
      },
      mustChangePassword: user.must_change_password,
    };
  } catch (err) {
    if (err instanceof ZodError) {
      logger.error(`Login validation error: ${err.issues[0]?.message}`);
      return {
        success: false,
        error: err.issues[0]?.message ?? "Invalid input",
      };
    }

    logger.error(`Login service error: ${err instanceof Error ? err.message : String(err)}`);

    return { success: false, error: "Invalid credentials" };
  }
}
