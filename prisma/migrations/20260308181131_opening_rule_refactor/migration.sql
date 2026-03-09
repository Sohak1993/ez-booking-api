/*
  Warnings:

  - You are about to drop the column `endMin` on the `OpeningRule` table. All the data in the column will be lost.
  - You are about to drop the column `startMin` on the `OpeningRule` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[weekday]` on the table `OpeningRule` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "OpeningRule" DROP COLUMN "endMin",
DROP COLUMN "startMin",
ADD COLUMN     "breakEndMin" INTEGER,
ADD COLUMN     "breakStartMin" INTEGER,
ADD COLUMN     "dayEndMin" INTEGER,
ADD COLUMN     "dayStartMin" INTEGER,
ADD COLUMN     "isClosed" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "OpeningRule_weekday_key" ON "OpeningRule"("weekday");
