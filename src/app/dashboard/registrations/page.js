
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showError } from "@/lib/toast";

export default function GlobalRegistrationsPage() {
    const [registrations, setRegistrations] = useState([]);
    const [events, setEvents] = useState([]);
    const [ticketCategories, setTicketCategories] = useState([]);

    const [search, setSearch] = useState("");
    const [eventId, setEventId] = useState("");
    const [ticketCategoryId, setTicketCategoryId] = useState("");
    const [status, setStatus] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        totalPages: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadRegistrations = useCallback(async (page = 1) => {
        try {
            const query = new URLSearchParams({
                page: String(page),
                limit: "20",
            });

            if (search.trim()) query.set("search", search.trim());
            if (eventId) query.set("eventId", eventId);
            if (ticketCategoryId) query.set("ticketCategoryId", ticketCategoryId);
            if (status) query.set("status", status);
            if (from) query.set("from", from);
            if (to) query.set("to", to);

            const response = await fetch(
                `/api/registrations?${query.toString()}`
            );

            setError("");
            const data = await response.json();

            if (response.status === 401) {
                window.location.href = "/login";
                return;
            }

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load registrations.");
            }

            setRegistrations(data.registrations || []);
            setEvents(data.events || []);
            setTicketCategories(data.ticketCategories || []);
            setPagination(data.pagination);
        } catch (err) {
            const message = err.message || "Something went wrong.";
            setError(message);
            showError(message);
        } finally {
            setLoading(false);
        }
    }, [search, eventId, ticketCategoryId, status, from, to]);

    useEffect(() => {
        async function initialize() {
            await loadRegistrations(1);
        }

        initialize();
    }, [loadRegistrations]);

    function formatDate(value) {
        if (!value) return "—";

        return new Date(value).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    function clearFilters() {
        setLoading(true);
        setSearch("");
        setEventId("");
        setTicketCategoryId("");
        setStatus("");
        setFrom("");
        setTo("");
    }

    function getStatusStyle(value) {
        return value === "CONFIRMED"
            ? "bg-green-50 text-green-700"
            : "bg-red-50 text-red-600";
    }

    return (
        <div className="min-h-screen min-w-0 bg-[#f7f8fc] lg:ml-[250px]">
            <DashboardSidebar />

            <header className="sticky top-16 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-[#e9eaf0] bg-white px-4 py-3 sm:top-18 sm:px-6 sm:py-4 lg:top-0 lg:px-8">
                <div className="min-w-0">
                    <p className="truncate text-xs text-[#9299a8] sm:whitespace-normal">
                        Workspace / Registrations
                    </p>
                    <h1 className="mt-1 text-base font-semibold text-[#172033] sm:text-lg">
                        All registrations
                    </h1>
                </div>
            </header>

            <main className="mx-auto max-w-[1500px] min-w-0 space-y-5 p-4 sm:space-y-6 sm:p-6 md:p-8 lg:p-10">
                <section>
                    <p className="text-sm font-medium text-[#635bff]">
                        Participant management
                    </p>

                    <h2 className="mt-2 wrap-break-word text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl lg:text-3xl">
                        Registrations across your events
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#737d91]">
                        View, search and filter participants from all your events.
                    </p>
                </section>

                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-5">
                        <p className="text-sm text-[#737d91]">
                            Matching registrations
                        </p>
                        <p className="mt-3 text-2xl font-semibold text-[#172033] tabular-nums sm:text-3xl">
                            {pagination.total}
                        </p>
                    </div>

                    <div className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-5">
                        <p className="text-sm text-[#737d91]">
                            Confirmed on this page
                        </p>
                        <p className="mt-3 text-2xl font-semibold text-green-600 tabular-nums sm:text-3xl">
                            {registrations.filter(
                                (item) => item.status === "CONFIRMED"
                            ).length}
                        </p>
                    </div>
                </section>

                <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6">
                    <div className="mb-5">
                        <h3 className="font-semibold text-[#172033]">
                            Search and filters
                        </h3>
                        <p className="mt-1 text-xs text-[#9299a8]">
                            Find participants across your organization.
                        </p>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => {
                                setLoading(true);
                                setSearch(e.target.value);
                            }}
                            placeholder="Search name, email, phone or ID"
                            className="min-w-0 w-full rounded-xl border border-[#e2e6ef] px-4 py-3 text-sm outline-none focus:border-[#635bff]"
                        />

                        <select
                            value={eventId}
                            onChange={(e) => {
                                setLoading(true);
                                setEventId(e.target.value);
                                setTicketCategoryId("");
                            }}
                            className="min-w-0 w-full rounded-xl border border-[#e2e6ef] px-4 py-3 text-sm outline-none focus:border-[#635bff]"
                        >
                            <option value="">All events</option>
                            {events.map((event) => (
                                <option key={event.id} value={event.id}>
                                    {event.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={ticketCategoryId}
                            onChange={(e) => {
                                setLoading(true);
                                setTicketCategoryId(e.target.value);
                            }}
                            className="min-w-0 w-full rounded-xl border border-[#e2e6ef] px-4 py-3 text-sm outline-none focus:border-[#635bff]"
                        >
                            <option value="">All ticket categories</option>
                            {ticketCategories
                                .filter((ticket) => !eventId || ticket.eventId === eventId)
                                .map((ticket) => (
                                    <option key={ticket.id} value={ticket.id}>
                                        {ticket.name}
                                    </option>
                                ))}
                        </select>

                        <select
                            value={status}
                            onChange={(e) => {
                                setLoading(true);
                                setStatus(e.target.value);
                            }}
                            className="min-w-0 w-full rounded-xl border border-[#e2e6ef] px-4 py-3 text-sm outline-none focus:border-[#635bff]"
                        >
                            <option value="">All statuses</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>

                        <label className="flex min-w-0 flex-col gap-2 text-xs text-[#737d91]">
                            From date
                            <input
                                type="date"
                                value={from}
                                onChange={(e) => {
                                    setLoading(true);
                                    setFrom(e.target.value);
                                }}
                                className="w-full min-w-0 rounded-xl border border-[#e2e6ef] px-3 py-3 text-sm text-[#172033]"
                            />
                        </label>

                        <label className="flex min-w-0 flex-col gap-2 text-xs text-[#737d91]">
                            To date
                            <input
                                type="date"
                                min={from || undefined}
                                value={to}
                                onChange={(e) => {
                                    setLoading(true);
                                    setTo(e.target.value);
                                }}
                                className="w-full min-w-0 rounded-xl border border-[#e2e6ef] px-3 py-3 text-sm text-[#172033]"
                            />
                        </label>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <button
                            onClick={() => {
                                setLoading(true);
                                loadRegistrations(1);
                            }}
                            className="w-full rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5046e5] sm:w-auto"
                        >
                            Apply filters
                        </button>

                        <button
                            onClick={clearFilters}
                            className="w-full rounded-xl border border-[#e2e6ef] px-5 py-3 text-sm font-medium text-[#737d91] hover:bg-gray-50 sm:w-auto"
                        >
                            Clear filters
                        </button>
                    </div>
                </section>

                <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e9eaf0] bg-white shadow-sm">
                    <div className="border-b border-[#e9eaf0] px-4 py-4 sm:px-6">
                        <h3 className="font-semibold text-[#172033]">
                            Participants
                        </h3>
                        <p className="mt-1 text-xs text-[#9299a8]">
                            {pagination.total} registration(s) found
                        </p>
                    </div>

                    {loading ? (
                        <div className="p-8 text-center text-sm text-[#737d91] sm:p-12">
                            Loading registrations...
                        </div>
                    ) : error ? (
                        <div className="p-8 text-center sm:p-12">
                            <p className="wrap-break-word text-sm text-red-600">{error}</p>
                            <button
                                onClick={() => {
                                    setLoading(true);
                                    loadRegistrations(pagination.page);
                                }}
                                className="mt-4 font-semibold text-[#635bff]"
                            >
                                Try again
                            </button>
                        </div>
                    ) : registrations.length === 0 ? (
                        <div className="p-8 text-center sm:p-12">
                            <p className="font-semibold text-[#172033]">
                                No registrations found
                            </p>
                            <p className="mt-2 text-sm text-[#9299a8]">
                                Registrations from your events will appear here.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3 p-3 sm:p-4 xl:hidden">
                                {registrations.map((registration) => (
                                    <article
                                        key={registration.id}
                                        className="min-w-0 rounded-xl border border-[#edf0f5] p-3 sm:p-4"
                                    >
                                        <div className="flex min-w-0 items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="break-words font-semibold text-[#172033]">
                                                    {registration.fullName}
                                                </p>
                                                <p className="mt-1 break-all text-xs text-[#9299a8]">
                                                    {registration.email}
                                                </p>
                                            </div>

                                            <span
                                                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${getStatusStyle(registration.status)}`}
                                            >
                                                {registration.status}
                                            </span>
                                        </div>

                                        <div className="mt-4 grid min-w-0 grid-cols-2 gap-3 text-sm">
                                            <div className="min-w-0">
                                                <p className="text-xs text-[#9299a8]">Event</p>
                                                <p className="mt-1 break-words text-[#526078]">
                                                    {registration.event?.name || "—"}
                                                </p>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs text-[#9299a8]">Ticket</p>
                                                <p className="mt-1 break-words text-[#526078]">
                                                    {registration.ticketCategory?.name || "—"}
                                                </p>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs text-[#9299a8]">Phone</p>
                                                <p className="mt-1 break-words text-[#526078]">
                                                    {registration.phone || "—"}
                                                </p>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs text-[#9299a8]">Registered</p>
                                                <p className="mt-1 text-xs text-[#526078]">
                                                    {formatDate(registration.registeredAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 border-t border-[#edf0f5] pt-3">
                                            <Link
                                                href={`/dashboard/events/${registration.eventId}/registrations`}
                                                className="text-sm font-semibold text-[#635bff] hover:underline"
                                            >
                                                Manage event registrations →
                                            </Link>
                                        </div>
                                    </article>
                                ))}
                            </div>

                            <div className="hidden overflow-x-auto xl:block">
                                <table className="w-full min-w-225 text-left text-sm">
                                    <thead className="bg-[#f9faff] text-[#737d91]">
                                        <tr>
                                            <th className="px-5 py-4 font-medium">Attendee</th>
                                            <th className="px-5 py-4 font-medium">Registration ID</th>
                                            <th className="px-5 py-4 font-medium">Event</th>
                                            <th className="px-5 py-4 font-medium">Ticket</th>
                                            <th className="px-5 py-4 font-medium">Registered on</th>
                                            <th className="px-5 py-4 font-medium">Status</th>
                                            <th className="px-5 py-4 font-medium">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#edf0f5]">
                                        {registrations.map((registration) => (
                                            <tr key={registration.id} className="hover:bg-[#fafbff]">
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-[#172033]">
                                                        {registration.fullName}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#9299a8]">
                                                        {registration.email}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 font-mono text-xs text-[#737d91]">
                                                    {registration.registrationCode}
                                                </td>

                                                <td className="max-w-56 px-5 py-4 text-[#526078]">
                                                    <span className="break-words">
                                                        {registration.event?.name || "—"}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-[#526078]">
                                                    {registration.ticketCategory?.name || "—"}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-[#526078]">
                                                    {formatDate(registration.registeredAt)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(registration.status)}`}>
                                                        {registration.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <Link
                                                        href={`/dashboard/events/${registration.eventId}/registrations`}
                                                        className="whitespace-nowrap font-semibold text-[#635bff] hover:underline"
                                                    >
                                                        Manage
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    <div className="flex flex-col gap-3 border-t border-[#e9eaf0] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <p className="text-xs text-[#737d91] tabular-nums sm:text-sm">
                            Page {pagination.page} of {Math.max(1, pagination.totalPages)}
                            {" · "}
                            {pagination.total} registrations
                        </p>

                        <div className="flex w-full gap-2 sm:w-auto">
                            <button
                                disabled={pagination.page <= 1 || loading}
                                onClick={() => {
                                    setLoading(true);
                                    loadRegistrations(pagination.page - 1);
                                }}
                                className="flex-1 rounded-lg border border-[#e2e6ef] px-3 py-2 text-xs disabled:opacity-40 sm:flex-none sm:px-4 sm:text-sm"
                            >
                                Previous
                            </button>

                            <button
                                disabled={
                                    pagination.page >= pagination.totalPages || loading
                                }
                                onClick={() => {
                                    setLoading(true);
                                    loadRegistrations(pagination.page + 1);
                                }}
                                className="flex-1 rounded-lg border border-[#e2e6ef] px-3 py-2 text-xs disabled:opacity-40 sm:flex-none sm:px-4 sm:text-sm"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
