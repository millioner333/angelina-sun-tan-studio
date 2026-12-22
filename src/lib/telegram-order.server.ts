import { createHash, timingSafeEqual, randomInt } from "node:crypto";
import { planOrder, updateSchema, type Outgoing } from "./telegram-order";

export function verifyTelegram(request: Request) {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  if (!token) return false;
  const expected = createHash("sha256").update(`angelina-webhook:${token}`).digest("hex");
  const actual = request.headers.get("X-Telegram-Bot-Api-Secret-Token") ?? "";
  const left = Buffer.from(expected), right = Buffer.from(actual);
  return left.length === right.length && timingSafeEqual(left, right);
}

async function send(message: Outgoing) {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  if (!token) throw new Error("Telegram не настроен");
  let response: Response;
  try {
    response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(message), signal: AbortSignal.timeout(10000) });
  } catch { throw new Error("Telegram временно недоступен"); }
  const result = await response.json() as { ok?: boolean };
  if (!response.ok || !result.ok) throw new Error(`Telegram: сообщение не доставлено (${response.status})`);
}

export async function handleTelegram(request: Request) {
  if (!verifyTelegram(request)) return new Response("Unauthorized", { status: 401 });
  const body = await request.text();
  if (body.length > 20000) return new Response("Too large", { status: 413 });
  let raw: unknown;
  try { raw = JSON.parse(body); } catch { return new Response("Invalid JSON", { status: 400 }); }
  const parsed = updateSchema.safeParse(raw);
  if (!parsed.success) return new Response("Invalid update", { status: 400 });
  const { update_id, message } = parsed.data;
  if (!message || message.chat.type !== "private") return Response.json({ ok: true });
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const check = (error: unknown) => { if (error) throw new Error("Не удалось сохранить этап заявки"); };
  const cutoff = new Date(Date.now() - 86400000).toISOString();
  check((await db.from("telegram_order_sessions").delete().lt("updated_at", cutoff)).error);
  // Undelivered responses are retained for Telegram retries; old delivered metadata is removed.
  check((await db.from("telegram_order_updates").delete().eq("messages", "[]").lt("created_at", cutoff)).error);
  const chat = message.chat.id;
  let committed = false;
  for (let attempt = 0; attempt < 3 && !committed; attempt++) {
    const existing = await db.from("telegram_order_updates").select("update_id").eq("update_id", update_id).maybeSingle();
    check(existing.error);
    if (existing.data) { committed = true; break; }
    const current = await db.from("telegram_order_sessions").select("step,captcha,name,phone,last_update").eq("chat_id", chat).maybeSingle();
    check(current.error);
    const contact = message.contact;
    const text = contact && contact.user_id === message.from?.id ? contact.phone_number : (message.text ?? "");
    const plan = planOrder(chat, text, current.data, randomInt(1, 6), randomInt(1, 6));
    const saved = await db.rpc("commit_telegram_order", { p_update: update_id, p_chat: chat, p_expected: current.data?.last_update ?? -1, p_session: plan.session, p_messages: plan.messages });
    check(saved.error); committed = saved.data === true;
  }
  if (!committed) return new Response("Retry", { status: 503 });
  const now = new Date().toISOString();
  const leased = await db.from("telegram_order_updates").update({ lease_until: new Date(Date.now() + 60000).toISOString() }).eq("update_id", update_id).or(`lease_until.is.null,lease_until.lt.${now}`).select("messages,next_message").maybeSingle();
  check(leased.error);
  if (!leased.data) return new Response("Retry", { status: 503 });
  try {
    const messages = leased.data.messages as unknown as Outgoing[];
    for (let i = leased.data.next_message; i < messages.length; i++) {
      const outgoing = messages[i];
      if (!outgoing) continue;
      await send(outgoing);
      check((await db.from("telegram_order_updates").update({ next_message: i + 1 }).eq("update_id", update_id)).error);
    }
    check((await db.from("telegram_order_updates").update({ messages: [], next_message: 0, lease_until: null }).eq("update_id", update_id)).error);
  } catch {
    await db.from("telegram_order_updates").update({ lease_until: null }).eq("update_id", update_id);
    return new Response("Delivery pending", { status: 503 });
  }
  return Response.json({ ok: true });
}