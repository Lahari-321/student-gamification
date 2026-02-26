/*
  Warnings:

  - You are about to alter the column `mobile` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(15)`.

*/
-- AlterTable
CREATE SEQUENCE user_id_seq;
ALTER TABLE "User" ALTER COLUMN "id" SET DEFAULT nextval('user_id_seq'),
ALTER COLUMN "mobile" SET DATA TYPE VARCHAR(15);
ALTER SEQUENCE user_id_seq OWNED BY "User"."id";
