-- CreateEnum
CREATE TYPE "ConfirmationEmailStatus" AS ENUM ('PENDING', 'SENDING', 'SENT', 'FAILED');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "checkoutFingerprint" TEXT,
ADD COLUMN     "checkoutKey" TEXT,
ADD COLUMN     "paymentCheckoutUrl" TEXT;

-- CreateTable
CREATE TABLE "OrderConfirmationEmail" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "status" "ConfirmationEmailStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastErrorCode" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrderConfirmationEmail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrderConfirmationEmail_orderId_key" ON "OrderConfirmationEmail"("orderId");

-- CreateIndex
CREATE INDEX "OrderConfirmationEmail_status_updatedAt_idx" ON "OrderConfirmationEmail"("status", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Order_checkoutKey_key" ON "Order"("checkoutKey");

-- AddForeignKey
ALTER TABLE "OrderConfirmationEmail" ADD CONSTRAINT "OrderConfirmationEmail_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
