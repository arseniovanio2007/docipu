/*
  Warnings:

  - You are about to drop the column `type` on the `Course` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `Course` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Course_type_key";

-- AlterTable
ALTER TABLE "Course" DROP COLUMN "type";

-- DropEnum
DROP TYPE "CourseType";

-- CreateIndex
CREATE UNIQUE INDEX "Course_name_key" ON "Course"("name");
