BEGIN;

ALTER TABLE "SharedLink" RENAME COLUMN "disabledAt" TO "deletedAt";

ALTER TABLE "SharedLink" ADD COLUMN "id" TEXT;
UPDATE "SharedLink" SET "id" = gen_random_uuid()::text;
ALTER TABLE "SharedLink" ALTER COLUMN "id" SET NOT NULL;

CREATE UNIQUE INDEX "SharedLink_linkId_key" ON "SharedLink"("linkId");

ALTER TABLE "SharedLink" DROP CONSTRAINT "SharedLink_pkey",
ADD CONSTRAINT "SharedLink_pkey" PRIMARY KEY ("id");

COMMIT;
