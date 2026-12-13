BEGIN;

ALTER TABLE "Transaction" ADD COLUMN "time" TIMESTAMP(3);
UPDATE "Transaction" SET "time" = "createdAt";
ALTER TABLE "Transaction" ALTER COLUMN "time" SET NOT NULL;

ALTER TABLE "Cluster" ADD COLUMN "startTime" TIMESTAMP(3),
ADD COLUMN "endTime" TIMESTAMP(3);

COMMIT;
