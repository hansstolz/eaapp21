import { getAuthSession } from "@/lib/auth-session";
import { prisma } from "@/lib/prisma";
import { errorResponse, parsePositiveId } from "@/lib/route-utils";

export async function GET(request: Request) {
  const session = await getAuthSession();
  if (!session) return errorResponse("Nicht authentifiziert.", 401);
  const orderNo = parsePositiveId(new URL(request.url).searchParams.get("order_no"));
  if (!orderNo) return errorResponse("Ungültige Auftragsnummer.", 400);
  const documents = await prisma.ea_documents.findMany({
    where: { order_no: orderNo, user_group: session.userGroup },
    select: {
      uid_document: true, doc_date: true, doc_type: true,
      doc_name: true, sent_by: true,
    },
    orderBy: [{ doc_date: "desc" }, { uid_document: "desc" }],
  });
  const seenTypes = new Set<string>();
  const latestDocuments = documents.filter((document) => {
    const type = document.doc_type?.trim().toLowerCase();
    if (!type) return true;
    if (seenTypes.has(type)) return false;
    seenTypes.add(type);
    return true;
  }).map((document) => {
    const parts = document.doc_name?.split("_") ?? [];
    const filename = document.doc_name ?? "";
    const docNo = /^\d+(?:_[a-z0-9-]+)*\.pdf$/i.test(filename)
      ? filename.replace(/\.pdf$/i, "").replace(/_/g, " ")
      : `${parts[1] ?? ""} ${parts[2] ?? ""}`.trim();
    const displayNo = document.doc_type?.trim().toLowerCase() === "payments"
      ? docNo.replace(/^(\d+)\s+payments(?=\s|$)/i, "$1")
      : docNo;
    return { ...document, doc_no: displayNo };
  });
  const costestimateDocument = latestDocuments.find(
    (document) => document.doc_type?.trim().toLowerCase() === "costestimate",
  );
  const costestimateNo = parsePositiveId(costestimateDocument?.doc_no.match(/^\d+(?=\s|$)/)?.[0]);
  const order = costestimateNo ? await prisma.ea_orders.findFirst({
    where: { order_no: orderNo, user_group: session.userGroup },
    select: { uid_order: true },
  }) : null;
  const confirmed = order && costestimateNo ? await prisma.ea_orders_costestimates.findFirst({
    where: {
      uid_order: order.uid_order,
      costestimate_no: costestimateNo,
      costestimate_confirm_check: 1,
    },
    select: { uid_costestimates: true },
  }) : null;
  return Response.json(latestDocuments.map((document) => ({
    ...document,
    confirmed: Boolean(confirmed && document === costestimateDocument),
  })), { headers: { "Cache-Control": "no-store" } });
}
