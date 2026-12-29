import {
  BillingStateError,
  BillingValidationError,
  merchantBillingCsv,
} from "@/admin/billing";
import { getAdminSession } from "@/auth/session";
import { exportMerchantBilling } from "@/server/billing";

export async function GET(request: Request) {
  if (!(await getAdminSession())) {
    return Response.json({ error: "Zugriff verweigert." }, { status: 403 });
  }

  const searchParams = new URL(request.url).searchParams;
  const merchantId = searchParams.get("merchantId") ?? "";
  const month = searchParams.get("month") ?? "";

  try {
    const billing = await exportMerchantBilling(merchantId, month);

    if (!billing) {
      return Response.json({ error: "Händler nicht gefunden." }, { status: 404 });
    }

    return new Response(merchantBillingCsv(billing), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="abrechnung-${billing.merchantSlug}-${billing.month}.csv"`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof BillingValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }

    if (error instanceof BillingStateError) {
      return Response.json({ error: error.message }, { status: 409 });
    }

    return Response.json({ error: "Die Abrechnung konnte nicht exportiert werden." }, { status: 500 });
  }
}
