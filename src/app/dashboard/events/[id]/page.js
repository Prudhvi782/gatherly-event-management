
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showSuccess, showError } from "@/lib/toast";
import ConfirmDialog from "@/components/confirm-dialog";

export default function EventManagementPage() {
    const { id } = useParams();
    const router = useRouter();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [publicUrl, setPublicUrl] = useState("");
    const [pendingAction, setPendingAction] = useState(null);

    const loadEvent = useCallback(async () => {
        try {
            const response = await fetch(`/api/events/${id}`);
            setError("");
            const data = await response.json();

            if (response.status === 401) {
                showError("Your session has expired. Please log in again.");
                router.replace("/login");
                return;
            }

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load event.");
            }

            setEvent(data.event);
        } catch (err) {
            const message = err.message || "Something went wrong.";
            setError(message);
            showError(message);
        } finally {
            setLoading(false);
        }
    }, [id, router]);


    function handlePublishAction(action) {
        setPendingAction(action);
    }

    async function confirmPublishAction(action) {
        try {
            setActionLoading(true);
            setError("");
            setMessage("");
            setPublicUrl("");

            const response = await fetch(`/api/events/${id}/publish`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ action }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to update event.");
            }

            setMessage(data.message);

            const successMessages = {
                PUBLISH: "Event published successfully!",
                UNPUBLISH: "Event unpublished successfully!",
                CLOSE_REGISTRATIONS: "Registrations closed successfully!",
                CANCEL_EVENT: "Event cancelled successfully!",
            };

            showSuccess(
                successMessages[action] ||
                data.message ||
                "Event updated successfully!"
            );

            if (data.publicUrl) {
                setPublicUrl(data.publicUrl);
            }

            setLoading(true);
            await loadEvent();
        } catch (err) {
            const message = err.message || "Something went wrong.";
            setError(message);
            showError(message);
        } finally {
            setActionLoading(false);
        }
    }

    useEffect(() => {
        if (!id) return;

        async function initialize() {
            await loadEvent();
        }

        initialize();
    }, [id, loadEvent]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
                <p className="text-sm text-[#737d91]">Loading event...</p>
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4 sm:p-6">
                <div className="w-full max-w-md rounded-2xl border border-[#e9eaf0] bg-white p-5 text-center sm:p-8">
                    <h2 className="text-xl font-semibold text-[#172033]">
                        Unable to load event
                    </h2>
                    <p className="mt-2 wrap-break-word text-sm text-[#737d91]">
                        {error || "Event not found."}
                    </p>
                    <Link
                        href="/dashboard/events"
                        className="mt-5 inline-block rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white"
                    >
                        Back to events
                    </Link>
                </div>
            </div>
        );
    }

    const registrationCount = event._count?.registrations ?? 0;
    const ticketCount = event.ticketCategories?.length ?? 0;
    const sectionCount = event.landingPage?.sections?.length ?? 0;
    const fieldCount = event.registrationForm?.fields?.length ?? 0;

    const tabs = [
        {
            number: "01",
            title: "Overview",
            description: "Event information and performance",
            icon: "◫",
            href: `/dashboard/events/${id}`,
            active: true,
        },
        {
            number: "02",
            title: "Landing page",
            description: "Design your public event page",
            icon: "▧",
            href: `/dashboard/events/${id}/landing-page`,
            count: sectionCount,
        },
        {
            number: "03",
            title: "Registration form",
            description: "Customize attendee information",
            icon: "☷",
            href: `/dashboard/events/${id}/registration-form`,
            count: fieldCount,
        },
        {
            number: "04",
            title: "Tickets",
            description: "Manage ticket types and capacity",
            icon: "♧",
            href: `/dashboard/events/${id}/tickets`,
            count: ticketCount,
        },
        {
            number: "05",
            title: "Registrations",
            description: "View and manage participants",
            icon: "♙",
            href: `/dashboard/events/${id}/registrations`,
            count: registrationCount,
        },
    ];

    const statusStyle =
        event.status === "PUBLISHED"
            ? "bg-emerald-50 text-emerald-700"
            : event.status === "CLOSED"
                ? "bg-amber-50 text-amber-700"
                : event.status === "CANCELLED"
                    ? "bg-red-50 text-red-700"
                    : "bg-gray-100 text-gray-600";

    function formatDate(date) {
        if (!date) return "Not set";

        return new Intl.DateTimeFormat("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        }).format(new Date(date));
    }

    const capacity = event.maxRegistrations;
    const capacityPercentage = capacity
        ? Math.min(100, (registrationCount / capacity) * 100)
        : 0;

    return (
        <div className="min-h-screen min-w-0 bg-[#f7f8fc] lg:ml-[250px]">
            <DashboardSidebar />

            <header className="sticky top-16 z-20 flex min-h-19 items-center justify-between gap-3 border-b border-[#e9eaf0] bg-white/90 px-4 py-3 backdrop-blur-xl sm:top-18 sm:px-8 lg:top-0">
                <div className="min-w-0">
                    <p className="truncate text-xs text-[#9299a8] sm:whitespace-normal">
                        Workspace / Events / Manage
                    </p>
                    <h1 className="mt-1 text-base font-semibold text-[#172033] sm:text-lg">
                        Event management
                    </h1>
                </div>

                <Link
                    href="/dashboard/events"
                    className="shrink-0 whitespace-nowrap rounded-xl border border-[#e6e8ef] px-3 py-2.5 text-xs font-medium text-[#737d91] hover:bg-[#f7f8fc] sm:px-4 sm:text-sm"
                >
                    ← Back to events
                </Link>
            </header>

            <main className="mx-auto max-w-[1500px] p-4 sm:p-6 md:p-8 lg:p-10">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="mb-6 flex min-w-0 flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-start sm:gap-5">
                        <div className="min-w-0">
                            <div className="mb-3 flex flex-wrap items-center gap-2 sm:gap-3">
                                <span
                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle}`}
                                >
                                    {event.status}
                                </span>
                                <span className="wrap-break-word text-xs text-[#9299a8]">
                                    {event.category}
                                </span>
                            </div>

                            <h2 className="wrap-break-word text-2xl font-semibold tracking-tight text-[#172033] sm:text-3xl lg:text-4xl">
                                {event.name}
                            </h2>

                            <p className="mt-2 wrap-break-word text-sm text-[#737d91]">
                                {event.venue || event.location || "Online event"}
                            </p>
                        </div>

                        <Link
                            href={`/dashboard/events/${id}/edit`}
                            className="inline-flex w-full shrink-0 items-center justify-center rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#635bff]/20 transition hover:-translate-y-0.5 hover:bg-[#5046e5] sm:w-auto"
                        >
                            Edit event →
                        </Link>
                    </div>

                    <section className="mb-6 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:mb-8 sm:p-6">
                        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <h3 className="text-lg font-semibold text-[#172033]">
                                    Publishing
                                </h3>

                                <p className="mt-1 wrap-break-word text-sm text-[#737d91]">
                                    {event.status === "PUBLISHED"
                                        ? "Your event page is live."
                                        : "Publish your event to make the public registration page available."}
                                </p>

                                {event.status === "PUBLISHED" && (
                                    <Link
                                        href={publicUrl || `/events/${event.slug}`}
                                        target="_blank"
                                        className="mt-2 inline-block text-sm font-medium text-indigo-600 hover:underline"
                                    >
                                        Open public event page →
                                    </Link>
                                )}
                            </div>

                            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
                                {event.status !== "PUBLISHED" ? (
                                    <button
                                        onClick={() => handlePublishAction("PUBLISH")}
                                        disabled={actionLoading}
                                        className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                    >
                                        {actionLoading ? "Publishing..." : "Publish event"}
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => handlePublishAction("CLOSE_REGISTRATIONS")}
                                            disabled={actionLoading || Boolean(event.registrationCloseAt)}
                                            className="w-full rounded-xl border border-amber-300 px-5 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                        >
                                            {event.registrationCloseAt
                                                ? "Registrations closed"
                                                : actionLoading
                                                    ? "Please wait..."
                                                    : "Close registrations"}
                                        </button>

                                        <button
                                            onClick={() => handlePublishAction("UNPUBLISH")}
                                            disabled={actionLoading}
                                            className="w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                        >
                                            {actionLoading ? "Please wait..." : "Unpublish"}
                                        </button>
                                    </>
                                )}

                                {!["CANCELLED"].includes(event.status) && (
                                    <button
                                        onClick={() => handlePublishAction("CANCEL_EVENT")}
                                        disabled={actionLoading}
                                        className="w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:w-auto"
                                    >
                                        {actionLoading ? "Please wait..." : "Cancel event"}
                                    </button>
                                )}

                            </div>
                        </div>

                        {message && (
                            <p className="mt-4 wrap-break-word text-sm font-medium text-green-600">
                                {message}
                            </p>
                        )}
                    </section>

                    <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {[
                            {
                                label: "Registrations",
                                value: registrationCount,
                                icon: "♧",
                                description: "Total attendees registered",
                            },
                            {
                                label: "Ticket categories",
                                value: ticketCount,
                                icon: "♙",
                                description: "Available ticket types",
                            },
                            {
                                label: "Landing page sections",
                                value: sectionCount,
                                icon: "▧",
                                description: "Sections configured",
                            },
                            {
                                label: "Registration fields",
                                value: fieldCount,
                                icon: "☷",
                                description: "Fields in your registration form",
                            },
                        ].map((stat, index) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.07 }}
                                className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-[#737d91]">{stat.label}</p>
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0efff] text-lg text-[#635bff] sm:h-10 sm:w-10">
                                        {stat.icon}
                                    </span>
                                </div>
                                <p className="mt-5 text-2xl font-semibold text-[#172033] tabular-nums sm:text-3xl">
                                    {stat.value}
                                </p>
                                <p className="mt-2 text-xs text-[#9299a8]">
                                    {stat.description}
                                </p>
                            </motion.div>
                        ))}
                    </section>

                    <section className="mt-6 grid min-w-0 gap-4 sm:mt-8 sm:gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                        <div className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6">
                            <h3 className="text-lg font-semibold text-[#172033]">
                                Event details
                            </h3>
                            <p className="mt-1 text-xs text-[#9299a8]">
                                Your event information and schedule
                            </p>

                            <div className="mt-6 space-y-5">
                                {[
                                    ["Event name", event.name],
                                    ["Category", event.category],
                                    ["Event mode", event.mode],
                                    ["Start date", formatDate(event.startAt)],
                                    ["End date", formatDate(event.endAt)],
                                    ["Venue", event.venue || "Not applicable"],
                                    ["Location", event.location || "Not specified"],
                                    ["Organizer", event.organizerName],
                                    ["Organizer contact", event.organizerContact],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="flex min-w-0 flex-col justify-between gap-1 border-b border-[#f0f0f4] pb-4 sm:flex-row sm:gap-4"
                                    >
                                        <span className="text-sm text-[#9299a8]">{label}</span>
                                        <span className="min-w-0 break-all text-sm font-medium text-[#172033] sm:text-right">
                                            {value || "Not specified"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="min-w-0 space-y-4 sm:space-y-6">
                            <div className="rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6">
                                <h3 className="text-lg font-semibold text-[#172033]">
                                    Registration capacity
                                </h3>
                                <p className="mt-1 text-xs text-[#9299a8]">
                                    Current registration progress
                                </p>

                                <div className="mt-6 flex items-end justify-between gap-4">
                                    <p className="shrink-0 text-2xl font-semibold text-[#172033] tabular-nums sm:text-3xl">
                                        {registrationCount}
                                    </p>
                                    <p className="wrap-break-word text-right text-sm text-[#9299a8]">
                                        {capacity ? `of ${capacity} seats` : "No capacity limit"}
                                    </p>
                                </div>

                                {capacity ? (
                                    <>
                                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#f0efff]">
                                            <div
                                                className="h-full rounded-full bg-[#635bff]"
                                                style={{ width: `${capacityPercentage}%` }}
                                            />
                                        </div>
                                        <p className="mt-3 wrap-break-word text-xs text-[#9299a8] tabular-nums">
                                            {Math.max(0, capacity - registrationCount)} seats remaining
                                        </p>
                                    </>
                                ) : (
                                    <p className="mt-4 text-xs text-[#9299a8]">
                                        Registration capacity is unlimited.
                                    </p>
                                )}
                            </div>

                            <div className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6">
                                <h3 className="text-lg font-semibold text-[#172033]">
                                    Event description
                                </h3>
                                <p className="mt-4 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-[#737d91] sm:leading-7">
                                    {event.description}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="mt-8">
                        <div className="mb-5">
                            <h3 className="text-lg font-semibold text-[#172033] sm:text-xl">
                                Manage your event
                            </h3>
                            <p className="mt-1 text-sm text-[#737d91]">
                                Configure every part of your attendee experience.
                            </p>
                        </div>

                        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {tabs.map((tab, index) => (
                                <motion.div
                                    key={tab.number}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.06 }}
                                >
                                    <Link
                                        href={tab.href}
                                        className={`block h-full min-w-0 rounded-2xl border p-4 transition hover:-translate-y-1 hover:shadow-md sm:p-6 ${tab.active
                                            ? "border-[#d8d5ff] bg-[#f5f4ff]"
                                            : "border-[#e9eaf0] bg-white"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-2xl text-[#635bff]">
                                                {tab.icon}
                                            </span>
                                            {tab.count !== undefined && (
                                                <span className="rounded-full bg-[#f0efff] px-3 py-1 text-xs font-semibold text-[#635bff] tabular-nums">
                                                    {tab.count}
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-5 text-base font-semibold text-[#172033]">
                                            {tab.number}. {tab.title}
                                        </p>
                                        <p className="mt-2 text-sm text-[#9299a8]">
                                            {tab.description}
                                        </p>
                                        <p className="mt-5 text-sm font-semibold text-[#635bff]">
                                            Open section →
                                        </p>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </section>
                </motion.div>
            </main>

            <ConfirmDialog
                isOpen={Boolean(pendingAction)}
                title={
                    pendingAction === "CANCEL_EVENT"
                        ? "Cancel event?"
                        : pendingAction === "UNPUBLISH"
                            ? "Unpublish event?"
                            : pendingAction === "CLOSE_REGISTRATIONS"
                                ? "Close registrations?"
                                : "Publish event?"
                }
                description={
                    pendingAction === "CANCEL_EVENT"
                        ? `Are you sure you want to cancel "${event.name}"?`
                        : pendingAction === "UNPUBLISH"
                            ? "Are you sure you want to unpublish this event?"
                            : pendingAction === "CLOSE_REGISTRATIONS"
                                ? "Are you sure you want to close registrations?"
                                : "Are you sure you want to publish this event?"
                }
                confirmText={
                    pendingAction === "CANCEL_EVENT"
                        ? "Cancel Event"
                        : pendingAction === "UNPUBLISH"
                            ? "Unpublish"
                            : pendingAction === "CLOSE_REGISTRATIONS"
                                ? "Close Registrations"
                                : "Publish Event"
                }
                cancelText="Go Back"
                variant={
                    pendingAction === "CANCEL_EVENT" ||
                        pendingAction === "UNPUBLISH"
                        ? "danger"
                        : "default"
                }
                loading={actionLoading}
                onConfirm={async () => {
                    if (!pendingAction) return;

                    await confirmPublishAction(pendingAction);
                    setPendingAction(null);
                }}
                onCancel={() => setPendingAction(null)}
            />


        </div>
    );
}
