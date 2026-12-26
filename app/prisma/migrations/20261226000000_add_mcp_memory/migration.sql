CREATE TABLE "McpMemory" (
    "userId" TEXT NOT NULL PRIMARY KEY,
    "version" UUID NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "McpMemory_content_size" CHECK (octet_length("content") <= 16384)
);
