/*
  Warnings:

  - Added the required column `Shift` to the `Employee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `WorkType` to the `Employee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `employeeType` to the `Employee` table without a default value. This is not possible if the table is not empty.
  - Added the required column `jobRole` to the `Employee` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "Shift" TEXT NOT NULL,
ADD COLUMN     "WorkType" TEXT NOT NULL,
ADD COLUMN     "employeeType" TEXT NOT NULL,
ADD COLUMN     "jobRole" TEXT NOT NULL;
