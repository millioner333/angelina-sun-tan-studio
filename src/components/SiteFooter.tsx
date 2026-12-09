import { Link } from "@tanstack/react-router";
import { openCookieSettings } from "./CookieBanner";

export const OPERATOR = { name: "Кожаров Артем Игоревич", inn: "026206690993", email: "millioner333kai@gmail.com", phone: "8 (927) 949-91-77", address: "г. Кумертау, ул. Карла Маркса, 29, 5-й этаж" };

export function SiteFooter({ tagline = "Студия моментального загара" }: { tagline?: string }) {
  return (
    <footer className="border-t border-border py-10 text-center text-sm text-muted-foreground">
      <div className="font-display text-xl tracking-[0.3em] text-gold">ANGELINA</div>
      <p className="mt-2">{tagline} · {new Date().getFullYear()}</p>
      <div className="mx-auto mt-6 max-w-xl space-y-1">
        <p className="font-semibold text-foreground">Контакты</p>
        <p>Самозанятый {OPERATOR.name}, ИНН {OPERATOR.inn}</p>
        <p><a href={`mailto:${OPERATOR.email}`} className="hover:text-primary">{OPERATOR.email}</a> · <a href="tel:+79279499177" className="hover:text-primary">{OPERATOR.phone}</a></p>
        <p>{OPERATOR.address}</p>
      </div>
      <nav className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2">
        <Link to="/privacy" className="underline hover:text-primary">Политика конфиденциальности</Link>
        <Link to="/offer" className="underline hover:text-primary">Публичная оферта и возврат</Link>
        <button onClick={openCookieSettings} className="underline hover:text-primary">Настройки cookie</button>
      </nav>
    </footer>
  );
}
