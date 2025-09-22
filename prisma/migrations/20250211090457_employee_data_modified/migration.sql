/*
  Warnings:

  - You are about to drop the column `JobPosition` on the `Employee` table. All the data in the column will be lost.
  - You are about to drop the column `department` on the `Employee` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "JobPosition",
DROP COLUMN "department";
