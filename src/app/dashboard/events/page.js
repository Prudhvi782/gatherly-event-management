
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showSuccess, showError } from "@/lib/toast";
import ConfirmDialog from "@/components/confirm-dialog";

export default function EventsPage() {
    const [pendingDelete, setPendingDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const loadEvents = useCallback(async () => {
        try {
            const response = await fetch("/api/events");
            setError("");
            const data = await response.json();

            if (response.status === 401) {
                showError("Your session has expired. Please log in again.");
                window.location.href = "/login";
                return;
            }

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load events.");
            }

            setEvents(Array.isArray(data.events) ? data.events : []);
        } catch (err) {
            const message = err.message || "Something went wrong.";
            setError(message);
            showError(message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        async function initialize() {
            await loadEvents();
        }

        initialize();
    }, [loadEvents]);

    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            const matchesSearch =
                event.name?.toLowerCase().includes(search.toLowerCase()) ||
                event.category?.toLowerCase().includes(search.toLowerCase()) ||
                event.venue?.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "ALL" || event.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [events, search, statusFilter]);

    async function handleDelete(event) {
        setPendingDelete(event);
    }

    async function confirmDelete() {
        if (!pendingDelete) return;

        try {
            setDeleteLoading(true);

            const response = await fetch(`/api/events/${pendingDelete.id}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to delete event.");
            }

            setEvents((current) =>
                current.filter((item) => item.id !== pendingDelete.id)
            );

            showSuccess("Event deleted successfully!");
            setPendingDelete(null);
        } catch (err) {
            showError(err.message || "Unable to delete event.");
        } finally {
            setDeleteLoading(false);
        }
    }

    function formatDate(date) {
        if (!date) return "Date not set";

        return new Intl.DateTimeFormat("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        }).format(new Date(date));
    }

    function getStatusStyle(status) {
        switch (status) {
            case "PUBLISHED":
                return "bg-emerald-50 text-emerald-700";
            case "CLOSED":
                return "bg-amber-50 text-amber-700";
            case "CANCELLED":
                return "bg-red-50 text-red-700";
            default:
                return "bg-gray-100 text-gray-600";
        }
    }

    return (
        <div className="min-h-screen bg-[#f7f8fc] lg:ml-[250px]">
            <DashboardSidebar />
            <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e9eaf0] bg-white/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
                <div>
                    <p className="text-xs text-[#9299a8]">Workspace / Events</p>
                    <h1 className="mt-1 text-lg font-semibold text-[#172033]">
                        My Events
                    </h1>
                </div>

                <Link
                    href="/dashboard/events/new"
                    className="rounded-xl bg-[#635bff] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#635bff]/20 transition hover:-translate-y-0.5 hover:bg-[#5046e5]"
                >
                    + Create event
                </Link>
            </header>

            <main className="mx-auto max-w-[1500px] p-5 sm:p-8 lg:p-10">
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="mb-8">
                        <p className="text-sm font-medium text-[#635bff]">
                            Event management
                        </p>
                        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#172033]">
                            All your events, in one place.
                        </h2>
                        <p className="mt-2 text-sm text-[#737d91]">
                            Create, organize, publish, and manage your events.
                        </p>
                    </div>

                    <div className="mb-6 grid gap-4 sm:grid-cols-3">
                        {[
                            { label: "Total events", value: events.length },
                            {
                                label: "Published",
                                value: events.filter((event) => event.status === "PUBLISHED").length,
                            },
                            {
                                label: "Drafts",
                                value: events.filter((event) => event.status === "DRAFT").length,
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-[#e9eaf0] bg-white p-5 shadow-sm"
                            >
                                <p className="text-sm text-[#737d91]">{item.label}</p>
                                <p className="mt-3 text-3xl font-semibold text-[#172033]">
                                    {item.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-2xl border border-[#e9eaf0] bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h3 className="font-semibold text-[#172033]">
                                    Your event list
                                </h3>
                                <p className="mt-1 text-xs text-[#9299a8]">
                                    {filteredEvents.length} event(s) found
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search events..."
                                    className="w-full rounded-xl border border-[#e9eaf0] bg-[#fafbfe] px-4 py-3 text-sm outline-none transition focus:border-[#635bff] sm:w-64"
                                />

                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="rounded-xl border border-[#e9eaf0] bg-[#fafbfe] px-4 py-3 text-sm outline-none focus:border-[#635bff]"
                                >
                                    <option value="ALL">All statuses</option>
                                    <option value="DRAFT">Draft</option>
                                    <option value="PUBLISHED">Published</option>
                                    <option value="CLOSED">Closed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="py-20 text-center text-sm text-[#737d91]">
                                Loading your events...
                            </div>
                        ) : error ? (
                            <div className="py-16 text-center">
                                <p className="text-sm text-red-600">{error}</p>
                                <button
                                    onClick={() => {
                                        setLoading(true);
                                        loadEvents();
                                    }}
                                    className="mt-4 rounded-xl bg-[#635bff] px-5 py-2.5 text-sm font-medium text-white"
                                >
                                    Try again
                                </button>
                            </div>
                        ) : filteredEvents.length === 0 ? (
                            <div className="py-20 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f0efff] text-3xl text-[#635bff]">
                                    ▦
                                </div>
                                <h3 className="mt-5 text-lg font-semibold text-[#172033]">
                                    {events.length === 0
                                        ? "Your events will appear here"
                                        : "No matching events found"}
                                </h3>
                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#9299a8]">
                                    {events.length === 0
                                        ? "Create your first event and start bringing people together."
                                        : "Try changing your search or status filter."}
                                </p>

                                {events.length === 0 && (
                                    <Link
                                        href="/dashboard/events/new"
                                        className="mt-6 inline-flex rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white"
                                    >
                                        Create your first event →
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <div className="mt-6 overflow-x-auto">
                                <table className="w-full min-w-[750px] text-left">
                                    <thead>
                                        <tr className="border-b border-[#f0f0f4] text-xs text-[#9299a8]">
                                            <th className="px-4 py-4 font-medium">Event</th>
                                            <th className="px-4 py-4 font-medium">Date</th>
                                            <th className="px-4 py-4 font-medium">Category</th>
                                            <th className="px-4 py-4 font-medium">Mode</th>
                                            <th className="px-4 py-4 font-medium">Status</th>
                                            <th className="px-4 py-4 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredEvents.map((event) => (
                                            <tr
                                                key={event.id}
                                                className="border-b border-[#f0f0f4] last:border-0 hover:bg-[#fafbfe]"
                                            >
                                                <td className="px-4 py-5">
                                                    <p className="font-semibold text-[#172033]">
                                                        {event.name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#9299a8]">
                                                        {event.venue || event.location || "Venue not set"}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-5 text-sm text-[#737d91]">
                                                    {formatDate(event.startAt)}
                                                </td>

                                                <td className="px-4 py-5 text-sm text-[#737d91]">
                                                    {event.category || "—"}
                                                </td>

                                                <td className="px-4 py-5 text-sm text-[#737d91]">
                                                    {event.mode || "—"}
                                                </td>

                                                <td className="px-4 py-5">
                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${getStatusStyle(event.status)}`}
                                                    >
                                                        {event.status}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-5 text-right">
                                                    <div className="flex items-center justify-end gap-3 text-sm">
                                                        <Link
                                                            href={`/dashboard/events/${event.id}`}
                                                            className="font-medium text-[#635bff] hover:underline"
                                                        >
                                                            Manage
                                                        </Link>
                                                        <button
                                                            onClick={() => handleDelete(event)}
                                                            className="font-medium text-red-500 hover:underline"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </motion.div>
            </main>

            <ConfirmDialog
                isOpen={Boolean(pendingDelete)}
                title="Delete event?"
                description={
                    pendingDelete
                        ? `Are you sure you want to delete "${pendingDelete.name}"? This action cannot be undone.`
                        : ""
                }
                confirmText="Delete Event"
                cancelText="Keep Event"
                variant="danger"
                loading={deleteLoading}
                onConfirm={confirmDelete}
                onCancel={() => setPendingDelete(null)}
            />
        </div>
    );
}
