
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import DashboardSidebar from "@/components/dashboard-sidebar";

const navigation = [
  { label: "Overview", icon: "◫", href: "/dashboard" },
  { label: "My Events", icon: "▦", href: "/dashboard/events" },
  { label: "Registrations", icon: "♧", href: "/dashboard/registrations" },
  { label: "Settings", icon: "⚙", href: "/dashboard/settings" },
];

function StatCard({ label, value, icon, description, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#737d91]">{label}</p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0efff] text-xl text-[#635bff] sm:h-10 sm:w-10">
          {icon}
        </span>
      </div>

      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-[#172033] tabular-nums sm:text-3xl">
        {value ?? 0}
      </h2>

      <p className="mt-2 text-xs text-[#9299a8]">{description}</p>
    </motion.div>
  );
}

export default function DashboardPage() {
  const router = useRouter();

  const [organization, setOrganization] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const authResponse = await fetch("/api/auth/me");

        if (authResponse.status === 401) {
          router.replace("/login");
          return;
        }

        const authData = await authResponse.json();

        if (!authResponse.ok || !authData.success) {
          throw new Error("Unable to verify your account.");
        }

        setOrganization(authData.organization);

        const dashboardResponse = await fetch("/api/dashboard");
        const dashboardData = await dashboardResponse.json();

        if (!dashboardResponse.ok || !dashboardData.success) {
          throw new Error(
            dashboardData.message || "Unable to load dashboard."
          );
        }

        setDashboard(dashboardData.dashboard);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Unable to log out. Please try again.");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#e3e1ff] border-t-[#635bff]" />
          <p className="mt-4 text-sm text-[#737d91]">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#e9eaf0] bg-white p-5 text-center sm:p-8">
          <h2 className="text-xl font-semibold text-[#172033]">
            Unable to load dashboard
          </h2>
          <p className="mt-3 text-sm text-[#737d91]">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-[#635bff] px-5 py-3 text-sm font-medium text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: "Total Events",
      value: dashboard?.totalEvents,
      icon: "▦",
      description: "All events created",
    },
    {
      label: "Active Events",
      value: dashboard?.activeEvents,
      icon: "◉",
      description: "Currently published events",
    },
    {
      label: "Total Registrations",
      value: dashboard?.totalRegistrations,
      icon: "♧",
      description: "Registrations across your events",
    },
    {
      label: "Upcoming Events",
      value: dashboard?.upcomingEvents,
      icon: "◷",
      description: "Events scheduled ahead",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <DashboardSidebar />

      <main className="min-w-0 lg:ml-[250px]">
        <header className="sticky top-16 z-20 flex min-h-[76px] items-center justify-between gap-3 border-b border-[#e9eaf0] bg-white/90 px-4 py-3 backdrop-blur-xl sm:top-[72px] sm:px-8 lg:top-0 lg:px-10">
          <div className="min-w-0">
            <p className="text-xs text-[#9299a8]">Workspace / Overview</p>
            <h1 className="mt-1 text-base font-semibold text-[#172033] sm:text-lg">
              Dashboard
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard/events"
              className="hidden rounded-xl border border-[#e9eaf0] px-3 py-2.5 text-sm font-medium text-[#737d91] transition hover:bg-[#f7f8fc] sm:inline-flex sm:px-4"
            >
              View events
            </Link>
            <Link
              href="/dashboard/events/new"
              className="whitespace-nowrap rounded-xl bg-[#635bff] px-3 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#635bff]/20 transition hover:-translate-y-0.5 hover:bg-[#5046e5] sm:px-4 sm:text-sm"
            >
              + Create event
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-6 md:p-8 lg:p-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-sm font-medium text-[#635bff]">
                Your workspace
              </p>
              <h2 className="mt-2 break-words text-2xl font-semibold tracking-tight text-[#172033] sm:text-3xl lg:text-4xl">
                Welcome back, {organization?.name?.split(" ")[0] || "there"}!
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#737d91]">
                Here&apos;s what&apos;s happening with your events today.
              </p>
            </div>
          </motion.div>

          <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => (
              <StatCard key={stat.label} {...stat} index={index} />
            ))}
          </section>

          <section className="mt-6 grid min-w-0 gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-[#172033]">
                    Recent registrations
                  </h3>
                  <p className="mt-1 text-xs text-[#9299a8]">
                    Latest activity across your events
                  </p>
                </div>
                <Link
                  href="/dashboard/registrations"
                  className="text-xs font-semibold text-[#635bff] hover:underline"
                >
                  View all
                </Link>
              </div>

              <div className="mt-6 space-y-4">
                {dashboard?.recentRegistrations?.length > 0 ? (
                  dashboard.recentRegistrations.map((registration) => (
                    <div
                      key={registration.id}
                      className="flex items-center justify-between gap-3 border-b border-[#f0f0f4] pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f0efff] text-sm font-semibold text-[#635bff]">
                          {registration.fullName?.charAt(0)?.toUpperCase() || "R"}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#172033]">
                            {registration.fullName || registration.email}
                          </p>
                          <p className="truncate text-xs text-[#9299a8]">
                            {registration.event?.name || "Event registration"}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-[#eaf8f0] px-2 py-1 text-[11px] font-medium text-[#238653] sm:px-3 sm:text-xs">
                        Confirmed
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center">
                    <div className="text-3xl">♧</div>
                    <p className="mt-3 text-sm font-medium text-[#172033]">
                      No registrations yet
                    </p>
                    <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#9299a8]">
                      Registrations will appear here when people join your events.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6">
              <h3 className="font-semibold text-[#172033]">
                Your event summary
              </h3>
              <p className="mt-1 text-xs text-[#9299a8]">
                An overview of your event activity
              </p>

              <div className="mt-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="min-w-0 text-sm text-[#737d91]">
                    Active events
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-[#172033] tabular-nums">
                    {dashboard?.activeEvents ?? 0}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f0efff]">
                  <div
                    className="h-full rounded-full bg-[#635bff]"
                    style={{
                      width: `${dashboard?.totalEvents
                        ? Math.min(
                          100,
                          (dashboard.activeEvents / dashboard.totalEvents) * 100
                        )
                        : 0
                        }%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="min-w-0 text-sm text-[#737d91]">
                    Upcoming events
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-[#172033] tabular-nums">
                    {dashboard?.upcomingEvents ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="min-w-0 text-sm text-[#737d91]">
                    Past events
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-[#172033] tabular-nums">
                    {dashboard?.pastEvents ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[#f0f0f4] pt-5">
                  <span className="text-sm font-medium text-[#172033]">
                    Total registrations
                  </span>
                  <span className="shrink-0 text-base font-bold text-[#635bff] tabular-nums sm:text-lg">
                    {dashboard?.totalRegistrations ?? 0}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#26234e] to-[#5146a8] p-5 text-white sm:mt-8 sm:p-7 lg:p-9">
            <div className="flex flex-col justify-between gap-5 sm:gap-6 md:flex-row md:items-center">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#c4bfff]">
                  Make something memorable
                </p>
                <h3 className="mt-3 text-xl font-semibold sm:text-2xl">
                  Ready to host your next event?
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-6 text-white/70">
                  Create a beautiful event page, manage registrations, and bring
                  your community together.
                </p>
              </div>

              <Link
                href="/dashboard/events/new"
                className="inline-flex w-full shrink-0 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#5146a8] transition hover:-translate-y-1 hover:shadow-xl sm:w-auto"
              >
                Create your first event →
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
