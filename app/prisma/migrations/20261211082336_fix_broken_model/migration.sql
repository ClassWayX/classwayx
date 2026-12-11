/*
  Warnings:

  - You are about to drop the `_ClusterToTransaction` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_ClusterToTransaction" DROP CONSTRAINT "_ClusterToTransaction_A_fkey";

-- DropForeignKey
ALTER TABLE "_ClusterToTransaction" DROP CONSTRAINT "_ClusterToTransaction_B_fkey";

-- DropTable
DROP TABLE "_ClusterToTransaction";
