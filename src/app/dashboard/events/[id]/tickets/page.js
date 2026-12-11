
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showSuccess, showError } from "@/lib/toast";
import ConfirmDialog from "@/components/confirm-dialog";

const EMPTY_FORM = {
  name: "",
  description: "",
  capacity: "50",
};

export default function TicketManagementPage() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingDeleteTicket, setPendingDeleteTicket] = useState(null);
  const [deletingTicket, setDeletingTicket] = useState(false);

  const loadTickets = useCallback(async () => {
    try {
      const [eventResponse, ticketResponse] = await Promise.all([
        fetch(`/api/events/${id}`),
        fetch(`/api/events/${id}/tickets`),
      ]);

      setError("");
      const eventData = await eventResponse.json();
      const ticketData = await ticketResponse.json();

      if (!eventResponse.ok || !ticketResponse.ok) {
        throw new Error(
          eventData.message ||
          ticketData.message ||
          "Unable to load ticket categories."
        );
      }

      setEvent(eventData.event);
      setTickets(ticketData.tickets || []);
    } catch (err) {
      const message = err.message || "Unable to load ticket categories.";
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    async function initialize() {
      await loadTickets();
    }

    initialize();
  }, [loadTickets]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const capacity = Number(form.capacity);

      if (!Number.isInteger(capacity) || capacity < 1) {
        throw new Error("Enter a valid ticket capacity.");
      }

      const response = await fetch(
        editingId
          ? `/api/events/${id}/tickets/${editingId}`
          : `/api/events/${id}/tickets`,
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description.trim(),
            capacity,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save ticket category.");
      }

      resetForm();
      setLoading(true);
      await loadTickets();

      setMessage(
        editingId
          ? "Ticket category updated successfully."
          : "Ticket category created successfully."
      );
      showSuccess(
        editingId
          ? "Ticket category updated successfully!"
          : "Ticket category created successfully!"
      );
    } catch (err) {
      const message = err.message || "Unable to save ticket category.";
      setError(message);
      showError(message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(ticket) {
    setEditingId(ticket.id);
    setForm({
      name: ticket.name || "",
      description: ticket.description || "",
      capacity: String(ticket.capacity),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleTicket(ticket) {
    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/events/${id}/tickets/${ticket.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !ticket.isActive }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update ticket status.");
      }

      setLoading(true);
      await loadTickets();
      setMessage("Ticket status updated successfully.");

      showSuccess(
        ticket.isActive
          ? "Ticket category deactivated successfully!"
          : "Ticket category activated successfully!"
      );
    } catch (err) {
      const message = err.message || "Unable to update ticket status.";
      setError(message);
      showError(message);
    }
  }


  function deleteTicket(ticket) {
    setPendingDeleteTicket(ticket);
  }

  async function confirmDeleteTicket() {
    if (!pendingDeleteTicket) return;

    try {
      setDeletingTicket(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/events/${id}/tickets/${pendingDeleteTicket.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete ticket category."
        );
      }

      setLoading(true);
      await loadTickets();
      setMessage("Ticket category deleted successfully.");
      setPendingDeleteTicket(null);
    } catch (err) {
      setError(err.message || "Unable to delete ticket category.");
    } finally {
      setDeletingTicket(false);
    }
  }


  const totalCapacity = tickets.reduce(
    (total, ticket) => total + ticket.capacity,
    0
  );

  const totalSold = tickets.reduce(
    (total, ticket) => total + ticket.soldCount,
    0
  );

  const totalRemaining = tickets.reduce(
    (total, ticket) => total + ticket.remainingSeats,
    0
  );

  if (loading) {
    return (
      <div className="min-h-screen min-w-0 bg-[#f7f8fc]">
        <DashboardSidebar />
        <main className="min-w-0 p-4 sm:p-6 lg:ml-[250px] lg:p-8">
          <p className="text-sm text-slate-500">Loading tickets...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-w-0 bg-[#f7f8fc]">
      <DashboardSidebar />

      <main className="min-h-screen min-w-0 lg:ml-[250px]">
        <header className="sticky top-16 z-20 flex min-h-19 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:top-18 sm:px-6 sm:py-4 lg:top-0 lg:px-8">
          <div className="min-w-0">
            <p className="truncate text-xs text-slate-400 sm:whitespace-normal">
              Events / {event?.name} / Tickets
            </p>
            <h1 className="mt-1 text-base font-semibold text-slate-900 sm:text-xl">
              Ticket Management
            </h1>
          </div>

          <Link
            href={`/dashboard/events/${id}`}
            className="shrink-0 whitespace-nowrap rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:px-4 sm:text-sm"
          >
            Back to event
          </Link>
        </header>

        <div className="container-shell min-w-0 py-6 sm:py-8">
          <div>
            <h2 className="wrap-break-word text-xl font-semibold text-slate-900 sm:text-2xl">
              Ticket categories
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Create and manage ticket categories and registration capacity.
            </p>
          </div>

          {error && (
            <div className="mt-6 wrap-break-word rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:px-5">
              {error}
            </div>
          )}

          {message && (
            <div className="mt-6 wrap-break-word rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 sm:px-5">
              {message}
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-3">
            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <p className="text-sm text-slate-500">Total capacity</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
                {totalCapacity}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <p className="text-sm text-slate-500">Tickets registered</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
                {totalSold}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <p className="text-sm text-slate-500">Remaining seats</p>
              <p className="mt-2 text-2xl font-semibold text-indigo-600 tabular-nums sm:text-3xl">
                {totalRemaining}
              </p>
            </div>
          </div>

          <div className="mt-6 grid min-w-0 items-start gap-5 sm:mt-8 sm:gap-8 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <h3 className="wrap-break-word text-lg font-semibold text-slate-900">
                {editingId ? "Edit ticket category" : "Create ticket category"}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                All tickets are free for this assignment.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 min-w-0 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Ticket name *
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="e.g. General Admission"
                    className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-indigo-500 sm:px-4"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Describe what this ticket includes..."
                    className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-indigo-500 sm:px-4"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Ticket capacity *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    step={1}
                    value={form.capacity}
                    onChange={(e) =>
                      setForm({ ...form, capacity: e.target.value })
                    }
                    className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-indigo-500 sm:px-4"
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    Total number of registrations allowed for this category.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:flex-1"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update ticket"
                        : "Create ticket"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 sm:w-auto"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="min-w-0">
              <div className="mb-4 flex min-w-0 items-center justify-between gap-3">
                <div>
                  <h3 className="wrap-break-word text-base font-semibold text-slate-900 sm:text-lg">
                    Your ticket categories
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {tickets.length} categories created
                  </p>
                </div>
              </div>

              {tickets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center sm:px-6 sm:py-16">
                  <div className="text-3xl">🎟️</div>
                  <h4 className="mt-4 font-semibold text-slate-900">
                    No ticket categories yet
                  </h4>
                  <p className="mt-2 text-sm text-slate-500">
                    Create your first category using the form.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {tickets.map((ticket) => {
                    const percentage =
                      ticket.capacity > 0
                        ? (ticket.soldCount / ticket.capacity) * 100
                        : 0;

                    return (
                      <article
                        key={ticket.id}
                        className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="wrap-break-word text-base font-semibold text-slate-900 sm:text-lg">
                                {ticket.name}
                              </h4>
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${ticket.isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                                  }`}
                              >
                                {ticket.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>

                            <p className="mt-2 wrap-break-word text-sm text-slate-500">
                              {ticket.description || "No description provided."}
                            </p>
                          </div>

                          <span className="shrink-0 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 sm:text-sm">
                            Free
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
                          <div className="min-w-0">
                            <p className="text-xs text-slate-400">Capacity</p>
                            <p className="mt-1 font-semibold text-slate-900 tabular-nums">
                              {ticket.capacity}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-400">Registered</p>
                            <p className="mt-1 font-semibold text-slate-900 tabular-nums">
                              {ticket.soldCount}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-400">Available</p>
                            <p className="mt-1 font-semibold text-indigo-600 tabular-nums">
                              {ticket.remainingSeats}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5">
                          <div className="mb-2 flex justify-between gap-3 text-xs text-slate-500">
                            <span>Registration progress</span>
                            <span className="shrink-0 tabular-nums">{Math.round(percentage)}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-500"
                              style={{
                                width: `${Math.min(percentage, 100)}%`,
                              }}
                            />
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                          <button
                            onClick={() => startEditing(ticket)}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => toggleTicket(ticket)}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {ticket.isActive ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            onClick={() => deleteTicket(ticket)}
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteTicket)}
        title="Delete ticket category?"
        description={
          pendingDeleteTicket
            ? `Are you sure you want to delete "${pendingDeleteTicket.name}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete Ticket"
        cancelText="Keep Ticket"
        variant="danger"
        loading={deletingTicket}
        onConfirm={confirmDeleteTicket}
        onCancel={() => setPendingDeleteTicket(null)}
      />

    </div>
  );
}
