/*
  Warnings:

  - You are about to drop the column `BI` on the `students` table. All the data in the column will be lost.
  - You are about to drop the column `parentBI` on the `students` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[bi]` on the table `students` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "students_BI_key";

-- AlterTable
ALTER TABLE "students" DROP COLUMN "BI",
DROP COLUMN "parentBI",
ADD COLUMN     "bi" TEXT,
ADD COLUMN     "parentBi" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "students_bi_key" ON "students"("bi");
