CREATE TYPE "McpScope" AS ENUM ('READ', 'READ_WRITE');

CREATE TABLE "McpApiKey" (
    "userId" TEXT NOT NULL,
    "scope" "McpScope" NOT NULL,
    "keyHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "McpApiKey_pkey" PRIMARY KEY ("userId", "scope")
);

CREATE UNIQUE INDEX "McpApiKey_keyHash_key" ON "McpApiKey"("keyHash");
