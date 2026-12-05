import { redirect } from "next/navigation";

import { getAuthSession } from "@/lib/auth-session";
import { prisma } from "@/lib/prisma";

import { FixesTable } from "./fixes-table";

export default async function FixesPage() {
  if (!(await getAuthSession())) {
    redirect("/login?next=/fixes");
  }

  const issues = await prisma.ea_fixes.findMany({
    orderBy: [{ created_at: "desc" }, { uid_fix: "desc" }],
  });

  return <FixesTable issues={issues} />;
}
