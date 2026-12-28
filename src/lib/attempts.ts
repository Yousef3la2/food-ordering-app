import type { PrismaClient } from "@prisma/client";

export const getClientIp = async () => {
  const { headers } = await import("next/headers");
  const list = await headers();
  // Vercel sets x-real-ip itself, so a visitor cannot fake it there
  return list.get("x-real-ip") ?? list.get("x-forwarded-for") ?? "unknown";
};

// Records this attempt, then says whether the key went over its limit.
// Recording first keeps requests sent at the same moment from slipping through.
export const tooManyAttempts = async (
  db: Pick<PrismaClient, "attempt">,
  key: string,
  max: number,
  minutes: number
) => {
  const minutesAgo = (count: number) => new Date(Date.now() - count * 60_000);
  await db.attempt.create({ data: { key } });
  await db.attempt.deleteMany({
    where: { createdAt: { lt: minutesAgo(24 * 60) } },
  });
  const count = await db.attempt.count({
    where: { key, createdAt: { gte: minutesAgo(minutes) } },
  });
  return count > max;
};
