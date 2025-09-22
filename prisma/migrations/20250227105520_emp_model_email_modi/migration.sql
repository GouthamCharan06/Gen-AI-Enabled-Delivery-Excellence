/*
  Warnings:

  - A unique constraint covering the columns `[reportingManagerEmail]` on the table `Employee` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "reportingManagerEmail" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Employee_reportingManagerEmail_key" ON "Employee"("reportingManagerEmail");
