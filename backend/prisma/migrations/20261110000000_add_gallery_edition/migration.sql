-- AlterTable: optional festival edition for the public Gallery filter (existing rows keep NULL).
-- IF NOT EXISTS keeps this safe if the column was already added to the database by hand.
ALTER TABLE "gallery_items" ADD COLUMN IF NOT EXISTS "edition" VARCHAR(20);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "gallery_items_edition_status_display_order_idx" ON "gallery_items"("edition", "status", "display_order");
