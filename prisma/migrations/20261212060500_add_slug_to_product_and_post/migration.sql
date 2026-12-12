-- AlterTable
ALTER TABLE "Post" ADD COLUMN "slug" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "slug" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Post_slug_key" ON "Post"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
