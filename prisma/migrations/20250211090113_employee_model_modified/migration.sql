/*
  Warnings:

  - You are about to drop the column `manager` on the `Leave` table. All the data in the column will be lost.
  - You are about to drop the column `managerNote` on the `Leave` table. All the data in the column will be lost.
  - Added the required column `reportingManager` to the `Employee` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "reportingManager" TEXT NOT NULL;
ALTER TABLE "Employee" ADD COLUMN     "department" TEXT NOT NULL;
ALTER TABLE "Employee" ADD COLUMN     "JobPosition" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Leave" DROP COLUMN "manager",
DROP COLUMN "managerNote",
ADD COLUMN     "Manager" TEXT,
ADD COLUMN     "ManagerNote" TEXT;
