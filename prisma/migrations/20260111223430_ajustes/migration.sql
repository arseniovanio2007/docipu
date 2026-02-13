/*
  Warnings:

  - You are about to drop the column `class` on the `students` table. All the data in the column will be lost.
  - You are about to drop the column `classRoomId` on the `students` table. All the data in the column will be lost.
  - You are about to drop the column `shift` on the `students` table. All the data in the column will be lost.
  - You are about to drop the column `year` on the `students` table. All the data in the column will be lost.
  - Added the required column `shift` to the `enrollments` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "students" DROP CONSTRAINT "students_classRoomId_fkey";

-- AlterTable
ALTER TABLE "enrollments" ADD COLUMN     "shift" "Shift" NOT NULL;

-- AlterTable
ALTER TABLE "students" DROP COLUMN "class",
DROP COLUMN "classRoomId",
DROP COLUMN "shift",
DROP COLUMN "year";
