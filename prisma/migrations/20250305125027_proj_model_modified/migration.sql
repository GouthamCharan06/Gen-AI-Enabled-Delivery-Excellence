/*
  Warnings:

  - Added the required column `businessUnit` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customerId` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customerName` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `projectStatus` to the `Project` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "businessUnit" TEXT NOT NULL,
ADD COLUMN     "businessUnitDescription" TEXT,
ADD COLUMN     "contractType" TEXT,
ADD COLUMN     "customerId" INTEGER NOT NULL,
ADD COLUMN     "customerName" TEXT NOT NULL,
ADD COLUMN     "deliveryOwnership" TEXT,
ADD COLUMN     "deliveryType" TEXT,
ADD COLUMN     "offshoreFteCount" INTEGER,
ADD COLUMN     "onsiteFteCount" INTEGER,
ADD COLUMN     "peakTeamSize" INTEGER,
ADD COLUMN     "projectClosedDate" TIMESTAMP(3),
ADD COLUMN     "projectCriticality" TEXT,
ADD COLUMN     "projectHeadCount" INTEGER,
ADD COLUMN     "projectMainTypeDesc" TEXT,
ADD COLUMN     "projectStatus" TEXT NOT NULL,
ADD COLUMN     "projectSubTypeDesc" TEXT,
ADD COLUMN     "sowSignedDate" TIMESTAMP(3),
ADD COLUMN     "totActiveFteCnt" INTEGER;
