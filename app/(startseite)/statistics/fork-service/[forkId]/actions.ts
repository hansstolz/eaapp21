"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ForkServiceStatus } from "@/generated/prisma/enums";
import { getAuthSession } from "@/lib/auth-session";
import { prisma } from "@/lib/prisma";
import { parsePositiveId } from "@/lib/route-utils";

type SaveResult = { error?: string; saved?: boolean };
const serviceStatusSchema = z.union([z.literal(""), z.enum(ForkServiceStatus)]);
const serviceRequestDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export async function saveForkServiceStatus(
  forkId: number,
  _previous: SaveResult,
  formData: FormData,
): Promise<SaveResult> {
  const session = await getAuthSession();
  if (!session) redirect("/login");

  const status = serviceStatusSchema.safeParse(formData.get("serviceStatus"));
  if (!parsePositiveId(forkId) || !status.success) {
    return { error: "Ungültiger Servicestatus." };
  }

  try {
    const result = await prisma.ea_forks.updateMany({
      where: { uid_fork: forkId, user_group: session.userGroup },
      data: {
        service_status: status.data || null,
        ...(status.data === ForkServiceStatus.MAIL_SEND && {
          service_request: new Date(`${serviceRequestDate.format(new Date())}T00:00:00Z`),
        }),
      },
    });
    if (result.count === 0) return { error: "Gabel nicht gefunden." };
  } catch {
    return { error: "Der Servicestatus konnte nicht gespeichert werden." };
  }

  revalidatePath("/statistics/fork-service");
  revalidatePath(`/statistics/fork-service/${forkId}`);
  return { saved: true };
}
