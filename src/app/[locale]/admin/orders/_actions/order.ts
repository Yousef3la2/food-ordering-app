"use server";

import { Pages, Routes } from "@/constants/enums";
import { getCurrentLocale } from "@/lib/getCurrentLocale";
import { db } from "@/lib/prisma";
import { authOptions } from "@/server/auth";
import { UserRole } from "@prisma/client";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

export const setOrderPaid = async (id: string, paid: boolean) => {
  // Anyone can call a server action, so the page's own check is not enough
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== UserRole.ADMIN) {
    throw new Error("Only an admin can update orders");
  }
  await db.order.update({ where: { id }, data: { paid } });
  revalidatePath(
    `/${await getCurrentLocale()}/${Routes.ADMIN}/${Pages.ORDERS}`
  );
};
