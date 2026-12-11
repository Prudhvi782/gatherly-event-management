
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { showSuccess, showError } from "@/lib/toast";

export default function SignupPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    description: "",
    logoUrl: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password.length < 8) {
      const message = "Password must contain at least 8 characters.";
      setError(message);
      showError(message);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          description: form.description.trim(),
          logoUrl: form.logoUrl.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create your account.");
      }

      showSuccess("Organization account created successfully!");
      router.replace("/dashboard");
    } catch (err) {
      const message = err.message || "Something went wrong. Please try again.";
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
            YOUR NEXT CHAPTER STARTS HERE
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-1.5px] xl:mt-7 xl:text-6xl xl:tracking-[-2px]">
            Bring your
            <br />
            ideas together.
            <br />
            <span className="text-[#aaa4ff]">Make them happen.</span>
          </h1>

          <p className="mt-6 max-w-[390px] text-sm leading-7 text-[#c0c1d9] xl:mt-7 xl:text-base xl:leading-8">
            Create beautiful event experiences, connect with your audience
            and manage every detail from one place.
          </p>

          <div className="mt-10 rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur xl:mt-14 xl:p-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-[2px] text-[#c5c2ff]">
                THE GATHERLY WAY
              </span>
              <span className="text-2xl text-[#aaa4ff]">✳</span>
            </div>
            <div className="mt-7 grid grid-cols-3 gap-3">
              {[
                ["01", "Create"],
                ["02", "Customize"],
                ["03", "Connect"],
              ].map(([number, label]) => (
                <div key={number}>
                  <p className="text-xs font-bold text-[#aaa4ff]">{number}</p>
                  <p className="mt-2 text-sm font-semibold">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="relative text-xs text-[#9b9dbb]">
          Make every gathering count. © {new Date().getFullYear()} Gatherly.
        </p>
      </section>

      {/* Signup form */}
      <section className="flex min-h-screen min-w-0 items-center justify-center px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
        <div className="w-full min-w-0 max-w-[510px]">
          <div className="mb-8 flex flex-col items-start gap-4 sm:mb-10 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#635bff] text-sm font-bold text-white sm:h-9 sm:w-9 sm:text-base">
                g.
              </span>
              <span className="text-lg font-bold sm:text-xl">
                gatherly<span className="text-[#635bff]">.</span>
              </span>
            </Link>

            <p className="text-xs text-[#858d9e] sm:text-sm">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#635bff] hover:text-[#5046e5]"
              >
                Log in
              </Link>
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <span className="inline-flex max-w-full rounded-full bg-[#f0efff] px-3 py-2 text-[9px] font-bold tracking-[1px] text-[#635bff] sm:text-[10px] sm:tracking-[1.5px]">
              ORGANIZATION REGISTRATION
            </span>

            <h2 className="mt-5 wrap-break-word text-2xl font-bold tracking-[-1px] text-[#202940] sm:text-3xl lg:text-4xl">
              Let&apos;s get you started.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#858d9e]">
              Create your organization account and start building memorable
              events with Gatherly.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4 sm:mt-8 sm:space-y-5">
              <div>
                <label htmlFor="name" className="text-sm font-semibold text-[#354057]">
                  Organization name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  autoComplete="organization"
                  placeholder="e.g. Creative Minds Studio"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className="text-sm font-semibold text-[#354057]">
                  Work email <span className="text-red-500">*</span>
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
                <label htmlFor="phone" className="text-sm font-semibold text-[#354057]">
                  Phone number <span className="text-red-500">*</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  maxLength={20}
                  autoComplete="tel"
                  placeholder="Enter your contact number"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="password" className="text-sm font-semibold text-[#354057]">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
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
                <p className="mt-2 text-xs text-[#9ba1ae]">
                  Use at least 8 characters.
                </p>
              </div>

              <div>
                <label htmlFor="description" className="text-sm font-semibold text-[#354057]">
                  About your organization{" "}
                  <span className="text-xs font-normal text-[#9ba1ae]">(Optional)</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  maxLength={1000}
                  placeholder="Tell us a little about your organization..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div>
                <label htmlFor="logoUrl" className="text-sm font-semibold text-[#354057]">
                  Organization logo URL{" "}
                  <span className="text-xs font-normal text-[#9ba1ae]">(Optional)</span>
                </label>
                <input
                  id="logoUrl"
                  name="logoUrl"
                  type="url"
                  value={form.logoUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                  className={inputClass}
                />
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
                {loading ? "Creating your account..." : "Create organization account"}
                {!loading && (
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                )}
              </button>
            </form>

            <p className="mt-5 text-center text-xs leading-5 text-[#9ba1ae] sm:mt-6 sm:leading-6">
              By creating an account, you agree to use Gatherly responsibly
              and provide accurate organization information.
            </p>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
