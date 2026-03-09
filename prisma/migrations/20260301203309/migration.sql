/*
  Warnings:

  - Added the required column `phone` to the `Customer` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "phone" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "OpeningRule" (
    "id" SERIAL NOT NULL,
    "weekday" "Weekday" NOT NULL,
    "startMin" INTEGER NOT NULL,
    "endMin" INTEGER NOT NULL,

    CONSTRAINT "OpeningRule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OpeningRule_weekday_idx" ON "OpeningRule"("weekday");
