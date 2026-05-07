/*
  Warnings:

  - You are about to drop the column `descrirption` on the `Product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Product" DROP COLUMN "descrirption",
ADD COLUMN     "description" TEXT;
