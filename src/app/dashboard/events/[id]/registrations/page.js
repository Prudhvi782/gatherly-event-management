
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showSuccess, showError, showInfo } from "@/lib/toast";
import ConfirmDialog from "@/components/confirm-dialog";

export default function EventRegistrationsPage() {
    const { id } = useParams();

    const [registrations, setRegistrations] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        totalPages: 0,
    });

    const [search, setSearch] = useState("");
    const [ticketCategoryId, setTicketCategoryId] = useState("");
    const [status, setStatus] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState("");
    const [selectedRegistration, setSelectedRegistration] = useState(null);
    const [pendingRegistrationAction, setPendingRegistrationAction] = useState(null);

    const loadRegistrations = useCallback(async (page = 1) => {
        try {
            const query = new URLSearchParams({
                page: String(page),
                limit: "20",
            });

            if (search.trim()) query.set("search", search.trim());
            if (ticketCategoryId) query.set("ticketCategoryId", ticketCategoryId);
            if (status) query.set("status", status);
            if (from) query.set("from", from);
            if (to) query.set("to", to);

            const response = await fetch(
                `/api/events/${id}/registrations?${query.toString()}`
            );

            setError("");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load registrations.");
            }

            setRegistrations(data.registrations || []);
            setPagination(data.pagination);
        } catch (err) {
            const message = err.message || "Unable to load registrations.";
            setError(message);
            showError(message);
        } finally {
            setLoading(false);
        }
    }, [id, search, ticketCategoryId, status, from, to]);

    useEffect(() => {
        async function loadTickets() {
            try {
                const response = await fetch(`/api/events/${id}/tickets`);
                const data = await response.json();

                if (response.ok) {
                    setTickets(data.tickets || []);
                }
            } catch (err) {
                console.error("Unable to load ticket categories:", err);
            }
        }

        loadTickets();
    }, [id]);

    useEffect(() => {
        async function initialize() {
            await loadRegistrations(1);
        }

        initialize();
    }, [loadRegistrations]);

    function exportCSV() {
        showInfo("Preparing your registrations CSV export...");
        window.location.href = `/api/events/${id}/registrations/export`;
    }

    function updateRegistrationStatus(registration, newStatus) {
        setPendingRegistrationAction({ registration, newStatus });
    }

    async function confirmRegistrationAction() {
        if (!pendingRegistrationAction) return;

        const { registration, newStatus } = pendingRegistrationAction;

        try {
            setActionLoading(registration.id);
            setError("");

            const response = await fetch(
                `/api/events/${id}/registrations/${registration.id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status: newStatus }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to update registration.");
            }

            setPendingRegistrationAction(null);
            setLoading(true);
            await loadRegistrations(pagination.page);
        } catch (err) {
            setError(err.message || "Unable to update registration.");
        } finally {
            setActionLoading("");
        }
    }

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

    return (
        <div className="min-h-screen min-w-0 bg-[#f7f8fc]">
            <DashboardSidebar />

            <main className="min-h-screen min-w-0 lg:ml-[250px]">
                <header className="sticky top-16 z-20 flex min-h-19 items-center justify-between gap-3 border-b border-[#e8eaf1] bg-white px-4 py-3 sm:top-18 sm:px-6 sm:py-4 lg:top-0 lg:px-8">
                    <div className="min-w-0">
                        <p className="truncate text-xs text-[#8791a5] sm:text-sm sm:whitespace-normal">
                            Events / Manage / Registrations
                        </p>
                        <h1 className="mt-1 text-base font-semibold text-[#172033] sm:text-xl">
                            Event registrations
                        </h1>
                    </div>

                    <Link
                        href={`/dashboard/events/${id}`}
                        className="shrink-0 whitespace-nowrap rounded-xl border border-[#e2e6ef] px-3 py-2.5 text-xs font-medium text-[#172033] hover:bg-gray-50 sm:px-4 sm:text-sm"
                    >
                        Back to event
                    </Link>
                </header>

                <section className="min-w-0 p-4 sm:p-6 md:p-8 lg:p-10">
                    <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
                        <div className="min-w-0">
                            <h2 className="wrap-break-word text-xl font-semibold text-[#172033] sm:text-2xl">
                                Participants
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-[#737d91]">
                                Search, filter and export your event attendees.
                            </p>
                        </div>

                        <button
                            onClick={exportCSV}
                            className="w-full rounded-xl bg-[#5546ed] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4537d5] sm:w-auto"
                        >
                            Export CSV
                        </button>
                    </div>

                    <div className="mb-5 grid gap-4 sm:mb-6 sm:grid-cols-3">
                        <div className="min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-4 sm:p-5">
                            <p className="text-sm text-[#737d91]">Matching registrations</p>
                            <p className="mt-2 text-2xl font-semibold text-[#172033] tabular-nums sm:text-3xl">
                                {pagination.total}
                            </p>
                        </div>

                        <div className="min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-4 sm:p-5">
                            <p className="text-sm text-[#737d91]">Confirmed on this page</p>
                            <p className="mt-2 text-2xl font-semibold text-green-600 tabular-nums sm:text-3xl">
                                {registrations.filter((item) => item.status === "CONFIRMED").length}
                            </p>
                        </div>

                        <div className="min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-4 sm:p-5">
                            <p className="text-sm text-[#737d91]">Cancelled on this page</p>
                            <p className="mt-2 text-2xl font-semibold text-red-500 tabular-nums sm:text-3xl">
                                {registrations.filter((item) => item.status === "CANCELLED").length}
                            </p>
                        </div>
                    </div>

                    <div className="mb-5 min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-4 sm:p-5">
                        <div className="grid min-w-0 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-5">
                            <input
                                value={search}
                                onChange={(event) => {
                                    setLoading(true);
                                    setSearch(event.target.value);
                                }}
                                placeholder="Search name, email, phone or ID"
                                className="w-full min-w-0 rounded-xl border border-[#e2e6ef] px-3 py-3 text-sm outline-none focus:border-[#635bff] sm:px-4 xl:col-span-2"
                            />

                            <select
                                value={ticketCategoryId}
                                onChange={(event) => {
                                    setLoading(true);
                                    setTicketCategoryId(event.target.value);
                                }}
                                className="w-full min-w-0 rounded-xl border border-[#e2e6ef] px-3 py-3 text-sm outline-none focus:border-[#635bff] sm:px-4"
                            >
                                <option value="">All ticket categories</option>
                                {tickets.map((ticket) => (
                                    <option key={ticket.id} value={ticket.id}>
                                        {ticket.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={status}
                                onChange={(event) => {
                                    setLoading(true);
                                    setStatus(event.target.value);
                                }}
                                className="w-full min-w-0 rounded-xl border border-[#e2e6ef] px-3 py-3 text-sm outline-none focus:border-[#635bff] sm:px-4"
                            >
                                <option value="">All statuses</option>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>

                            <button
                                onClick={() => {
                                    setLoading(true);
                                    setSearch("");
                                    setTicketCategoryId("");
                                    setStatus("");
                                    setFrom("");
                                    setTo("");
                                }}
                                className="w-full rounded-xl border border-[#e2e6ef] px-3 py-3 text-sm font-medium hover:bg-gray-50 sm:px-4"
                            >
                                Clear filters
                            </button>
                        </div>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:gap-4">
                            <label className="flex flex-col gap-2 text-sm text-[#737d91]">
                                From date
                                <input
                                    type="date"
                                    value={from}
                                    onChange={(event) => {
                                        setLoading(true);
                                        setFrom(event.target.value);
                                    }}
                                    className="w-full rounded-xl border border-[#e2e6ef] px-3 py-2.5 text-[#172033] sm:w-auto"
                                />
                            </label>

                            <label className="flex flex-col gap-2 text-sm text-[#737d91]">
                                To date
                                <input
                                    type="date"
                                    value={to}
                                    min={from || undefined}
                                    onChange={(event) => {
                                        setLoading(true);
                                        setTo(event.target.value);
                                    }}
                                    className="w-full rounded-xl border border-[#e2e6ef] px-3 py-2.5 text-[#172033] sm:w-auto"
                                />
                            </label>

                            <button
                                onClick={() => {
                                    setLoading(true);
                                    loadRegistrations(1);
                                }}
                                className="w-full rounded-xl bg-[#5546ed] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4537d5] sm:w-auto"
                            >
                                Apply filters
                            </button>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-[#e8eaf1] bg-white">
                        <div className="border-b border-[#e8eaf1] px-4 py-4 sm:px-5">
                            <h3 className="font-semibold text-[#172033]">
                                Registration list
                            </h3>
                        </div>

                        {loading ? (
                            <div className="p-8 text-center text-sm text-[#737d91] sm:p-12">
                                Loading registrations...
                            </div>
                        ) : error ? (
                            <div className="wrap-break-word p-8 text-center text-sm text-red-600 sm:p-12">
                                {error}
                                <button
                                    onClick={() => {
                                        setLoading(true);
                                        loadRegistrations(pagination.page);
                                    }}
                                    className="ml-2 font-semibold underline"
                                >
                                    Retry
                                </button>
                            </div>
                        ) : registrations.length === 0 ? (
                            <div className="p-8 text-center sm:p-12">
                                <p className="font-semibold text-[#172033]">
                                    No registrations found
                                </p>
                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#737d91]">
                                    Registrations will appear here when attendees register.
                                </p>
                            </div>
                        ) : (
                            <>
                            <div className="space-y-3 p-4 xl:hidden">
                                {registrations.map((registration) => (
                                    <article
                                        key={registration.id}
                                        className="min-w-0 rounded-xl border border-[#edf0f5] p-4"
                                    >
                                        <div className="flex min-w-0 items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="wrap-break-word font-semibold text-[#172033]">
                                                    {registration.fullName}
                                                </p>
                                                <p className="mt-1 wrap-break-word text-xs text-[#8791a5]">
                                                    {registration.email}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${registration.status === "CONFIRMED"
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-red-50 text-red-600"
                                                    }`}
                                            >
                                                {registration.status}
                                            </span>
                                        </div>

                                        <dl className="mt-4 grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                            <div className="col-span-2 min-w-0">
                                                <dt className="text-xs text-[#8791a5]">Registration ID</dt>
                                                <dd className="mt-1 break-all font-mono text-xs text-[#737d91]">
                                                    {registration.registrationCode}
                                                </dd>
                                            </div>
                                            <div className="min-w-0">
                                                <dt className="text-xs text-[#8791a5]">Phone</dt>
                                                <dd className="mt-1 wrap-break-word text-[#526078]">
                                                    {registration.phone || "—"}
                                                </dd>
                                            </div>
                                            <div className="min-w-0">
                                                <dt className="text-xs text-[#8791a5]">Ticket</dt>
                                                <dd className="mt-1 wrap-break-word text-[#526078]">
                                                    {registration.ticketCategory?.name || "—"}
                                                </dd>
                                            </div>
                                            <div className="col-span-2 min-w-0">
                                                <dt className="text-xs text-[#8791a5]">Registered on</dt>
                                                <dd className="mt-1 wrap-break-word text-[#526078] tabular-nums">
                                                    {formatDate(registration.registeredAt)}
                                                </dd>
                                            </div>
                                        </dl>

                                        <div className="mt-4 border-t border-[#edf0f5] pt-3">
                                            {registration.status === "CONFIRMED" ? (
                                                <button
                                                    onClick={() =>
                                                        updateRegistrationStatus(registration, "CANCELLED")
                                                    }
                                                    disabled={actionLoading === registration.id}
                                                    className="w-full rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 sm:w-auto"
                                                >
                                                    {actionLoading === registration.id ? "Please wait..." : "Cancel"}
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() =>
                                                        updateRegistrationStatus(registration, "CONFIRMED")
                                                    }
                                                    disabled={actionLoading === registration.id}
                                                    className="w-full rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50 sm:w-auto"
                                                >
                                                    {actionLoading === registration.id ? "Please wait..." : "Confirm"}
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>

                            <div className="hidden overflow-x-auto xl:block">
                                <table className="w-full min-w-[900px] text-left text-sm">
                                    <thead className="bg-[#f9faff] text-[#737d91]">
                                        <tr>
                                            <th className="px-5 py-4 font-medium">Attendee</th>
                                            <th className="px-5 py-4 font-medium">Registration ID</th>
                                            <th className="px-5 py-4 font-medium">Phone</th>
                                            <th className="px-5 py-4 font-medium">Ticket</th>
                                            <th className="px-5 py-4 font-medium">Registered on</th>
                                            <th className="px-5 py-4 font-medium">Status</th>
                                            <th className="px-5 py-4 font-medium">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#edf0f5]">
                                        {registrations.map((registration) => (
                                            <tr key={registration.id} className="hover:bg-[#fafbff]">
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-[#172033]">
                                                        {registration.fullName}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#8791a5]">
                                                        {registration.email}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 font-mono text-xs text-[#737d91]">
                                                    {registration.registrationCode}
                                                </td>

                                                <td className="px-5 py-4 text-[#526078]">
                                                    {registration.phone || "—"}
                                                </td>

                                                <td className="px-5 py-4 text-[#526078]">
                                                    {registration.ticketCategory?.name || "—"}
                                                </td>

                                                <td className="px-5 py-4 text-[#526078]">
                                                    {formatDate(registration.registeredAt)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${registration.status === "CONFIRMED"
                                                            ? "bg-green-50 text-green-700"
                                                            : "bg-red-50 text-red-600"
                                                            }`}
                                                    >
                                                        {registration.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    {registration.status === "CONFIRMED" ? (
                                                        <button
                                                            onClick={() =>
                                                                updateRegistrationStatus(registration, "CANCELLED")
                                                            }
                                                            disabled={actionLoading === registration.id}
                                                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            {actionLoading === registration.id ? "Please wait..." : "Cancel"}
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() =>
                                                                updateRegistrationStatus(registration, "CONFIRMED")
                                                            }
                                                            disabled={actionLoading === registration.id}
                                                            className="rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
                                                        >
                                                            {actionLoading === registration.id ? "Please wait..." : "Confirm"}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            </>
                        )}

                        <div className="flex flex-col gap-3 border-t border-[#e8eaf1] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                            <p className="text-xs text-[#737d91] sm:text-sm">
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
                                    className="flex-1 rounded-lg border border-[#e2e6ef] px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-4 sm:text-sm"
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
                                    className="flex-1 rounded-lg border border-[#e2e6ef] px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-4 sm:text-sm"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>


            <ConfirmDialog
                isOpen={Boolean(pendingRegistrationAction)}
                title={
                    pendingRegistrationAction?.newStatus === "CANCELLED"
                        ? "Cancel registration?"
                        : "Confirm registration?"
                }
                description={
                    pendingRegistrationAction
                        ? `Are you sure you want to ${pendingRegistrationAction.newStatus === "CANCELLED"
                            ? "cancel"
                            : "confirm"
                        } the registration for ${pendingRegistrationAction.registration.fullName}?`
                        : ""
                }
                confirmText={
                    pendingRegistrationAction?.newStatus === "CANCELLED"
                        ? "Cancel Registration"
                        : "Confirm Registration"
                }
                cancelText="Go Back"
                variant={
                    pendingRegistrationAction?.newStatus === "CANCELLED"
                        ? "danger"
                        : "default"
                }
                loading={Boolean(actionLoading)}
                onConfirm={confirmRegistrationAction}
                onCancel={() => setPendingRegistrationAction(null)}
            />


        </div>
    );
}
