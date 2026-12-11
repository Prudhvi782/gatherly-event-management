
import Link from "next/link";
import Reveal from "@/components/reveal";
import HeroMotion from "@/components/hero-motion";

const events = [
  {
    category: "DESIGN & CREATIVE",
    title: "Beyond the Canvas",
    date: "JAN 18 · 2027",
    location: "Hyderabad, India",
    number: "01",
    theme: "bg-[#dedbff]",
    accent: "text-[#635bff]",
    symbol: "✳",
  },
  {
    category: "TECHNOLOGY",
    title: "Future of Web",
    date: "JAN 24 · 2027",
    location: "Bengaluru, India",
    number: "02",
    theme: "bg-[#d8eee6]",
    accent: "text-[#27836b]",
    symbol: "⌘",
  },
  {
    category: "BUSINESS",
    title: "The Growth Room",
    date: "FEB 02 · 2027",
    location: "Mumbai, India",
    number: "03",
    theme: "bg-[#ffe4d5]",
    accent: "text-[#d66d45]",
    symbol: "↗",
  },
];

const capabilities = [
  {
    number: "01",
    title: "Build your experience.",
    description:
      "Create a landing page that feels like your event. Choose sections, customize the look and bring your story to life.",
    tag: "LANDING PAGE BUILDER",
    symbol: "✳",
  },
  {
    number: "02",
    title: "Collect the right people.",
    description:
      "Design registration forms, add ticket categories and decide exactly what information you want to collect.",
    tag: "SMART REGISTRATION",
    symbol: "↗",
  },
  {
    number: "03",
    title: "Stay in control.",
    description:
      "Follow registrations, track available seats and manage your attendees from one organized workspace.",
    tag: "EVENT MANAGEMENT",
    symbol: "◈",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#f8f8fc] text-[#172033]">
      {/* Navigation */}
      <header className="fixed left-0 right-0 top-0 z-50 px-3 pt-3 sm:px-8 sm:pt-4">
        <nav className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-2 rounded-2xl border border-white/70 bg-white/85 px-3 shadow-[0_8px_35px_rgba(30,30,70,0.07)] backdrop-blur-xl sm:h-[68px] sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#635bff] text-base font-bold text-white sm:h-9 sm:w-9 sm:text-lg">
              g.
            </span>
            <span className="text-lg font-bold tracking-[-1px] sm:text-[22px] sm:tracking-[-1.2px]">
              gatherly<span className="text-[#635bff]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-[#737d91] md:flex">
            <a href="#discover" className="transition-colors hover:text-[#635bff]">
              Discover
            </a>
            <a href="#platform" className="transition-colors hover:text-[#635bff]">
              Platform
            </a>
            <a href="#process" className="transition-colors hover:text-[#635bff]">
              How it works
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Link
              href="/login"
              className="hidden px-3 py-2 text-sm font-semibold text-[#394258] transition-colors hover:text-[#635bff] sm:block"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="group flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#635bff] px-3 py-2.5 text-xs font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5046e5] hover:shadow-[0_8px_22px_rgba(99,91,255,0.25)] sm:gap-3 sm:px-4 sm:py-3 sm:text-sm"
            >
              Start creating
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                ↗
              </span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-[720px] items-center overflow-hidden bg-[#f2f1ff] pt-24 sm:min-h-[800px] sm:pt-26 lg:min-h-[850px]">
        <div className="pointer-events-none absolute -right-40 top-10 h-[580px] w-[580px] rounded-full bg-[#dcd8ff] opacity-60 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-64 left-0 h-[500px] w-[500px] rounded-full bg-[#dcecff] opacity-70 blur-[110px]" />

        <HeroMotion className="relative mx-auto grid w-full max-w-[1320px] items-center gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:px-12 lg:py-16">
          <div className="relative z-10">
            <div
              data-hero-item
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#dedaff] bg-white/80 px-3 py-2 text-[8px] font-bold tracking-[0.8px] text-[#635bff] sm:px-4 sm:text-[10px] sm:tracking-[1.8px]"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#635bff]" />
              A NEW WAY TO BRING PEOPLE TOGETHER
            </div>

            <h1
              data-hero-item
              className="mt-6 max-w-[700px] wrap-break-word text-[40px] font-bold leading-[1.02] tracking-[-2px] sm:mt-9 sm:text-6xl sm:tracking-[-3px] md:text-7xl lg:text-[82px]"
            >
              Don&apos;t just
              <br />
              host an event.
              <br />
              <span className="relative inline-block text-[#635bff]">
                Create a moment.
                <svg
                  className="absolute -bottom-3 left-0 w-full"
                  viewBox="0 0 500 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 11C120 2 360 1 495 9"
                    stroke="#aaa4ff"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p
              data-hero-item
              className="mt-6 max-w-[490px] text-sm leading-6 text-[#737d91] sm:mt-9 sm:text-base sm:leading-7 lg:text-lg lg:leading-8"
            >
              Your ideas deserve an experience. Design beautiful event pages,
              create registrations and bring every detail together with Gatherly.
            </p>

            <div data-hero-item className="mt-6 flex flex-col items-stretch gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                href="/signup"
                className="group flex items-center justify-center gap-4 rounded-xl bg-[#635bff] px-5 py-3 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(99,91,255,0.22)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#5046e5] sm:justify-start sm:gap-5 sm:px-6 sm:py-4 sm:text-sm"
              >
                Create your event
                <span className="text-lg transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <a
                href="#discover"
                className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-[#485168] transition-colors hover:bg-white sm:justify-start sm:py-4 sm:text-sm"
              >
                Explore the experience <span>↓</span>
              </a>
            </div>

            <div
              data-hero-item
              className="mt-8 flex items-center gap-3 text-xs text-[#858da0] sm:mt-14 sm:gap-4"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#635bff]">
                ✦
              </span>
              Everything you need, thoughtfully connected.
            </div>
          </div>

          {/* Hero artwork */}
          <div data-hero-visual className="relative mx-auto h-[390px] w-full max-w-[590px] sm:h-[500px] lg:h-[570px]">
            <div className="absolute left-[12%] top-[10%] h-[300px] w-[70%] rotate-[-8deg] rounded-[28px] bg-[#d7d2ff] sm:h-[380px] sm:rounded-[35px] lg:h-[430px]" />

            <div className="absolute right-[4%] top-[8%] flex h-[280px] w-[72%] rotate-[7deg] flex-col justify-between overflow-hidden rounded-[24px] bg-[#24234a] p-4 text-white shadow-2xl transition-transform duration-700 hover:rotate-0 sm:h-[370px] sm:w-[70%] sm:rounded-[30px] sm:p-6 lg:h-[410px] lg:p-8">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[2px] text-[#c3bdff]">
                  GATHERLY PRESENTS
                </span>
                <span className="text-2xl text-[#aaa2ff]">✳</span>
              </div>

              <div>
                <span className="rounded-full border border-white/20 px-3 py-1.5 text-[9px] tracking-[1.5px]">
                  CREATIVE COMMUNITY
                </span>
                <h2 className="mt-4 text-[32px] font-bold leading-[0.95] tracking-[-1.5px] sm:mt-7 sm:text-[52px] sm:tracking-[-2.5px] lg:text-[62px]">
                  MAKE
                  <br />
                  IT
                  <br />
                  <span className="text-[#aaa2ff]">HAPPEN.</span>
                </h2>
              </div>

              <div className="flex items-end justify-between border-t border-white/20 pt-4">
                <div>
                  <p className="text-[10px] text-[#c2c2dd]">JANUARY 2027</p>
                  <p className="mt-1 text-xs font-semibold">HYDERABAD, INDIA</p>
                </div>
                <span className="text-3xl">↗</span>
              </div>
            </div>

            <div className="absolute -left-1 top-[42%] flex h-[120px] w-[140px] -rotate-[9deg] flex-col justify-between rounded-[20px] bg-white p-3 shadow-[0_18px_45px_rgba(50,40,120,0.15)] transition-transform duration-500 hover:rotate-0 sm:h-[150px] sm:w-[170px] sm:p-4 lg:h-[160px] lg:w-[180px]">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold tracking-widest text-[#9299a8]">
                  YOUR EVENT
                </span>
                <span className="text-[#635bff]">✦</span>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#262b45] sm:text-3xl">
                  846
                </p>
                <p className="mt-1 text-[10px] text-[#8b92a2]">
                  Registrations
                </p>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#eeedff]">
                <div className="h-full w-[76%] rounded-full bg-[#7169ff]" />
              </div>
            </div>

            <div className="absolute -bottom-1 right-[2%] flex w-[190px] rotate-[-5deg] items-center gap-2 rounded-2xl border border-[#eeeef5] bg-white p-3 shadow-xl transition-transform duration-500 hover:rotate-0 sm:w-[225px] sm:gap-3 sm:p-4 lg:w-[245px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e7f5ef] text-lg text-[#27836b] sm:h-11 sm:w-11 sm:text-xl">
                ↗
              </div>
              <div>
                <p className="text-xs font-bold text-[#283149]">
                  New attendee!
                </p>
                <p className="mt-1 text-[10px] text-[#9299a8]">
                  Your community is growing.
                </p>
              </div>
            </div>

            <div className="absolute right-[4%] top-0 flex h-14 w-14 animate-[spin_18s_linear_infinite] items-center justify-center rounded-full border border-[#aaa4ff] text-2xl text-[#635bff]">
              ✳
            </div>
          </div>
        </HeroMotion>
      </section>

      {/* Moving brand strip */}
      <div className="overflow-hidden border-y border-[#e9e8f3] bg-white py-5">
        <div className="flex w-max animate-[gatherly-marquee_28s_linear_infinite] items-center gap-10 whitespace-nowrap">
          {[...Array(2)].map((_, index) => (
            <div key={index} className="flex items-center gap-10">
              {[
                "CREATE",
                "DESIGN",
                "CONNECT",
                "CELEBRATE",
                "GATHER",
                "CREATE",
                "DESIGN",
                "CONNECT",
              ].map((word, i) => (
                <span
                  key={`${word}-${i}`}
                  className="flex items-center gap-10 text-xs font-bold tracking-[3px] text-[#85849e]"
                >
                  {word}
                  <span className="text-xl text-[#aaa4ff]">✳</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Discover events */}
      <section id="discover" className="bg-white py-16 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-12">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold tracking-[2px] text-[#635bff]">
                  A WORLD OF POSSIBILITIES
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-[-1.5px] sm:text-5xl sm:tracking-[-2px] lg:text-6xl">
                  Every event has
                  <br />
                  a <span className="text-[#635bff]">story.</span>
                </h2>
              </div>
              <p className="max-w-[350px] text-sm leading-6 text-[#81899a] sm:leading-7">
                From creative meetups to ambitious conferences, create the
                experience your audience will remember.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((event, index) => (
              <Reveal key={event.number} delay={index * 0.12}>
                <article className="group overflow-hidden rounded-[25px] border border-[#ececf3] bg-white transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_22px_50px_rgba(35,30,90,0.10)]">
                  <div
                    className={`relative flex h-[200px] items-center justify-center overflow-hidden sm:h-[230px] lg:h-[250px] ${event.theme}`}
                  >
                    <span className={`text-[110px] transition-transform duration-700 group-hover:scale-125 group-hover:rotate-12 sm:text-[130px] lg:text-[150px] ${event.accent}`}>
                      {event.symbol}
                    </span>
                    <span className="absolute left-3 top-3 rounded-full bg-white/75 px-2.5 py-1.5 text-[8px] font-bold tracking-wide text-[#45465f] backdrop-blur sm:left-5 sm:top-5 sm:px-3 sm:py-2 sm:text-[9px] sm:tracking-widest">
                      {event.category}
                    </span>
                    <span className="absolute bottom-5 right-5 text-5xl font-bold tracking-tighter text-black/10">
                      {event.number}
                    </span>
                  </div>

                  <div className="p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] font-bold tracking-wide text-[#969cad] sm:text-[10px] sm:tracking-widest">
                      <span>{event.date}</span>
                      <span>UPCOMING</span>
                    </div>
                    <h3 className="mt-4 wrap-break-word text-xl font-bold tracking-tight text-[#202940] sm:text-2xl">
                      {event.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#858d9e]">
                      {event.location}
                    </p>
                    <div className="mt-6 flex items-center justify-between border-t border-[#eeeeF4] pt-5">
                      <span className="text-xs font-semibold text-[#737d91]">
                        Event inspiration
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f0efff] text-[#635bff] transition-all duration-300 group-hover:bg-[#635bff] group-hover:text-white">
                        ↗
                      </span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="mt-5 text-center text-[11px] text-[#a0a5b2]">
            Illustrative event concepts. Discover published events through their individual public links.
          </p>
        </div>
      </section>

      {/* Platform capabilities */}
      <section id="platform" className="relative overflow-hidden bg-[#f1f0ff] py-16 sm:py-24 lg:py-32">
        <div className="pointer-events-none absolute -right-40 top-20 h-[400px] w-[400px] rounded-full bg-[#d8d3ff] blur-[100px]" />

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-12">
          <Reveal>
            <div className="max-w-[680px]">
              <p className="text-xs font-bold tracking-[2px] text-[#635bff]">
                YOUR EVENT WORKSPACE
              </p>
              <h2 className="mt-4 wrap-break-word text-3xl font-bold leading-[1.08] tracking-[-1.5px] sm:text-5xl sm:tracking-[-2px] lg:text-6xl">
                One platform.
                <br />
                <span className="text-[#635bff]">Every moving part.</span>
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 space-y-4 sm:mt-16 sm:space-y-5">
            {capabilities.map((item, index) => (
              <Reveal key={item.number} delay={index * 0.1}>
                <article className="group grid min-w-0 gap-4 rounded-[25px] border border-white/80 bg-white/80 p-5 transition-all duration-500 hover:bg-white hover:shadow-[0_18px_50px_rgba(55,45,120,0.08)] sm:gap-6 sm:p-8 md:grid-cols-[80px_minmax(0,1fr)_80px] md:items-center lg:p-10">
                  <span className="text-sm font-bold tracking-widest text-[#aaa4d8]">
                    /{item.number}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold tracking-[2px] text-[#635bff]">
                      {item.tag}
                    </p>
                    <h3 className="mt-3 wrap-break-word text-xl font-bold tracking-tight text-[#202940] transition-transform duration-300 group-hover:translate-x-2 sm:text-2xl lg:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-[620px] text-sm leading-6 text-[#81899a] sm:leading-7">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#efedff] text-2xl text-[#635bff] transition-all duration-500 group-hover:rotate-12 group-hover:bg-[#635bff] group-hover:text-white sm:h-16 sm:w-16 sm:text-3xl md:ml-auto">
                    {item.symbol}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="bg-[#191a38] py-16 text-white sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-12">
          <Reveal>
            <p className="text-xs font-bold tracking-[2px] text-[#aaa4ff]">
              THE PROCESS
            </p>
            <div className="mt-5 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
              <h2 className="text-3xl font-bold tracking-[-1.5px] sm:text-5xl sm:tracking-[-2px] lg:text-6xl">
                From idea
                <br />
                to <span className="text-[#aaa4ff]">impact.</span>
              </h2>
              <p className="max-w-[360px] text-sm leading-7 text-[#b7b8d0]">
                A simple workflow that gives you the freedom to create and the
                tools to manage everything that follows.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-8 border-t border-white/15 pt-8 sm:mt-16 sm:gap-10 sm:pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["01", "Create", "Set up your organization and add your event details."],
              ["02", "Customize", "Build your event page, registration form and ticket categories."],
              ["03", "Connect", "Publish your page, welcome participants and manage registrations."],
            ].map(([number, title, description], index) => (
              <Reveal key={number} delay={index * 0.13}>
                <div className="group">
                  <span className="text-sm font-bold tracking-widest text-[#aaa4ff]">
                    {number} / 03
                  </span>
                  <h3 className="mt-5 text-2xl font-bold transition-transform duration-300 group-hover:translate-x-2 sm:mt-7 sm:text-3xl">
                    {title}<span className="text-[#aaa4ff]">.</span>
                  </h3>
                  <p className="mt-4 max-w-[300px] text-sm leading-6 text-[#b7b8d0] sm:leading-7">
                    {description}
                  </p>
                  <div className="mt-8 h-px w-full bg-white/15 transition-all duration-500 group-hover:bg-[#aaa4ff]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
        <Reveal>
          <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[24px] bg-[#e8e5ff] px-5 py-14 text-center sm:rounded-[30px] sm:px-10 sm:py-20 lg:px-14 lg:py-28">
            <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[#c7c0ff] blur-[80px]" />
            <div className="pointer-events-none absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-white blur-[90px]" />
            <div className="relative mx-auto max-w-[700px]">
              <span className="text-xs font-bold tracking-[2px] text-[#635bff]">
                YOUR NEXT EVENT STARTS HERE
              </span>
              <h2 className="mt-5 wrap-break-word text-3xl font-bold leading-[1.05] tracking-[-1.5px] sm:mt-6 sm:text-5xl sm:tracking-[-2px] lg:text-6xl">
                Have an idea?
                <br />
                <span className="text-[#635bff]">Let&apos;s make it happen.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-[480px] text-sm leading-7 text-[#727a91] sm:text-base">
                Create your organization account and start building an event
                experience that brings people together.
              </p>
              <Link
                href="/signup"
                className="group mt-8 inline-flex w-full max-w-full flex-wrap items-center justify-center gap-3 rounded-xl bg-[#635bff] px-4 py-3 text-xs font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#5046e5] sm:mt-9 sm:w-auto sm:gap-5 sm:px-7 sm:py-4 sm:text-sm"
              >
                Start creating with Gatherly
                <span className="transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#ececf3] bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-5 px-4 py-7 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-9 lg:px-12">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635bff] font-bold text-white">
              g.
            </span>
            <span className="text-xl font-bold tracking-tight">
              gatherly<span className="text-[#635bff]">.</span>
            </span>
          </Link>

          <p className="text-xs text-[#9299a8]">
            Make every gathering count. © {new Date().getFullYear()} Gatherly.
          </p>

          <div className="flex gap-6 text-xs font-semibold text-[#737d91]">
            <Link href="/login" className="hover:text-[#635bff]">Log in</Link>
            <Link href="/signup" className="hover:text-[#635bff]">Get started</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
