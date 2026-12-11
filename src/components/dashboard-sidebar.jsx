
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { showSuccess, showError } from "@/lib/toast";

const navigation = [
  { label: "Overview", icon: "◫", href: "/dashboard" },
  { label: "My Events", icon: "▦", href: "/dashboard/events" },
  { label: "Registrations", icon: "♧", href: "/dashboard/registrations" },
  { label: "Settings", icon: "⚙", href: "/dashboard/settings" },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [organization, setOrganization] = useState(null);
  const [mobileMenuState, setMobileMenuState] = useState({
    pathname,
    open: false,
  });
  const mobileMenuOpen =
    mobileMenuState.pathname === pathname && mobileMenuState.open;

  useEffect(() => {
    async function loadOrganization() {
      try {
        const response = await fetch("/api/auth/me");
        if (!response.ok) return;

        const data = await response.json();

        if (data.success) {
          setOrganization(data.organization);
        }
      } catch (error) {
        console.error("Unable to load organization:", error);
      }
    }

    loadOrganization();
  }, []);

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      showSuccess("You have been logged out successfully!");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      showError(error.message || "Unable to log out. Please try again.");
    }
  }

  function isActive(item) {
    return item.href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  function closeMobileMenu() {
    setMobileMenuState({ pathname, open: false });
  }

  function NavigationLinks() {
    return (
      <nav className="space-y-1">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={closeMobileMenu}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
              isActive(item)
                ? "bg-[#f0efff] text-[#635bff]"
                : "text-[#737d91] hover:bg-[#f7f8fc] hover:text-[#172033]"
            }`}
          >
            <span className="w-5 shrink-0 text-center text-lg">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    );
  }

  function OrganizationDetails() {
    return (
      <div className="mb-4 flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f0efff] font-semibold text-[#635bff]">
          {organization?.name?.charAt(0)?.toUpperCase() || "O"}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#172033]">
            {organization?.name || "Your organization"}
          </p>
          <p className="truncate text-xs text-[#9299a8]">
            {organization?.email || ""}
          </p>
        </div>
      </div>
    );
  }

  function LogoutButton() {
    return (
      <button
        onClick={handleLogout}
        className="w-full rounded-xl px-3 py-3 text-left text-sm font-medium text-[#737d91] transition hover:bg-red-50 hover:text-red-600"
      >
        ↪ Sign out
      </button>
    );
  }

  return (
    <>
      {/* Mobile and Tablet Top Navigation */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[#e9eaf0] bg-white px-4 shadow-sm sm:h-18 sm:px-6 lg:hidden">
        <Link
          href="/"
          className="text-2xl font-bold tracking-tight text-[#172033]"
        >
          gatherly<span className="text-[#635bff]">.</span>
        </Link>

        <button
          type="button"
          onClick={() =>
            setMobileMenuState((previous) => ({
              pathname,
              open: previous.pathname === pathname ? !previous.open : true,
            }))
          }
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e9eaf0] text-xl text-[#172033] transition hover:bg-[#f7f8fc]"
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </header>

      {/* Mobile and Tablet Overlay */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Mobile and Tablet Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(85vw,300px)] flex-col border-r border-[#e9eaf0] bg-white shadow-xl transition-transform duration-300 ease-in-out lg:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#f0f0f4] px-6 sm:h-18">
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="text-2xl font-bold tracking-tight text-[#172033]"
          >
            gatherly<span className="text-[#635bff]">.</span>
          </Link>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-lg text-[#737d91] hover:bg-[#f7f8fc]"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-7">
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#a0a5b2]">
            Workspace
          </p>

          {NavigationLinks()}
        </div>

        <div className="shrink-0 border-t border-[#f0f0f4] p-5">
          {OrganizationDetails()}
          {LogoutButton()}
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-62.5 flex-col border-r border-[#e9eaf0] bg-white lg:flex">
        <div className="flex h-19 shrink-0 items-center border-b border-[#f0f0f4] px-7">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-[#172033]"
          >
            gatherly<span className="text-[#635bff]">.</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-8">
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#a0a5b2]">
            Workspace
          </p>

          {NavigationLinks()}
        </div>

        <div className="shrink-0 border-t border-[#f0f0f4] p-5">
          {OrganizationDetails()}
          {LogoutButton()}
        </div>
      </aside>
    </>
  );
}
