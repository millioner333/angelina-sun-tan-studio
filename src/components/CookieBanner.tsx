import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { needsAnswer, readChoice, saveChoices, type Purpose } from "@/lib/consent";

const PURPOSES: Purpose[] = ["analytics", "advertising"];
export const OPEN_COOKIE_SETTINGS = "open-cookie-settings";

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS));
}

export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [sw, setSw] = useState({ analytics: false, advertising: false });
  const panel = useRef<HTMLDivElement>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const onPolicy = path === "/privacy" || path === "/offer";
  const modal = open && !onPolicy;
  const gpc = typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  const sync = () => setSw({ analytics: readChoice("analytics") === "granted", advertising: readChoice("advertising") === "granted" });

  useEffect(() => {
    needsAnswer(PURPOSES).then((n) => n && setOpen(true));
    const h = () => { sync(); setSettings(true); setOpen(true); };
    window.addEventListener(OPEN_COOKIE_SETTINGS, h);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, h);
  }, []);

  useEffect(() => {
    const main = document.getElementById("app-root");
    if (!open) { document.body.style.paddingBottom = ""; return; }
    if (modal) {
      main?.setAttribute("inert", "");
      document.body.style.overflow = "hidden";
      panel.current?.querySelector<HTMLElement>("button")?.focus();
    } else if (panel.current) {
      document.body.style.paddingBottom = panel.current.offsetHeight + "px";
    }
    return () => { main?.removeAttribute("inert"); document.body.style.overflow = ""; document.body.style.paddingBottom = ""; };
  }, [open, modal, settings]);

  if (!open) return null;
  const all = (c: "granted" | "denied") => { saveChoices({ analytics: c, advertising: c }); setOpen(false); setSettings(false); };
  const save = () => {
    saveChoices({ analytics: sw.analytics ? "granted" : "denied", advertising: sw.advertising ? "granted" : "denied" });
    setOpen(false); setSettings(false);
  };
  const btn = "flex-1 rounded-full px-5 py-3 text-sm font-semibold";

  const Row = ({ k, title, text }: { k: "analytics" | "advertising"; title: string; text: string }) => (
    <label className="flex items-start justify-between gap-4 border-t border-border py-3">
      <span><span className="font-semibold">{title}</span><br /><span className="text-xs text-muted-foreground">{text}</span></span>
      <input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--primary)]" disabled={gpc} checked={!gpc && sw[k]} onChange={(e) => setSw({ ...sw, [k]: e.target.checked })} />
    </label>
  );

  return (
    <div className={modal ? "fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4" : "fixed inset-x-0 bottom-0 z-[100] p-3"}>
      <div
        ref={panel}
        role="dialog"
        aria-modal={modal || undefined}
        aria-labelledby="cookie-title"
        onKeyDown={(e) => {
          if (!modal || e.key !== "Tab" || !panel.current) return;
          const f = panel.current.querySelectorAll<HTMLElement>("button, a, input:not([disabled])");
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
        }}
        className="mx-auto w-full max-w-lg rounded-lg border border-primary/30 bg-card p-6 text-foreground shadow-2xl"
      >
        <h2 id="cookie-title" className="font-display text-2xl">Файлы cookie и аналитика</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Мы считаем посещения, не определяя, кто вы. Если вы согласитесь, мы также будем учитывать нажатия и другие действия на сайте. Это помогает нам улучшать сайт и оценивать рекламу.{" "}
          <Link to="/privacy" className="text-primary underline">Политика конфиденциальности</Link>
        </p>
        {settings && (
          <div className="mt-4 text-sm">
            {gpc && <p className="mb-2 text-xs text-primary">Ваш браузер передаёт сигнал «не отслеживать» (Global Privacy Control) — он применяется, переключатели отключены.</p>}
            <div className="flex justify-between gap-4 border-t border-border py-3">
              <span><span className="font-semibold">Технические</span><br /><span className="text-xs text-muted-foreground">Нужны для работы сайта. Мы считаем посещения, не определяя, кто вы.</span></span>
              <span className="text-xs text-primary">Всегда включены</span>
            </div>
            <Row k="analytics" title="Аналитические" text="Учёт нажатий и действий на сайте. Предоставляет Lovable." />
            <Row k="advertising" title="Маркетинговые" text="Оценка рекламы. Сейчас рекламные инструменты на сайте не используются." />
          </div>
        )}
        <div className="mt-5 flex gap-3">
          <button onClick={() => all("denied")} className={`${btn} bg-gold text-primary-foreground`}>Отказать</button>
          <button onClick={() => all("granted")} className={`${btn} bg-gold text-primary-foreground`}>Принять</button>
        </div>
        {settings ? (
          <button onClick={save} className="mt-3 w-full rounded-full border border-primary/50 px-5 py-2.5 text-sm text-primary">Сохранить выбор</button>
        ) : (
          <button onClick={() => { sync(); setSettings(true); }} className="mt-3 w-full text-sm text-muted-foreground underline">Настройки</button>
        )}
      </div>
    </div>
  );
}
