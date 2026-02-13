/*
  Warnings:

  - The values [PHYSICAL_ROOM,ACADEMIC_CLASS] on the enum `RoomType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `building` on the `rooms` table. All the data in the column will be lost.
  - You are about to drop the column `category` on the `rooms` table. All the data in the column will be lost.
  - You are about to drop the column `photos` on the `rooms` table. All the data in the column will be lost.
  - You are about to drop the column `resources` on the `rooms` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "RoomType_new" AS ENUM ('NORMAL', 'LABORATORY');
ALTER TABLE "rooms" ALTER COLUMN "type" TYPE "RoomType_new" USING ("type"::text::"RoomType_new");
ALTER TYPE "RoomType" RENAME TO "RoomType_old";
ALTER TYPE "RoomType_new" RENAME TO "RoomType";
DROP TYPE "public"."RoomType_old";
COMMIT;

-- AlterTable
ALTER TABLE "rooms" DROP COLUMN "building",
DROP COLUMN "category",
DROP COLUMN "photos",
DROP COLUMN "resources",
ADD COLUMN     "block" TEXT,
ALTER COLUMN "capacity" SET DEFAULT 30;
