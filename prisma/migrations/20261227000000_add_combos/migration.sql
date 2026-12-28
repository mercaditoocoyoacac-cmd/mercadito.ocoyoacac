ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "isCombo" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "CartItem" ADD COLUMN IF NOT EXISTS "comboKey" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CartItem" ADD COLUMN IF NOT EXISTS "comboSelections" JSONB;
DROP INDEX IF EXISTS "CartItem_userId_productId_variantId_weightGrams_key";
CREATE UNIQUE INDEX IF NOT EXISTS "CartItem_userId_productId_variantId_weightGrams_comboKey_key" ON "CartItem"("userId", "productId", "variantId", "weightGrams", "comboKey");

ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "comboSummary" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "comboSelections" JSONB;

CREATE TABLE IF NOT EXISTS "Combo" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Combo_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Combo_productId_key" ON "Combo"("productId");

CREATE TABLE IF NOT EXISTS "ComboStep" (
    "id" TEXT NOT NULL,
    "comboId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ComboStep_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ComboStep_comboId_idx" ON "ComboStep"("comboId");

CREATE TABLE IF NOT EXISTS "ComboOption" (
    "id" TEXT NOT NULL,
    "stepId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "variantId" TEXT,
    "extraCents" INTEGER NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ComboOption_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ComboOption_stepId_idx" ON "ComboOption"("stepId");

ALTER TABLE "Combo" ADD CONSTRAINT "Combo_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ComboStep" ADD CONSTRAINT "ComboStep_comboId_fkey" FOREIGN KEY ("comboId") REFERENCES "Combo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ComboOption" ADD CONSTRAINT "ComboOption_stepId_fkey" FOREIGN KEY ("stepId") REFERENCES "ComboStep"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ComboOption" ADD CONSTRAINT "ComboOption_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ComboOption" ADD CONSTRAINT "ComboOption_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
