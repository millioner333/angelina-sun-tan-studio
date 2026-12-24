import { z } from "zod";

export const OWNER_CHAT = 8619890195;
export const PRIVACY_URL = "https://angelina-sun-tan-studio.lovable.app/privacy";
export const OFFER_URL = "https://angelina-sun-tan-studio.lovable.app/offer";
export const updateSchema = z.object({
  update_id: z.number().int().nonnegative(),
  message: z.object({
    chat: z.object({ id: z.number().int(), type: z.string() }),
    text: z.string().max(4096).optional(),
    contact: z.object({ phone_number: z.string().max(40), user_id: z.number().int().optional() }).optional(),
    from: z.object({ id: z.number().int() }).optional(),
  }).optional(),
});
export type Session = { step: string; captcha: number; name: string; phone: string };
export type Outgoing = { chat_id: number; text: string; reply_markup?: { keyboard: { text: string; request_contact?: boolean }[][]; resize_keyboard: boolean; one_time_keyboard: boolean } | { remove_keyboard: boolean } };
const nameSchema = z.string().trim().min(2).max(100).regex(/^[\p{L}\p{M}\s.'’-]+$/u);
const phoneSchema = z.string().trim().max(40).regex(/^\+?[\d\s()-]+$/).transform(s => s.replace(/\D/g, "")).refine(s => s.length >= 10 && s.length <= 15);
const productSchema = z.string().trim().min(2).max(300);

export function planOrder(chat: number, text: string, old: Session | null, a: number, b: number, orderId?: string) {
  let session: Session = old ?? { step: "captcha", captcha: a + b, name: "", phone: "" };
  const messages: Outgoing[] = [];
  const reply = (message: string, markup?: Outgoing["reply_markup"]) => messages.push({ chat_id: chat, text: message, ...(markup ? { reply_markup: markup } : {}) });
  if (text.startsWith("/start") || !old) {
    session = { step: "captcha", captcha: a + b, name: "", phone: "" };
    reply(`Добро пожаловать в ANGELINA! Лёгкая проверка: сколько будет ${a} + ${b}?\nДля отмены и удаления незавершённой заявки: /cancel`, { remove_keyboard: true });
  } else if (text === "/cancel") {
    session = { step: "cancelled", captcha: 0, name: "", phone: "" };
    reply("Незавершённая заявка отменена, введённые данные удалены. Начать заново: /start. Отзыв согласия и удаление уже отправленной заявки: millioner333kai@gmail.com.", { remove_keyboard: true });
  } else if (session.step === "captcha") {
    if (text.trim() !== String(session.captcha)) reply("Не совсем верно. Попробуйте решить тот же пример ещё раз.");
    else {
      session = { ...session, step: "offer" };
      reply(`Перед оформлением заявки примите публичную оферту ANGELINA. Оферта: ${OFFER_URL}`, { keyboard: [[{ text: "Принимаю оферту ✅" }]], resize_keyboard: true, one_time_keyboard: true });
    }
  } else if (session.step === "offer") {
    if (text !== "Принимаю оферту ✅") reply("Чтобы продолжить, нажмите «Принимаю оферту ✅» или отмените: /cancel.");
    else {
      session = { ...session, step: "consent" };
      reply(`Подтвердите согласие на обработку имени, телефона и выбранного продукта для получения и обработки заявки ANGELINA. Заявка будет отправлена владельцу в Telegram. Политика: ${PRIVACY_URL}\nОтозвать согласие: millioner333kai@gmail.com.`, { keyboard: [[{ text: "Даю согласие на обработку данных ✅" }]], resize_keyboard: true, one_time_keyboard: true });
    }
  } else if (session.step === "consent") {
    if (text !== "Даю согласие на обработку данных ✅") reply("Чтобы продолжить, нажмите «Даю согласие на обработку данных ✅» или отмените: /cancel.");
    else { session = { ...session, step: "name" }; reply("Ваше имя?", { remove_keyboard: true }); }
  } else if (session.step === "name") {
    const name = nameSchema.safeParse(text);
    if (!name.success) reply("Введите имя буквами, от 2 до 100 символов. Ваше имя?");
    else { session = { ...session, name: name.data, step: "phone" }; reply("Ваш номер телефона?", { keyboard: [[{ text: "Отправить мой номер", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true }); }
  } else if (session.step === "phone") {
    const phone = phoneSchema.safeParse(text);
    if (!phone.success) reply("Введите номер телефона с кодом страны, например +7 (927) 123-45-67.");
    else { session = { ...session, phone: phone.data, step: "product" }; reply("Какой продукт вас интересует?", { remove_keyboard: true }); }
  } else if (session.step === "product") {
    const product = productSchema.safeParse(text);
    if (!product.success) reply("Напишите название продукта или услуги, от 2 до 300 символов.");
    else {
      messages.push({ chat_id: OWNER_CHAT, text: `Новая заявка из Telegram · ANGELINA\n№ ${orderId ?? crypto.randomUUID()}\nИмя: ${session.name}\nТелефон: ${session.phone}\nПродукт: ${product.data}` });
      reply("Спасибо! Ваша заявка отправлена в ANGELINA. Новая заявка: /start.");
      session = { step: "done", captcha: 0, name: "", phone: "" };
    }
  } else reply("Чтобы оставить новую заявку, нажмите /start.");
  return { session, messages };
}