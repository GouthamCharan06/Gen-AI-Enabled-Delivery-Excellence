/*
  Warnings:

  - You are about to drop the column `reportingManagerId` on the `Employee` table. All the data in the column will be lost.
  - Added the required column `skill` to the `Employee` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Employee" DROP COLUMN "reportingManagerId",
ADD COLUMN     "skill" TEXT NOT NULL;
