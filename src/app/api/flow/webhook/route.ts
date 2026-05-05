import { addDays } from "date-fns";
import { NextResponse } from "next/server";
import { getFlowPaymentStatus, mapFlowStatus } from "@/lib/payments/flow";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const formData = await request.formData();
  const token = String(formData.get("token") ?? "");

  if (!token) {
    return new NextResponse("missing token", { status: 400 });
  }

  try {
    const statusResponse = await getFlowPaymentStatus(token);
    const mappedStatus = mapFlowStatus(statusResponse.status);
    const paymentId = statusResponse.commerceOrder.replace("pay_", "");

    const { data: payment } = await supabaseAdmin
      .from("payments")
      .select("id, user_id, payment_type, metadata, amount")
      .eq("id", paymentId)
      .maybeSingle();

    if (!payment) {
      return new NextResponse("payment not found", { status: 404 });
    }

    await supabaseAdmin
      .from("payments")
      .update({ status: mappedStatus, flow_payment_id: String(statusResponse.flowOrder) })
      .eq("id", payment.id);

    if (mappedStatus !== "paid") {
      return new NextResponse("ok", { status: 200 });
    }

    if (payment.payment_type === "subscription") {
      const startDate = new Date();
      const endDate = addDays(startDate, 30);

      await supabaseAdmin.from("subscriptions").insert({
        user_id: payment.user_id,
        status: "active",
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        amount: payment.amount,
        flow_payment_id: String(statusResponse.flowOrder),
      });

      await supabaseAdmin
        .from("profiles")
        .update({ role: "subscriber" })
        .eq("user_id", payment.user_id)
        .in("role", ["user"]);
    }

    if (payment.payment_type === "purchase") {
      const postId = String((payment.metadata as Record<string, unknown>)?.post_id ?? "");
      if (postId) {
        await supabaseAdmin
          .from("purchases")
          .update({ status: "paid", flow_payment_id: String(statusResponse.flowOrder) })
          .eq("user_id", payment.user_id)
          .eq("post_id", postId);
      }
    }

    if (payment.payment_type === "donation") {
      const metadata = payment.metadata as Record<string, unknown>;
      const postId = typeof metadata.post_id === "string" ? metadata.post_id : null;
      const message = typeof metadata.message === "string" ? metadata.message : null;

      await supabaseAdmin.from("donations").insert({
        user_id: payment.user_id,
        post_id: postId,
        amount: payment.amount,
        message,
        flow_payment_id: String(statusResponse.flowOrder),
      });
    }

    return new NextResponse("ok", { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "webhook error";
    return new NextResponse(message, { status: 500 });
  }
}
