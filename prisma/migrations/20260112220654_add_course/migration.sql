-- CreateEnum
CREATE TYPE "CourseType" AS ENUM ('INFORMATICA', 'CONSTRUCAO_CIVIL', 'DESENHO_PROJETISTA', 'ELETRECIDADE', 'ENERGIA_RENOVAVEL', 'TELECOMUNICACOES', 'MAQUINAS_E_MOTORES', 'MANUTENCAO_DE_MAQUINA');

-- AlterTable
ALTER TABLE "class_rooms" ADD COLUMN     "courseId" TEXT;

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL,
    "type" "CourseType" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Course_type_key" ON "Course"("type");

-- AddForeignKey
ALTER TABLE "class_rooms" ADD CONSTRAINT "class_rooms_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;
