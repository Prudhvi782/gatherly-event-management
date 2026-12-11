
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { showSuccess, showError } from "@/lib/toast";

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Invalid email or password.");
      }

      showSuccess("Welcome back! Login successful.");
      router.replace("/dashboard");
    } catch (err) {
      const message = err.message || "Unable to log in. Please try again.";
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full min-w-0 rounded-xl border border-[#e8e8f0] bg-[#fafaff] px-3 py-3 text-sm text-[#202940] outline-none transition-all placeholder:text-[#a4a9b7] focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10 sm:px-4 sm:py-3.5";

  return (
    <main className="grid min-h-screen min-w-0 bg-white lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      {/* Brand panel */}
      <section className="relative hidden min-h-screen min-w-0 overflow-hidden bg-[#191a38] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="pointer-events-none absolute -right-36 top-20 h-[450px] w-[450px] rounded-full bg-[#635bff]/40 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-[450px] w-[450px] rounded-full bg-[#a99fff]/20 blur-[100px]" />

        <Link href="/" className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#635bff] text-xl font-bold">
            g.
          </span>
          <span className="text-2xl font-bold tracking-tight">
            gatherly<span className="text-[#aaa4ff]">.</span>
          </span>
        </Link>

        <div className="relative max-w-[500px]">
          <span className="text-xs font-bold tracking-[2px] text-[#aaa4ff]">
            WELCOME BACK
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-1.5px] xl:mt-7 xl:text-6xl xl:tracking-[-2px]">
            Your next
            <br />
            great event
            <br />
            <span className="text-[#aaa4ff]">starts here.</span>
          </h1>

          <p className="mt-6 max-w-[390px] text-sm leading-7 text-[#c0c1d9] xl:mt-7 xl:text-base xl:leading-8">
            Your events, your audience and all your hard work are right where
            you left them. Let&apos;s get back to creating.
          </p>

          <div className="mt-10 rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur xl:mt-14 xl:p-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-[2px] text-[#c5c2ff]">
                YOUR WORKSPACE
              </span>
              <span className="text-2xl text-[#aaa4ff]">✳</span>
            </div>
            <div className="mt-7 flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">Create.</p>
                <p className="mt-1 text-xs text-[#b7b8d0]">Customize.</p>
              </div>
              <span className="text-4xl text-[#aaa4ff]">→</span>
              <div>
                <p className="text-2xl font-bold">Connect.</p>
                <p className="mt-1 text-xs text-[#b7b8d0]">Celebrate.</p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-[#9b9dbb]">
          Make every gathering count. © {new Date().getFullYear()} Gatherly.
        </p>
      </section>

      {/* Login form */}
      <section className="flex min-h-screen min-w-0 items-center justify-center px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 flex flex-col items-start gap-4 sm:mb-12 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#635bff] text-sm font-bold text-white sm:h-9 sm:w-9 sm:text-base">
                g.
              </span>
              <span className="text-lg font-bold sm:text-xl">
                gatherly<span className="text-[#635bff]">.</span>
              </span>
            </Link>

            <p className="text-xs text-[#858d9e] sm:text-sm">
              New to Gatherly?{" "}
              <Link
                href="/signup"
                className="font-bold text-[#635bff] hover:text-[#5046e5]"
              >
                Create account
              </Link>
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <span className="inline-flex max-w-full rounded-full bg-[#f0efff] px-3 py-2 text-[9px] font-bold tracking-[1px] text-[#635bff] sm:text-[10px] sm:tracking-[1.5px]">
              ORGANIZATION LOGIN
            </span>

            <h2 className="mt-5 text-2xl font-bold tracking-[-1px] text-[#202940] sm:text-3xl lg:text-4xl">
              Welcome back.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#858d9e]">
              Sign in to your organization account and continue managing
              your events.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="text-sm font-semibold text-[#354057]"
                >
                  Work email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  placeholder="you@organization.com"
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#354057]"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={`${inputClass} pr-16 sm:pr-20`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#635bff] sm:right-4"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="wrap-break-word rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#635bff] px-4 py-3 text-xs font-bold text-white shadow-[0_9px_24px_rgba(99,91,255,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5046e5] disabled:cursor-not-allowed disabled:opacity-60 sm:gap-3 sm:px-5 sm:py-4 sm:text-sm"
              >
                {loading ? "Signing you in..." : "Log in to your workspace"}
                {!loading && (
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                )}
              </button>
            </form>

            <div className="mt-9 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#ececf3]" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a0a6b3]">
                Gatherly workspace
              </span>
              <div className="h-px flex-1 bg-[#ececf3]" />
            </div>

            <p className="mt-6 text-center text-xs leading-6 text-[#9ba1ae]">
              Your organization workspace is private and protected.
            </p>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
