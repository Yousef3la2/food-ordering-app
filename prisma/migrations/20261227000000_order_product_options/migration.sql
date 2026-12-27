-- AlterTable
ALTER TABLE "OrderProduct" ADD COLUMN     "dough" "DoughTypes",
ADD COLUMN     "extras" "ExtraIngredients"[],
ADD COLUMN     "size" "ProductSizes",
ADD COLUMN     "unitPrice" DOUBLE PRECISION;
