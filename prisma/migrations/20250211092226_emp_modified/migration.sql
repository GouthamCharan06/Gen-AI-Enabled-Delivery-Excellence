/*
  Warnings:

  - You are about to drop the column `reportingManager` on the `Employee` table. All the data in the column will be lost.
  - You are about to drop the column `department` on the `User` table. All the data in the column will be lost.
  - Added the required column `JobPosition` to the `Employee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `department` to the `Employee` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "reportingManager",
ADD COLUMN     "JobPosition" TEXT NOT NULL,
ADD COLUMN     "department" TEXT NOT NULL,
ALTER COLUMN "reportingManagerId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "department";
