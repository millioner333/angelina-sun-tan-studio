import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { dict, LANGS, type Lang } from "@/lib/i18n";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ANGELINA — студия моментального загара, Кумертау" },
      { name: "description", content: "Моментальный загар в Кумертау: ровный, естественный оттенок за 15 минут без солнца и солярия." },
      { property: "og:title", content: "ANGELINA — студия моментального загара, Кумертау" },
      { property: "og:description", content: "Моментальный загар в Кумертау: ровный, естественный оттенок за 15 минут без солнца и солярия." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "preload", href: "/angelina_hero.mp4", as: "video", type: "video/mp4" },
      { rel: "preload", href: "/angelina_portrait.mp4", as: "video", type: "video/mp4" },
      { rel: "preload", href: "/angelina_hero_poster.jpg", as: "image", type: "image/jpeg" },
      { rel: "preload", href: "/angelina_portrait_poster.jpg", as: "image", type: "image/jpeg" },
    ],
  }),
  component: Index,
});

const heroVideo = "/angelina_hero.mp4";
const portraitVideo = "/angelina_portrait.mp4";
const heroPoster = "/angelina_hero_poster.jpg";
const portraitPoster = "/angelina_portrait_poster.jpg";
const yandexMapUrl = `https://yandex.ru/maps/?text=${encodeURIComponent("г. Кумертау, ул. Карла Маркса, 29, 5-й этаж")}`;
const ids = ["about", "services", "prices", "contact"];

function Index() {
  const [lang, setLang] = useState<Lang>("ru");
  const t = dict[lang];
  useEffect(() => {
    document.documentElement.lang = lang === "ba" ? "ba" : lang;
  }, [lang]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <a href="#top" className="font-display text-2xl tracking-[0.3em] text-gold">ANGELINA</a>
          <nav className="hidden gap-8 text-sm text-muted-foreground md:flex">
            {t.nav.map((n, i) => (
              <a key={n} href={`#${ids[i]}`} className="transition-colors hover:text-primary">{n}</a>
            ))}
          </nav>
          <div className="flex rounded-full border border-border p-1 text-xs" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                aria-pressed={lang === l.code}
                className={`rounded-full px-3 py-1.5 font-semibold transition-colors ${lang === l.code ? "bg-gold text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section id="top" className="relative flex min-h-screen items-center overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={heroVideo}
          autoPlay muted loop playsInline preload="auto"
          poster={heroPoster}
        />
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={portraitVideo}
          autoPlay muted loop playsInline preload="auto"
          poster={portraitPoster}
        />
        <div className="absolute inset-0 bg-linear-to-b from-background/40 via-background/30 to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--background)_100%)]" />
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="animate-float absolute h-1 w-1 rounded-full bg-primary"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i % 6) * 0.8}s` }}
          />
        ))}
        <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 pt-28 text-center">
          <p className="animate-rise text-xs uppercase tracking-[0.4em] text-primary" key={lang + "k"}>{t.tagline}</p>
          <h1 key={lang} className="animate-rise mt-6 whitespace-pre-line font-display text-6xl leading-[0.95] sm:text-8xl lg:text-9xl">
            {t.heroTitle.split("\n")[0]}
            <br />
            <span className="italic text-gold">{t.heroTitle.split("\n")[1]}</span>
          </h1>
          <p className="animate-rise mx-auto mt-8 max-w-xl text-lg text-foreground/80" style={{ animationDelay: ".2s" }}>{t.heroText}</p>
          <div className="animate-rise mt-10 flex flex-wrap justify-center gap-4" style={{ animationDelay: ".4s" }}>
            <a href="#contact" className="rounded-full bg-gold px-8 py-4 font-semibold text-primary-foreground shadow-[0_10px_40px_-10px_var(--primary)] transition-transform hover:scale-105">{t.book}</a>
            <a href="#prices" className="rounded-full border border-primary/50 px-8 py-4 text-primary transition-colors hover:bg-primary/10">{t.prices}</a>
          </div>
        </div>
      </section>

      <section id="about" className="relative py-28">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-xs uppercase tracking-[0.4em] text-primary">{t.aboutKicker}</p>
          <h2 className="mt-4 font-display text-5xl leading-tight">{t.aboutTitle}</h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">{t.aboutText}</p>
          <div className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {t.stats.map(([a, b]) => (
              <div key={b}>
                <div className="font-display text-4xl text-gold">{a}</div>
                <div className="mt-1 text-sm text-muted-foreground">{b}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="border-y border-border bg-card py-28">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-center text-xs uppercase tracking-[0.4em] text-primary">{t.servicesKicker}</p>
          <h2 className="mt-4 text-center font-display text-5xl">{t.servicesTitle}</h2>
          <div className="mt-16 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {t.services.map(([title, text], i) => (
              <div key={title} className="group bg-card p-8 transition-colors hover:bg-secondary">
                <div className="font-display text-5xl text-primary/40 transition-colors group-hover:text-primary">0{i + 1}</div>
                <h3 className="mt-6 font-display text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="prices" className="mx-auto grid max-w-7xl gap-16 px-6 py-28 lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-primary">{t.pricesKicker}</p>
          <h2 className="mt-4 font-display text-5xl">{t.pricesTitle}</h2>
          <ul className="mt-10">
            {t.priceList.map(([n, p]) => (
              <li key={n} className="flex items-baseline gap-4 border-b border-border py-5">
                <span className="text-lg">{n}</span>
                <span className="flex-1 border-b border-dotted border-primary/30" />
                <span className="font-display text-2xl text-gold">{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">{t.priceNote}</p>
        </div>
        <div className="rounded-lg border border-primary/30 bg-card p-10">
          <h3 className="font-display text-3xl">{t.stepsTitle}</h3>
          <ol className="mt-8 space-y-6">
            {t.steps.map((s, i) => (
              <li key={s} className="flex gap-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold font-semibold text-primary-foreground">{i + 1}</span>
                <span className="pt-2 text-foreground/85">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="order" className="border-t border-border bg-card px-6 py-20 text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-primary">ANGELINA · Telegram</p>
        <h2 className="mt-4 font-display text-4xl sm:text-5xl">{lang === "ru" ? "Запись в студию" : lang === "ba" ? "Студияға яҙылыу" : "Book a studio visit"}</h2>
        <p className="mx-auto mt-5 max-w-xl text-muted-foreground">{lang === "ru" ? "Нажмите «ЗАПИСЬ»: в Telegram вас ждёт лёгкая капча, подтверждение согласия и три вопроса по одному. Готовая заявка поступит в ANGELINA." : lang === "ba" ? "«ЗАПИСЬ» төймәһенә баҫығыҙ: Telegram ботында ябай тикшереү, ризалыҡты раҫлау һәм бер-бер артлы өс һорау буласаҡ. Ғариза ANGELINA студияһына ебәреләсәк." : "Tap ЗАПИСЬ: our Telegram bot will guide you through a quick check, consent and three questions, one at a time. Your request will be sent to ANGELINA."}</p>
        <ol className="mx-auto mt-8 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
          {(lang === "ru" ? ["Ваше имя?", "Ваш номер телефона?", "Какой продукт вас интересует?"] : lang === "ba" ? ["Исемегеҙ?", "Телефон номерығыҙ?", "Ниндәй продукт һеҙҙе ҡыҙыҡһындыра?"] : ["Your name?", "Your phone number?", "Which product interests you?"]).map((question, i) => (
            <li key={question} className="rounded-lg border border-primary/20 bg-background p-5">
              <span className="font-display text-2xl text-gold">0{i + 1}</span>
              <p className="mt-2 text-sm">{question}</p>
            </li>
          ))}
        </ol>
        <a href="https://t.me/angelina77bot?start=order" target="_blank" rel="noreferrer" className="mt-8 inline-block rounded-full bg-gold px-10 py-4 font-semibold text-primary-foreground">ЗАПИСЬ</a>
        <p className="mt-4 text-sm text-muted-foreground">{lang === "ru" ? "Откроется Telegram. Нажмите «Начать» в боте." : lang === "ba" ? "Telegram асыласаҡ. Ботта «Башларға» баҫығыҙ." : "Telegram will open. Tap Start in the bot."}</p>
        <a href="/privacy" className="mt-4 inline-block text-sm text-primary underline">Политика конфиденциальности</a>
      </section>

      <section id="contact" className="relative overflow-hidden border-t border-border py-28 text-center">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-6">
          <p className="text-xs uppercase tracking-[0.4em] text-primary">{t.contactKicker}</p>
          <h2 className="mt-4 font-display text-5xl sm:text-6xl">{t.contactTitle}</h2>
          <div className="mt-10 space-y-2 text-lg text-muted-foreground">
            <p>{t.address}</p>
            <p>{t.hours}</p>
          </div>
          <a
            href={yandexMapUrl}
            target="_blank"
            rel="noreferrer"
            className="mx-auto mt-5 block w-fit font-semibold text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:text-gold"
          >
            {t.mapLink}
          </a>
          <a href="tel:+79279499177" className="mt-8 inline-block rounded-full bg-gold px-10 py-4 font-semibold text-primary-foreground transition-transform hover:scale-105">
            {t.book} · {t.phone}
          </a>
        </div>
      </section>

      <SiteFooter tagline={t.footer} />
    </div>
  );
}
