
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showSuccess, showError } from "@/lib/toast";

const initialForm = {
  name: "",
  description: "",
  category: "",
  mode: "OFFLINE",
  startAt: "",
  endAt: "",
  venue: "",
  location: "",
  onlineUrl: "",
  organizerName: "",
  organizerContact: "",
  bannerUrl: "",
  logoUrl: "",
  maxRegistrations: "",
};

const inputClass =
  "mt-2 w-full min-w-0 rounded-xl border border-[#e6e8ef] bg-white px-3 py-3 text-sm text-[#172033] outline-none transition focus:border-[#635bff] focus:ring-4 focus:ring-[#635bff]/10 sm:px-4";

const labelClass = "text-sm font-medium text-[#343d50]";

function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function FormField({ label, required, children }) {
  return (
    <div>
      <label className={`${labelClass} wrap-break-word`}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

export default function EditEventPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEvent() {
      try {
        const response = await fetch(`/api/events/${id}`);
        const data = await response.json();

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load event.");
        }

        const event = data.event;

        setForm({
          name: event.name || "",
          description: event.description || "",
          category: event.category || "",
          mode: event.mode || "OFFLINE",
          startAt: toDateTimeLocal(event.startAt),
          endAt: toDateTimeLocal(event.endAt),
          venue: event.venue || "",
          location: event.location || "",
          onlineUrl: event.onlineUrl || "",
          organizerName: event.organizerName || "",
          organizerContact: event.organizerContact || "",
          bannerUrl: event.bannerUrl || "",
          logoUrl: event.logoUrl || "",
          maxRegistrations: event.maxRegistrations ?? "",
        });
      } catch (err) {
        const message = err.message || "Unable to load event.";
        setError(message);
        showError(message);
      } finally {
        setLoading(false);
      }
    }

    if (id) loadEvent();
  }, [id, router]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (new Date(form.endAt) <= new Date(form.startAt)) {
      const message = "End date and time must be after the start date and time.";
      setError(message);
      showError(message);
      return;
    }

    if (form.mode === "OFFLINE" && !form.venue.trim()) {
      const message = "Please enter the event venue.";
      setError(message);
      showError(message);
      return;
    }

    if (form.mode === "ONLINE" && !form.onlineUrl.trim()) {
      const message = "Please enter the online event URL.";
      setError(message);
      showError(message);
      return;
    }

    const payload = {
      ...form,
      maxRegistrations: form.maxRegistrations
        ? Number(form.maxRegistrations)
        : null,
      venue: form.mode === "OFFLINE" ? form.venue : "",
      onlineUrl: form.mode === "ONLINE" ? form.onlineUrl : "",
    };

    try {
      setSaving(true);

      const response = await fetch(`/api/events/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.status === 401) {
        showError("Your session has expired. Please log in again.");
        router.replace("/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update event.");
      }

      showSuccess("Event updated successfully!");
      router.push(`/dashboard/events/${id}`);
      router.refresh();
    } catch (err) {
      const message = err.message || "Something went wrong.";
      setError(message);
      showError(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        Loading event details...
      </div>
    );
  }

  if (error && !form.name) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-5 text-center sm:p-8">
          <p className="wrap-break-word text-red-600">{error}</p>
          <Link
            href="/dashboard/events"
            className="mt-4 inline-block text-[#635bff]"
          >
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-w-0 bg-[#f7f8fc] lg:ml-[250px]">
      <DashboardSidebar />

      <header className="sticky top-16 z-20 flex min-h-19 items-center justify-between gap-3 border-b border-[#e9eaf0] bg-white/90 px-4 py-3 backdrop-blur-xl sm:top-18 sm:px-8 lg:top-0">
        <div className="min-w-0">
          <p className="truncate text-xs text-[#9299a8] sm:whitespace-normal">
            Workspace / Events / Edit
          </p>
          <h1 className="mt-1 text-base font-semibold text-[#172033] sm:text-lg">
            Edit event
          </h1>
        </div>

        <Link
          href={`/dashboard/events/${id}`}
          className="shrink-0 rounded-xl border border-[#e6e8ef] px-3 py-2.5 text-xs sm:px-4 sm:text-sm"
        >
          Cancel
        </Link>
      </header>

      <main className="mx-auto max-w-[1100px] p-4 sm:p-6 md:p-8 lg:p-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-6 sm:mb-8">
            <p className="text-sm font-medium text-[#635bff]">Event settings</p>
            <h2 className="mt-2 wrap-break-word text-2xl font-semibold text-[#172033] sm:text-3xl lg:text-4xl">
              Update your event.
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#737d91]">
              Change your existing event details and save your updates.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="min-w-0 space-y-4 sm:space-y-6">
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 md:p-8">
              <h3 className="mb-5 text-base font-semibold sm:mb-6 sm:text-lg">01. Basic information</h3>

              <div className="grid gap-5 sm:gap-6">
                <FormField label="Event name" required>
                  <input name="name" value={form.name} onChange={handleChange} className={inputClass} required maxLength={150} />
                </FormField>

                <FormField label="Event description" required>
                  <textarea name="description" value={form.description} onChange={handleChange} rows={5} className={inputClass} required maxLength={5000} />
                </FormField>

                <FormField label="Category" required>
                  <select name="category" value={form.category} onChange={handleChange} className={inputClass} required>
                    <option value="">Select a category</option>
                    {["Technology", "Business", "Education", "Workshop", "Conference", "Networking", "Entertainment", "Other"].map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </FormField>
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 md:p-8">
              <h3 className="mb-5 text-base font-semibold sm:mb-6 sm:text-lg">02. Date and time</h3>

              <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                <FormField label="Start date and time" required>
                  <input type="datetime-local" name="startAt" value={form.startAt} onChange={handleChange} className={inputClass} required />
                </FormField>

                <FormField label="End date and time" required>
                  <input type="datetime-local" name="endAt" value={form.endAt} onChange={handleChange} min={form.startAt || undefined} className={inputClass} required />
                </FormField>
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 md:p-8">
              <h3 className="mb-5 text-base font-semibold sm:mb-6 sm:text-lg">03. Event location</h3>

              <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                {[
                  { value: "OFFLINE", title: "In-person event", description: "Attendees visit a physical venue." },
                  { value: "ONLINE", title: "Online event", description: "Attendees join through a meeting link." },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, mode: item.value }))}
                    className={`min-w-0 rounded-xl border p-4 text-left sm:p-5 ${form.mode === item.value ? "border-[#635bff] bg-[#f7f6ff]" : "border-[#e6e8ef]"}`}
                  >
                    <p className="wrap-break-word font-semibold">{item.title}</p>
                    <p className="mt-1 wrap-break-word text-xs text-[#9299a8]">{item.description}</p>
                  </button>
                ))}
              </div>

              {form.mode === "OFFLINE" ? (
                <div className="mt-5 grid gap-5 sm:mt-6 sm:grid-cols-2 sm:gap-6">
                  <FormField label="Venue name" required>
                    <input name="venue" value={form.venue} onChange={handleChange} className={inputClass} required />
                  </FormField>

                  <FormField label="Location / Address">
                    <input name="location" value={form.location} onChange={handleChange} className={inputClass} />
                  </FormField>
                </div>
              ) : (
                <div className="mt-5 sm:mt-6">
                  <FormField label="Online meeting URL" required>
                    <input type="url" name="onlineUrl" value={form.onlineUrl} onChange={handleChange} className={inputClass} required />
                  </FormField>
                </div>
              )}
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 md:p-8">
              <h3 className="mb-5 text-base font-semibold sm:mb-6 sm:text-lg">04. Organizer information</h3>

              <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                <FormField label="Organizer name" required>
                  <input name="organizerName" value={form.organizerName} onChange={handleChange} className={inputClass} required />
                </FormField>

                <FormField label="Organizer contact" required>
                  <input name="organizerContact" value={form.organizerContact} onChange={handleChange} className={inputClass} required />
                </FormField>
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 md:p-8">
              <h3 className="mb-5 text-base font-semibold sm:mb-6 sm:text-lg">05. Event branding</h3>

              <div className="grid gap-5 sm:gap-6">
                <FormField label="Banner image URL">
                  <input type="url" name="bannerUrl" value={form.bannerUrl} onChange={handleChange} className={inputClass} />
                </FormField>

                <FormField label="Event logo URL">
                  <input type="url" name="logoUrl" value={form.logoUrl} onChange={handleChange} className={inputClass} />
                </FormField>
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 md:p-8">
              <h3 className="mb-5 text-base font-semibold sm:mb-6 sm:text-lg">06. Registration capacity</h3>

              <FormField label="Maximum registrations">
                <input type="number" name="maxRegistrations" value={form.maxRegistrations} onChange={handleChange} min="1" step="1" className={inputClass} />
              </FormField>
            </section>

            {error && (
              <div className="wrap-break-word rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse justify-between gap-3 pb-8 sm:flex-row sm:pb-10">
              <Link href={`/dashboard/events/${id}`} className="rounded-xl border bg-white px-6 py-3 text-center text-sm">
                Cancel
              </Link>

              <button type="submit" disabled={saving} className="rounded-xl bg-[#635bff] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60 sm:px-7">
                {saving ? "Saving changes..." : "Save event changes →"}
              </button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
