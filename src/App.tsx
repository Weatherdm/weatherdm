import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Dither from './components/Dither';
import FaultyTerminal from './components/FaultyTerminal';
import FolderFloat from './components/FolderFloat';
import LineWaves from './components/LineWaves';
import ModelViewer from './components/ModelViewer';
import MusicPlayer, { type MusicPlayerHandle } from './components/MusicPlayer';
import ReflectiveCard from './components/ReflectiveCard';
import StrokeText from './components/StrokeText';
import TearTicket from './components/TearTicket';
import WeatherLogo from './components/WeatherLogo';

/* -------------------------------------------------------------------------- */
/*  Здесь можно поменять контактные данные и адрес сервера                    */
/* -------------------------------------------------------------------------- */
const SERVER_ADDRESS = '31.77.14.48';
const DISCORD_URL = 'https://discord.gg/ZPbjMABT';
const SHOP_URL = 'https://funpay.com/users/18099458/';

const NAV = [
  { href: '#logo', label: 'Логотип' },
  { href: '#connect', label: 'Подключиться' },
  { href: '#shop', label: 'Магазин' },
  { href: '#community', label: 'Сообщество' },
];

const DITHER_PALETTES = [
  ['#05030f', '#3b1d6e', '#c2418a', '#ff8a4c', '#ffe6a7'],
  ['#02120f', '#0b6b62', '#28c2a3', '#9df3c4', '#f0fff4'],
  ['#090a24', '#2a4bd7', '#6f8cff', '#c3a6ff', '#ffe9ff'],
  ['#1a0606', '#8c1c1c', '#e04b3a', '#ffb35c', '#fff3d6'],
];

const WAVE_COLORS = [
  ['#ffffff', '#cccccc', '#8a8a8a'],
  ['#9a9a9a', '#e8e8e8', '#4d4d4d'],
  ['#5e5e5e', '#ffffff', '#b3b3b3'],
  ['#3d3d3d', '#a3a3a3', '#ffffff'],
];

const THEME_COUNT = 4;

const STEPS = [
  { num: '01', title: 'Установи RAGE MP', text: 'Скачай клиент RAGE Multiplayer и запусти лаунчер. Это бесплатно.' },
  { num: '02', title: 'Добавь сервер', text: 'В поиске серверов введи адрес weatherDM или подключись напрямую по IP.' },
  { num: '03', title: 'Присоединяйся', text: 'Ознакомься с правилами, выбери режим и выходи в бой.' },
];

const SHOP_ITEMS = [
  {
    icon: '💎',
    title: 'DP и игровая валюта',
    text: 'Пополни баланс и открывай новые возможности: транспорт, недвижимость и всё, что нужно для комфортной игры.',
  },
  {
    icon: '👑',
    title: 'Административные привилегии',
    text: 'Получи доступ к инструментам управления сервером и помогай делать weatherDM лучше вместе с командой.',
  },
];

function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.reveal');
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    items.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

function useColorCycle(length: number) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setIndex(v => (v + 1) % length), 5000);
    return () => window.clearInterval(id);
  }, [length]);
  return index;
}

function SectionHead({ eyebrow, title, accent, text }: { eyebrow: string; title: string; accent: string; text: string }) {
  return (
    <div className="section-head reveal mb-12 max-w-2xl">
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="h2 mt-4">{title} <span className="text-gradient">{accent}</span></h2>
      <p className="mt-4 text-[0.98rem] leading-relaxed text-white/60">{text}</p>
    </div>
  );
}

export default function App() {
  useReveal();
  const theme = useColorCycle(THEME_COUNT);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [intro, setIntro] = useState(true);
  const [introLeaving, setIntroLeaving] = useState(false);
  const musicRef = useRef<MusicPlayerHandle>(null);

  useEffect(() => {
    document.body.style.overflow = intro ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [intro]);

  const enterSite = () => {
    if (introLeaving) return;
    setIntroLeaving(true);
    musicRef.current?.start();
    window.setTimeout(() => {
      setIntro(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 700);
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(SERVER_ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleQuickLink = (value: string) => {
    document.getElementById(value)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* ---------- Превью перед входом на сайт ---------- */}
      {intro && (
        <div className={`intro ${introLeaving ? 'intro--leaving' : ''}`} role="dialog" aria-label="Вступление weatherDM">
          <div className="intro__veil" />
          <div className="intro__content">
            <WeatherLogo size={58} withWordmark={false} />
            <span className="eyebrow mt-6">RAGE MP · GTA V · DM</span>
            <h1 className="intro__title mt-4">Добро пожаловать<br />в <span className="text-gradient">weatherDM</span></h1>
            <p className="intro__text mt-5">DM-проект на RAGE Multiplayer. Всё начинается здесь.</p>
            <button type="button" onClick={enterSite} className="btn btn--primary intro__button mt-8">
              Перейти на weatherDM <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------- Фон из Dither: цвет меняется каждые 5 секунд ---------- */}
      <div className="site-bg" aria-hidden="true">
        <div className="site-bg__waves">
          <Dither
            palette={DITHER_PALETTES[theme]}
            waveColor="#ffffff"
            backgroundColor="#050505"
            ditherMode="bayer"
            colorNum={5}
            pixelSize={2}
            waveSpeed={0.06}
            waveFrequency={3}
            waveAmplitude={0.35}
            contrast={1.1}
            brightness={0.18}
            enableMouseInteraction={false}
            clickRipple={false}
            intro
          />
        </div>
        <div className="site-bg__blob site-bg__blob--1" />
        <div className="site-bg__blob site-bg__blob--2" />
        <div className="site-bg__grid" />
        <div className="site-bg__veil" />
      </div>

      {/* ---------- Шапка ---------- */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#050505]/75 backdrop-blur-xl">
        <div className="container flex h-[72px] items-center justify-between gap-6">
          <a href="#top" aria-label="weatherDM — наверх" className="shrink-0">
            <WeatherLogo size={38} />
          </a>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Основная навигация">
            {NAV.map(item => (
              <a key={item.href} className="nav-link" href={item.href}>{item.label}</a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn btn--ghost btn--sm hidden sm:inline-flex">
              Discord
            </a>
            <a href="#connect" className="btn btn--primary btn--sm">Подключиться</a>
            <button
              type="button"
              className="ml-1 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 lg:hidden"
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(v => !v)}
            >
              <span className="flex flex-col gap-1.5">
                <span className="block h-0.5 w-5 bg-white" />
                <span className="block h-0.5 w-5 bg-white" />
              </span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="container flex flex-col gap-1 border-t border-white/5 pb-4 pt-3 lg:hidden" aria-label="Мобильная навигация">
            {NAV.map(item => (
              <a key={item.href} className="rounded-lg px-2 py-2 text-sm text-white/75 hover:bg-white/5" href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="top" className={intro ? 'site-main site-main--waiting' : 'site-main'}>
        {/* ---------- Hero ---------- */}
        <section className="relative overflow-hidden">
          <div className="container grid min-h-[calc(100vh-72px)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div>
              <div className="reveal flex flex-wrap items-center gap-3">
                <span className="tag"><span className="dot-live" /> сервер онлайн · 24/7</span>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">RAGE MP · GTA V · DM</span>
              </div>

              <div className="reveal mt-6 max-w-2xl" style={{ '--delay': '.08s' } as CSSProperties}>
                <StrokeText
                  text="weatherDM"
                  strokeColor="#ffffff"
                  fillColor="#e9e9e9"
                  strokeWidth={1.3}
                  drawDuration={1.7}
                  fillDelay={0.25}
                  stagger={0.06}
                  ease="power3.out"
                  trigger="mount"
                  fillMode="wipe"
                  wipeFrom="left"
                  fontSize={112}
                  fontWeight={800}
                  fontFamily="Unbounded"
                  letterSpacing={-5}
                  shadow
                  shadowColor="#777777"
                  hoverRedraw
                  style={{ maxWidth: '640px', filter: 'drop-shadow(0 8px 32px rgba(255,150,70,.25))' }}
                />
              </div>

              <h1 className="reveal mt-5 max-w-xl font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl" style={{ '--delay': '.16s' } as CSSProperties}>
                DM-проект <span className="text-gradient">нового уровня</span>
              </h1>

              <p className="reveal mt-5 max-w-xl text-[1rem] leading-relaxed text-white/65" style={{ '--delay': '.24s' } as CSSProperties}>
                weatherDM — DM-проект на RAGE Multiplayer по GTA V. Свои правила, авторские скрипты,
                динамичные матчи и сообщество, которое каждый день становится больше.
              </p>

              <div className="reveal mt-8 flex flex-wrap gap-3" style={{ '--delay': '.32s' } as CSSProperties}>
                <a href="#connect" className="btn btn--primary">Подключиться к серверу <span aria-hidden>→</span></a>
                <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn btn--ghost">Наш Discord</a>
              </div>

              <div className="reveal mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6" style={{ '--delay': '.4s' } as CSSProperties}>
                <div><strong className="font-display text-xl text-white">24/7</strong><span className="mt-1 block text-xs text-white/45">онлайн сервер</span></div>
                <div><strong className="font-display text-xl text-white">0</strong><span className="mt-1 block text-xs text-white/45">читов и привилегий</span></div>
                <div><strong className="font-display text-xl text-white">∞</strong><span className="mt-1 block text-xs text-white/45">побед в боях</span></div>
              </div>
            </div>

            {/* Фото справа + музыка */}
            <div className="flex flex-col gap-5">
            <div className="reveal relative" style={{ '--delay': '.2s' } as CSSProperties}>
              <div className="card relative overflow-hidden rounded-[28px]">
                <div
                  className="panel-photo absolute inset-0"
                  style={{ backgroundImage: "url('./hero-promo.jpg')" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/10" />

                <div className="relative flex h-[430px] flex-col justify-between p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="tag !py-1 !text-[0.6rem]"><span className="dot-live" /> сервер онлайн</span>
                    <span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/60">Los Santos · DM</span>
                  </div>

                  <div>
                    <span className="eyebrow">DM-сервер</span>
                    <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                      Твой матч.<br />Твои правила.
                    </h2>
                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
                      weatherDM — DM-проект на RAGE MP: быстрые матчи, честная конкуренция и сообщество,
                      которое всегда на связи.
                    </p>
                    <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
                      {[
                        ['Платформа', 'RAGE MP'],
                        ['Мир', 'GTA V'],
                        ['Режим', '24/7 DM'],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <span className="block text-[0.65rem] uppercase tracking-wider text-white/45">{label}</span>
                          <strong className="mt-1 block text-xs font-semibold text-white sm:text-sm">{value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -left-4 -top-5 hidden rounded-full border border-white/15 bg-[#0a0a0a]/90 px-4 py-2 text-xs font-semibold text-white/80 shadow-xl sm:block">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-white" />
                сервер активен
              </div>
              <div className="absolute -bottom-5 -right-2 hidden rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white/70 backdrop-blur sm:block">
                смена фона · 5 сек
              </div>
            </div>

            <MusicPlayer ref={musicRef} />
            </div>
          </div>
        </section>

        {/* ---------- Собственный 3D-логотип ---------- */}
        <section className="container py-8" id="logo">
          <div className="card reveal p-6 md:p-8">
            <div className="grid gap-8 lg:grid-cols-[300px_1fr] lg:items-center">
              <div className="flex flex-col items-center">
                <ModelViewer
                  url="./assets/3d/weatherdm-logo.gltf"
                  width={300}
                  height={300}
                  environment="sunset"
                  environmentIntensity={1.2}
                  exposure={1.1}
                  autoRotate
                  autoRotateSpeed={0.5}
                  fit={0.9}
                  float={0.2}
                  intro="rise"
                />
                <span className="mt-2 inline-flex items-center gap-2 text-xs text-white/40">
                  <span className="dot-live" /> интерактивная 3D-модель
                </span>
              </div>

              <div>
                <span className="eyebrow">// Кастомные кейсы weatherDM</span>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">
                  На сервере работают свои кастомные кейсы — оружейный и автомобильный. Открывай их
                  в игре и получай уникальные награды для матчей и гонок.
                </p>
                <div className="mt-6 flex flex-wrap gap-5">
                  <ReflectiveCard
                    width={220}
                    height={310}
                    radius={20}
                    theme="dark"
                    tint="#ffffff"
                    metalness={0.85}
                    roughness={0.35}
                    glare={0.5}
                    tiltStrength={10}
                  >
                    <div className="relative flex h-full flex-col justify-end">
                      <img
                        src="./weapon-case.png"
                        alt="Оружейный кейс weatherDM"
                        className="absolute inset-x-0 top-0 h-[58%] w-full rounded-xl object-cover"
                      />
                      <div className="absolute inset-x-0 top-0 h-[58%] rounded-xl bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="relative">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">Кейс 01</span>
                        <h3 className="mt-1 font-display text-lg font-bold leading-tight text-white">Оружейный кейс</h3>
                        <p className="mt-2 text-[11px] leading-snug text-white/60">
                          Редкое стрелковое оружие, пистолеты и боеприпасы для серьёзных матчей.
                        </p>
                      </div>
                    </div>
                  </ReflectiveCard>

                  <ReflectiveCard
                    width={220}
                    height={310}
                    radius={20}
                    theme="dark"
                    tint="#ffffff"
                    metalness={0.85}
                    roughness={0.35}
                    glare={0.5}
                    tiltStrength={10}
                  >
                    <div className="relative flex h-full flex-col justify-end">
                      <img
                        src="./auto-case.png"
                        alt="Автомобильный кейс weatherDM"
                        className="absolute inset-x-0 top-0 h-[58%] w-full rounded-xl object-cover"
                      />
                      <div className="absolute inset-x-0 top-0 h-[58%] rounded-xl bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="relative">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">Кейс 02</span>
                        <h3 className="mt-1 font-display text-lg font-bold leading-tight text-white">Авто-кейс</h3>
                        <p className="mt-2 text-[11px] leading-snug text-white/60">
                          Тачки премиум-класса, тюнинг и редкие модели для гонок по всему городу.
                        </p>
                      </div>
                    </div>
                  </ReflectiveCard>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1].map(group => (
              <div className="marquee__group" key={group}>
                <span>Deathmatch</span><i>✦</i><span className="is-ghost">Los Santos</span><i>✦</i><span>Weather</span><i>✦</i>
                <span className="is-ghost">RAGE MP</span><i>✦</i><span>Community</span><i>✦</i><span className="is-ghost">No cheats</span><i>✦</i>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Как подключиться ---------- */}
        <section className="container py-16" id="connect">
          <SectionHead
            eyebrow="// 01 — Подключение"
            title="Три шага до"
            accent="weatherDM"
            text="Никаких сложных инструкций: установи клиент, добавь адрес и выходи в бой."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <article key={step.num} className="card reveal p-6" style={{ '--delay': `${i * 0.07}s` } as CSSProperties}>
                <span className="font-display text-4xl font-bold text-white/80">{step.num}</span>
                <h3 className="mt-4 font-display text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{step.text}</p>
              </article>
            ))}
          </div>

          <div className="card reveal mt-5 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between" style={{ '--delay': '.2s' } as CSSProperties}>
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-white/40">Адрес сервера</span>
              <div className="mt-1 font-mono text-xl font-semibold text-white sm:text-2xl">{SERVER_ADDRESS}</div>
            </div>
            <button type="button" onClick={() => void copyAddress()} className="btn btn--primary self-start sm:self-auto">
              {copied ? 'Скопировано ✓' : 'Скопировать адрес'}
            </button>
          </div>
        </section>

        {/* ---------- Магазин ---------- */}
        <section className="container py-24" id="shop">
          <SectionHead
            eyebrow="// 02 — Магазин WeatherDM"
            title="Расширь свои"
            accent="возможности"
            text="Хочешь больше возможностей на WeatherDM? В нашем магазине найдёшь всё необходимое для комфортной игры и новых достижений."
          />
          <div className="grid gap-4 md:grid-cols-2">
            {SHOP_ITEMS.map((item, i) => (
              <article key={item.title} className="card reveal flex flex-col p-7" style={{ '--delay': `${i * 0.08}s` } as CSSProperties}>
                <span className="mono-emoji text-3xl">{item.icon}</span>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{item.text}</p>
                <a
                  href={SHOP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary mt-7 self-start"
                >
                  Приобрести на FunPay <span aria-hidden>↗</span>
                </a>
              </article>
            ))}
          </div>
          <p className="reveal mt-4 text-xs text-white/40">
            Выбирай желаемое, приобретай и открывай новые возможности вместе с weatherDM. Оплата через FunPay.
          </p>
        </section>

        {/* ---------- Сообщество / FolderFloat ---------- */}
        <section className="container py-24" id="community">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="reveal">
              <span className="eyebrow">// 03 — Сообщество</span>
              <h2 className="h2 mt-4">Всё нужное <span className="text-gradient">под рукой</span></h2>
              <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-white/60">
                Открой папку с быстрыми ссылками по сайту: подключение, магазин, 3D-логотип и возврат
                наверх. Записки можно даже покачать — небольшой физический беспорядок не помешает.
              </p>
              <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn btn--ghost mt-7">Присоединиться к Discord</a>
            </div>

            <div className="reveal flex min-h-[420px] items-center justify-center rounded-[28px] border border-white/8 bg-white/[0.03] py-24" style={{ '--delay': '.12s' } as CSSProperties}>
              <FolderFloat
                items={[
                  { label: 'Как подключиться', value: 'connect' },
                  { label: 'Магазин DM', value: 'shop' },
                  { label: '3D-логотип', value: 'logo' },
                  { label: 'Наверх', value: 'top' },
                ]}
                label="Быстрые ссылки"
                sublabel="4 записки · наведи курсор"
                trigger="hover"
                onSelect={handleQuickLink}
                folderColor="#141414"
                frontColor="#2a2a2a"
                paperColor="#efefef"
                itemColor="#ededed"
                itemTextColor="#101010"
                labelColor="#ffffff"
                width={230}
                height={158}
                spread={190}
                tilt={7}
                drift={0.6}
              />
            </div>
          </div>
        </section>

        {/* ---------- Билет weatherDM ---------- */}
        <section className="container py-16" id="ticket">
          <div className="card reveal flex flex-col items-center gap-8 p-6 md:p-10">
            <div className="text-center">
              <span className="eyebrow">// Начни сейчас</span>
              <h2 className="h2 mt-4">Начни свою <span className="text-gradient">прямо сейчас на weatherDM</span></h2>
              <p className="mx-auto mt-4 max-w-xl text-[0.98rem] leading-relaxed text-white/60">
                Оторви контрольный талон — и заходи в бой. Адрес сервера уже на билете.
              </p>
            </div>

            <TearTicket
              image="./ticket-photo.png"
              imageAlt="weatherDM — новогодний знак сервера"
              width={520}
              height={280}
              stubSize={170}
              radius={18}
              imageRadius={10}
              background="#141414"
              color="#f5f5f5"
              border
              stub={
                <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">admit one</span>
                  <strong className="font-display text-lg font-bold text-white">weatherDM</strong>
                  <span className="font-mono text-xs text-white/70">{SERVER_ADDRESS}</span>
                  <span className="mt-1 text-[10px] text-white/40">потяни →</span>
                </div>
              }
              onTear={() => document.getElementById('connect')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <div className="flex h-full flex-col justify-center p-6">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">weatherDM · admit one</span>
                <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-white">Твой билет<br />в DM-матч</h3>
                <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/60">
                  Потряси билет мышью и потяни талон в сторону, чтобы открыть проход на сервер.
                </p>
                <span className="mt-4 w-fit rounded-md border border-white/15 bg-black/30 px-3 py-1.5 font-mono text-xs text-white/80">
                  {SERVER_ADDRESS}
                </span>
              </div>
            </TearTicket>
          </div>
        </section>

        {/* ---------- Финальный призыв ---------- */}
        <section className="container py-20">
          <div className="card reveal relative overflow-hidden px-6 py-14 text-center sm:px-12">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-white/10 blur-3xl" />
            <span className="tag"><span className="dot-live" /> weatherDM ждёт тебя</span>
            <h2 className="h2 mt-6">Погода меняется. <span className="text-gradient">Матч начинается.</span></h2>
            <p className="mx-auto mt-4 max-w-xl text-white/60">Подключайся к weatherDM и выходи в бой.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href="#connect" className="btn btn--primary">Подключиться</a>
              <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn btn--ghost">Discord сообщества</a>
              <a href="#shop" className="btn btn--ghost">Магазин</a>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Подвал ---------- */}
      <footer className="border-t border-white/8 bg-[#050505]/75 py-12">
        <div className="container">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <WeatherLogo size={42} />
            <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/55" aria-label="Навигация в подвале">
              {NAV.slice(0, 5).map(item => <a key={item.href} href={item.href} className="hover:text-white">{item.label}</a>)}
            </nav>
          </div>
          <div className="mt-10 border-t border-white/8 pt-6 text-xs leading-relaxed text-white/35">
            <p>© {new Date().getFullYear()} weatherDM. DM-проект на RAGE Multiplayer.</p>
            <p className="mt-2">
              Не связан с Rockstar Games, Take-Two Interactive или GTA V. RAGE MP — независимый мультиплеерный клиент.
              Все упомянутые названия принадлежат их владельцам.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
