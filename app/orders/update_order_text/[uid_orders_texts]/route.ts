import { getAuthSession } from "@/lib/auth-session";
import { findOwnedCostestimate } from "@/lib/order-detail";
import { prisma } from "@/lib/prisma";
import { errorResponse, parsePositiveId, readJsonObject } from "@/lib/route-utils";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ uid_orders_texts: string }> },
) {
  const session = await getAuthSession();
  if (!session) return errorResponse("Nicht authentifiziert.", 401);

  const uidOrdersText = parsePositiveId((await params).uid_orders_texts);
  if (!uidOrdersText) return errorResponse("Ungültige Text-ID.", 400);

  const body = await readJsonObject(request);
  const content = typeof body?.text === "string" ? body.text : "";
  if (!content.trim()) return errorResponse("Text darf nicht leer sein.", 400);
  if (new TextEncoder().encode(content).length > 65_535)
    return errorResponse("Text ist zu lang.", 400);

  const text = await prisma.ea_orders_texts.findUnique({
    where: { uid_orders_texts: uidOrdersText },
  });
  if (!text?.uid_costestimates)
    return errorResponse("Text nicht gefunden.", 404);

  const costestimate = await findOwnedCostestimate(
    text.uid_costestimates,
    session.userGroup,
  );
  if (!costestimate || costestimate.uid_order !== text.uid_order)
    return errorResponse("Text nicht gefunden.", 404);

  const { count } = await prisma.ea_orders_texts.updateMany({
    where: {
      uid_orders_texts: uidOrdersText,
      uid_order: text.uid_order,
      uid_costestimates: text.uid_costestimates,
    },
    data: { text: content, updated_at: new Date() },
  });
  if (!count) return errorResponse("Text nicht gefunden.", 404);

  return new Response(null, { status: 204 });
}
