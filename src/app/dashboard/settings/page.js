
"use client";

import { useEffect, useState } from "react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showError } from "@/lib/toast";

export default function SettingsPage() {
    const [organization, setOrganization] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadOrganization() {
            try {
                const response = await fetch("/api/auth/me");
                const data = await response.json();

                if (response.status === 401) {
                    window.location.href = "/login";
                    return;
                }

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to load organization details."
                    );
                }

                setOrganization(data.organization);
            } catch (error) {
                showError(error.message || "Unable to load settings.");
            } finally {
                setLoading(false);
            }
        }

        loadOrganization();
    }, []);

    return (
        <div className="min-h-screen min-w-0 bg-[#f7f8fc] lg:ml-[250px]">
            <DashboardSidebar />

            <header className="sticky top-16 z-20 flex min-h-16 items-center border-b border-[#e9eaf0] bg-white px-4 py-3 sm:top-[72px] sm:px-6 lg:top-0 lg:px-8">
                <div>
                    <p className="text-xs text-[#9299a8]">
                        Workspace / Settings
                    </p>
                    <h1 className="mt-1 text-base font-semibold text-[#172033] sm:text-lg">
                        Organization Settings
                    </h1>
                </div>
            </header>

            <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
                <section>
                    <p className="text-sm font-medium text-[#635bff]">
                        Workspace preferences
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-[#172033] sm:text-3xl">
                        Manage your organization
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[#737d91]">
                        View your organization profile and account information.
                    </p>
                </section>

                {loading ? (
                    <div className="rounded-2xl border border-[#e9eaf0] bg-white p-10 text-center text-sm text-[#737d91]">
                        Loading organization settings...
                    </div>
                ) : organization ? (
                    <>
                        <section className="rounded-2xl border border-[#e9eaf0] bg-white p-5 shadow-sm sm:p-7">
                            <div className="flex flex-col gap-4 border-b border-[#edf0f5] pb-5 sm:flex-row sm:items-center">
                                {organization.logoUrl ? (
                                    <img
                                        src={organization.logoUrl}
                                        alt="Organization logo"
                                        className="h-16 w-16 rounded-2xl border border-[#e9eaf0] object-contain"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#f0efff] text-2xl font-bold text-[#635bff]">
                                        {organization.name?.charAt(0)?.toUpperCase() || "O"}
                                    </div>
                                )}

                                <div className="min-w-0">
                                    <h3 className="break-words text-lg font-semibold text-[#172033]">
                                        {organization.name}
                                    </h3>
                                    <p className="mt-1 break-all text-sm text-[#9299a8]">
                                        {organization.email}
                                    </p>
                                    <span className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                        {organization.isActive ? "Active account" : "Inactive account"}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6">
                                <h3 className="text-base font-semibold text-[#172033]">
                                    Organization profile
                                </h3>
                                <p className="mt-1 text-sm text-[#9299a8]">
                                    Your registered organization details.
                                </p>

                                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-[#9299a8]">
                                            Organization name
                                        </p>
                                        <p className="mt-2 break-words text-sm font-medium text-[#172033]">
                                            {organization.name || "Not provided"}
                                        </p>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-[#9299a8]">
                                            Email address
                                        </p>
                                        <p className="mt-2 break-all text-sm font-medium text-[#172033]">
                                            {organization.email || "Not provided"}
                                        </p>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-[#9299a8]">
                                            Phone number
                                        </p>
                                        <p className="mt-2 break-words text-sm font-medium text-[#172033]">
                                            {organization.phone || "Not provided"}
                                        </p>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-[#9299a8]">
                                            Account status
                                        </p>
                                        <p className="mt-2 text-sm font-medium text-[#172033]">
                                            {organization.isActive ? "Active" : "Inactive"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-[#e9eaf0] bg-white p-5 shadow-sm sm:p-7">
                            <h3 className="text-base font-semibold text-[#172033]">
                                Account security
                            </h3>
                            <p className="mt-1 text-sm text-[#9299a8]">
                                Your account is protected by your login session.
                            </p>

                            <div className="mt-5 flex flex-col gap-3 rounded-xl bg-[#f7f8fc] p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm font-medium text-[#172033]">
                                        Password and login security
                                    </p>
                                    <p className="mt-1 text-xs text-[#9299a8]">
                                        Keep your account credentials secure.
                                    </p>
                                </div>
                                <span className="text-xs font-semibold text-[#635bff]">
                                    Protected account
                                </span>
                            </div>
                        </section>
                    </>
                ) : (
                    <div className="rounded-2xl border border-[#e9eaf0] bg-white p-10 text-center text-sm text-[#737d91]">
                        Organization details are unavailable.
                    </div>
                )}
            </main>
        </div>
    );
}
