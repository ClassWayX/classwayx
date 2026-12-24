-- CreateTable
CREATE TABLE "SharedLink" (
    "linkId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "disabledAt" TIMESTAMP(3),

    CONSTRAINT "SharedLink_pkey" PRIMARY KEY ("linkId")
);

-- CreateIndex
CREATE UNIQUE INDEX "SharedLink_active_userId_key" ON "SharedLink"("userId") WHERE ("disabledAt" IS NULL);
