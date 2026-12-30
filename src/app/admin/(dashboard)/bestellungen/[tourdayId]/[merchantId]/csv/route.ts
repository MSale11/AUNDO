import { pickingListCsv } from "@/admin/picking";
import { getAdminSession } from "@/auth/session";
import { getPickingList } from "@/server/picking";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tourdayId: string; merchantId: string }> },
) {
  if (!(await getAdminSession())) {
    return Response.json({ error: "Zugriff verweigert." }, { status: 403 });
  }

  const { tourdayId, merchantId } = await params;
  const list = await getPickingList(tourdayId, merchantId);

  if (!list) {
    return Response.json({ error: "Kommissionierliste nicht gefunden." }, { status: 404 });
  }

  const date = list.tourDate.toISOString().slice(0, 10);
  return new Response(pickingListCsv(list), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="kommissionierung-${date}-${list.merchantSlug}.csv"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
