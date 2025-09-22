/*
  Warnings:

  - The values [MODERATOR] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `Leave_Credit` on the `Balances` table. All the data in the column will be lost.
  - You are about to drop the column `WFH_Credit` on the `Balances` table. All the data in the column will be lost.
  - You are about to drop the column `moderator` on the `Leave` table. All the data in the column will be lost.
  - You are about to drop the column `moderatorNote` on the `Leave` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('USER', 'ADMIN', 'MANAGER');
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "Role_old";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';
COMMIT;

-- AlterTable
ALTER TABLE "Balances" DROP COLUMN "Leave_Total",
DROP COLUMN "WFH_Total",
ADD COLUMN     "Leave_Total" INTEGER DEFAULT 0,
ADD COLUMN     "WFH_Total" INTEGER DEFAULT 0;

-- AlterTable
ALTER TABLE "Leave" DROP COLUMN "Manager",
DROP COLUMN "ManagerNote",
ADD COLUMN     "manager" TEXT,
ADD COLUMN     "managerNote" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "assignedManagerId" TEXT;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_assignedManagerId_fkey" FOREIGN KEY ("assignedManagerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
