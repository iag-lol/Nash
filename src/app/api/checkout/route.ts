import { NextResponse } from "next/server";
import { z } from "zod";
import { publicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createFlowPayment } from "@/lib/payments/flow";

const payloadSchema = z.object({
  type: z.enum(["subscription", "purchase", "donation"]),
  postId: z.string().uuid().optional(),
  amount: z.number().int().positive().optional(),
  message: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  try {
    const body = payloadSchema.parse(await request.json());
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const [{ data: creator }, { data: profile }] = await Promise.all([
      supabaseAdmin
        .from("creator_profile")
        .select("subscription_price")
        .limit(1)
        .maybeSingle(),
      supabaseAdmin.from("profiles").select("full_name").eq("user_id", user.id).maybeSingle(),
    ]);

    let amount = body.amount ?? 0;
    let subject = "";

    if (body.type === "subscription") {
      amount = body.amount ?? creator?.subscription_price ?? 9990;
      subject = "Suscripción mensual Maison Privée";
    }

    if (body.type === "purchase") {
      if (!body.postId) {
        return NextResponse.json({ error: "postId es requerido" }, { status: 400 });
      }

      const { data: post } = await supabaseAdmin
        .from("posts")
        .select("title, price")
        .eq("id", body.postId)
        .maybeSingle();

      if (!post || !post.price) {
        return NextResponse.json({ error: "Publicación no disponible para compra" }, { status: 400 });
      }

      amount = body.amount ?? post.price;
      subject = `Compra publicación: ${post.title}`;
    }

    if (body.type === "donation") {
      if (!amount || amount < 1000) {
        return NextResponse.json({ error: "Monto mínimo CLP 1000" }, { status: 400 });
      }
      subject = "Donación a creadora";
    }

    const { data: payment, error: paymentError } = await supabaseAdmin
      .from("payments")
      .insert({
        user_id: user.id,
        payment_type: body.type,
        status: "pending",
        amount,
        metadata: {
          post_id: body.postId,
          message: body.message,
        },
      })
      .select("id")
      .single();

    if (paymentError || !payment) {
      return NextResponse.json({ error: "No se pudo crear el pago" }, { status: 500 });
    }

    if (body.type === "purchase" && body.postId) {
      await supabaseAdmin.from("purchases").upsert(
        {
          user_id: user.id,
          post_id: body.postId,
          amount,
          status: "pending",
        },
        { onConflict: "user_id,post_id" },
      );
    }

    const commerceOrder = `pay_${payment.id}`;
    const flow = await createFlowPayment({
      commerceOrder,
      subject,
      amount,
      email: user.email ?? "cliente@maisonprivee.com",
      urlConfirmation: `${publicEnv.NEXT_PUBLIC_APP_URL}/api/flow/webhook`,
      urlReturn: `${publicEnv.NEXT_PUBLIC_APP_URL}/payment/success?paymentId=${payment.id}`,
      optional: JSON.stringify({
        paymentId: payment.id,
        userId: user.id,
        fullName: profile?.full_name,
      }),
    });

    await supabaseAdmin
      .from("payments")
      .update({ flow_payment_id: String(flow.flowOrder) })
      .eq("id", payment.id);

    return NextResponse.json({
      redirectUrl: `${flow.url}?token=${flow.token}`,
      paymentId: payment.id,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
