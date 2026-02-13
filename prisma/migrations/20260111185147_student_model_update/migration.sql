/*
  Warnings:

  - Added the required column `class` to the `students` table without a default value. This is not possible if the table is not empty.
  - Added the required column `shift` to the `students` table without a default value. This is not possible if the table is not empty.
  - Added the required column `year` to the `students` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "students" ADD COLUMN     "class" TEXT NOT NULL,
ADD COLUMN     "shift" TEXT NOT NULL,
ADD COLUMN     "year" TEXT NOT NULL;
