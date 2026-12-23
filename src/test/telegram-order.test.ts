import { describe, expect, it } from "vitest";
import { planOrder, OWNER_CHAT, type Session } from "../lib/telegram-order";

describe("Заявки Telegram", () => {
  const blank: Session = { step: "captcha", captcha: 5, name: "", phone: "" };
  it("начинает с лёгкой капчи и не принимает неверный ответ", () => {
    const start = planOrder(1, "/start order", null, 2, 3);
    expect(start.messages[0]?.text).toContain("2 + 3");
    expect(planOrder(1, "4", start.session, 2, 3).session.step).toBe("captcha");
  });
  it("не спрашивает имя до принятия оферты и явного согласия", () => {
    const captcha = planOrder(1, "5", blank, 2, 3);
    expect(captcha.session.step).toBe("offer");
    expect(planOrder(1, "нет", captcha.session, 2, 3).session.step).toBe("offer");
    expect(planOrder(1, "Даю согласие на обработку данных ✅", captcha.session, 2, 3).session.step).toBe("offer");
    const offer = planOrder(1, "Принимаю оферту ✅", captcha.session, 2, 3);
    expect(offer.session.step).toBe("consent");
    expect(planOrder(1, "Согласен на обработку заявки", offer.session, 2, 3).session.step).toBe("consent");
    expect(planOrder(1, "Даю согласие на обработку данных ✅", offer.session, 2, 3).messages[0]?.text).toBe("Ваше имя?");
  });
  it("задаёт три вопроса по одному и отправляет заявку владельцу", () => {
    const name = planOrder(1, "Анна", { ...blank, step: "name" }, 2, 3);
    expect(name.messages[0]?.text).toBe("Ваш номер телефона?");
    const phone = planOrder(1, "+7 (927) 123-45-67", name.session, 2, 3);
    expect(phone.messages[0]?.text).toBe("Какой продукт вас интересует?");
    const done = planOrder(1, "Загар", phone.session, 2, 3);
    expect(done.messages[0]?.chat_id).toBe(OWNER_CHAT);
    expect(done.messages[0]?.text).toContain("Анна");
    expect(done.messages[0]?.text).toContain("+79271234567");
    expect(done.messages[0]?.text).toContain("Загар");
    expect(done.session.name).toBe("");
  });
  it("не принимает некорректный телефон", () => {
    expect(planOrder(1, "123", { ...blank, step: "phone" }, 2, 3).session.step).toBe("phone");
  });
  it("отмена очищает введённые данные", () => {
    const cancelled = planOrder(1, "/cancel", { ...blank, step: "phone", name: "Анна" }, 2, 3);
    expect(cancelled.session.name).toBe("");
    expect(cancelled.session.step).toBe("cancelled");
  });
});