import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getPrisma } from "@/lib/prisma";
import { getActiveSharedLinkId } from "./getActiveSharedLinkId";
import { setDataSharing } from "./setDataSharing";

vi.mock("server-only", () => ({}));

// Run against a migrated, disposable PostgreSQL database with the app schema.
const databaseUrl = process.env.SHARE_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)("shared links", () => {
  const userId = randomUUID();
  const otherUserId = randomUUID();

  beforeAll(() => {
    vi.stubEnv("APP_USER_DATABASE_URL", databaseUrl!);
  });

  afterAll(async () => {
    const prisma = getPrisma();
    await prisma.sharedLink.deleteMany({ where: { userId: { in: [userId, otherUserId] } } });
    await prisma.$disconnect();
    vi.unstubAllEnvs();
  });

  it("issues one active link, permanently disables it, and generates a new ID when reopened", async () => {
    expect(await getActiveSharedLinkId(userId)).toBeNull();
    expect(await setDataSharing({
      userId,
      isShared: false,
    })).toBeNull();

    const issued = await Promise.all([
      setDataSharing({
        userId,
        isShared: true,
      }),
      setDataSharing({
        userId,
        isShared: true,
      }),
    ]);
    const [firstLink] = issued;
    expect(firstLink).toMatch(/^[A-Za-z0-9_-]{12}$/);
    expect(issued).toEqual([firstLink, firstLink]);
    expect(await getActiveSharedLinkId(userId)).toBe(firstLink);

    const otherLink = await setDataSharing({
      userId: otherUserId,
      isShared: true,
    });
    expect(await setDataSharing({
      userId,
      isShared: false,
    })).toBeNull();
    expect(await getActiveSharedLinkId(userId)).toBeNull();
    expect(await getActiveSharedLinkId(otherUserId)).toBe(otherLink);

    const firstRecord = await getPrisma().sharedLink.findUniqueOrThrow({ where: { linkId: firstLink! } });
    expect(firstRecord.id).not.toBe(firstLink);
    expect(firstRecord.deletedAt).toBeInstanceOf(Date);

    await expect(getPrisma().sharedLink.create({
      data: {
        linkId: firstLink!,
        userId,
      },
    })).rejects.toMatchObject({ code: "P2002" });

    const newLink = await setDataSharing({
      userId,
      isShared: true,
    });
    expect(newLink).toMatch(/^[A-Za-z0-9_-]{12}$/);
    expect(newLink).not.toBe(firstLink);
    expect(await getActiveSharedLinkId(userId)).toBe(newLink);

    const records = await getPrisma().sharedLink.findMany({ where: { userId } });
    expect(records).toHaveLength(2);
    expect(records.find((record) => record.linkId === firstLink)?.deletedAt).toEqual(firstRecord.deletedAt);
    expect(records.find((record) => record.linkId === newLink)?.deletedAt).toBeNull();
    expect(records.find((record) => record.linkId === newLink)?.id).not.toBe(firstRecord.id);
  });
});
