
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  "mt-2 w-full min-w-0 rounded-xl border border-[#e6e8ef] bg-white px-3 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#a5abba] focus:border-[#635bff] focus:ring-4 focus:ring-[#635bff]/10 sm:px-4";

const labelClass = "text-sm font-medium text-[#343d50]";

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

export default function CreateEventPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      setLoading(true);

      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.status === 401) {
        showError("Your session has expired. Please log in again.");
        router.replace("/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create event.");
      }

      showSuccess("Event created successfully!");
      router.push("/dashboard/events");
      router.refresh();
    } catch (err) {
      const message = err.message || "Something went wrong.";
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen min-w-0 bg-[#f7f8fc] lg:ml-[250px]">
      <DashboardSidebar />

      <header className="sticky top-16 z-20 flex min-h-19 items-center justify-between gap-3 border-b border-[#e9eaf0] bg-white/90 px-4 py-3 backdrop-blur-xl sm:top-18 sm:px-8 lg:top-0 lg:px-10">
        <div className="min-w-0">
          <p className="truncate text-xs text-[#9299a8] sm:whitespace-normal">
            Workspace / Events / Create
          </p>
          <h1 className="mt-1 text-base font-semibold text-[#172033] sm:text-lg">
            Create event
          </h1>
        </div>

        <Link
          href="/dashboard/events"
          className="shrink-0 rounded-xl border border-[#e6e8ef] px-3 py-2.5 text-xs font-medium text-[#737d91] transition hover:bg-[#f7f8fc] sm:px-4 sm:text-sm"
        >
          Cancel
        </Link>
      </header>

      <main className="mx-auto max-w-[1100px] min-w-0 p-4 sm:p-6 md:p-8 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-6 sm:mb-8">
            <p className="text-sm font-medium text-[#635bff]">
              Event setup
            </p>
            <h2 className="mt-2 wrap-break-word text-2xl font-semibold tracking-tight text-[#172033] sm:text-3xl lg:text-4xl">
              Bring your event to life.
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#737d91]">
              Add your event details. You can customize its landing page and
              registration form after creating it.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="min-w-0 space-y-4 sm:space-y-6">
            {/* Basic information */}
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6 lg:p-8">
              <div className="mb-5 sm:mb-7">
                <h3 className="text-base font-semibold text-[#172033] sm:text-lg">
                  01. Basic information
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#9299a8]">
                  Tell people what your event is about.
                </p>
              </div>

              <div className="grid gap-5 sm:gap-6">
                <FormField label="Event name" required>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Full Stack Developer Meetup"
                    className={inputClass}
                    required
                    maxLength={150}
                  />
                </FormField>

                <FormField label="Event description" required>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your event, what attendees can expect, and why they should join..."
                    rows={5}
                    className={`${inputClass} resize-y`}
                    required
                    maxLength={5000}
                  />
                  <p className="mt-1 text-right text-xs text-[#a0a5b2] tabular-nums">
                    {form.description.length}/5000
                  </p>
                </FormField>

                <FormField label="Category" required>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select a category</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                    <option value="Education">Education</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Conference">Conference</option>
                    <option value="Networking">Networking</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Other">Other</option>
                  </select>
                </FormField>
              </div>
            </section>

            {/* Schedule */}
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6 lg:p-8">
              <div className="mb-5 sm:mb-7">
                <h3 className="text-base font-semibold text-[#172033] sm:text-lg">
                  02. Date and time
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#9299a8]">
                  When will your event take place?
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                <FormField label="Start date and time" required>
                  <input
                    type="datetime-local"
                    name="startAt"
                    value={form.startAt}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </FormField>

                <FormField label="End date and time" required>
                  <input
                    type="datetime-local"
                    name="endAt"
                    value={form.endAt}
                    onChange={handleChange}
                    min={form.startAt || undefined}
                    className={inputClass}
                    required
                  />
                </FormField>
              </div>
            </section>

            {/* Event mode */}
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6 lg:p-8">
              <div className="mb-5 sm:mb-7">
                <h3 className="text-base font-semibold text-[#172033] sm:text-lg">
                  03. Event location
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#9299a8]">
                  Choose how attendees will participate.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    value: "OFFLINE",
                    title: "In-person event",
                    description: "Attendees will visit a physical venue.",
                    icon: "⌖",
                  },
                  {
                    value: "ONLINE",
                    title: "Online event",
                    description: "Attendees will join through a meeting link.",
                    icon: "↗",
                  },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        mode: item.value,
                      }))
                    }
                    className={`min-w-0 rounded-xl border p-4 text-left transition sm:p-5 ${form.mode === item.value
                      ? "border-[#635bff] bg-[#f7f6ff] ring-2 ring-[#635bff]/10"
                      : "border-[#e6e8ef] hover:border-[#c9c6ff]"
                      }`}
                  >
                    <span className="text-2xl text-[#635bff]">
                      {item.icon}
                    </span>
                    <p className="mt-3 wrap-break-word font-semibold text-[#172033]">
                      {item.title}
                    </p>
                    <p className="mt-1 wrap-break-word text-xs text-[#9299a8]">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>

              {form.mode === "OFFLINE" ? (
                <div className="mt-5 grid gap-5 sm:mt-6 sm:grid-cols-2 sm:gap-6">
                  <FormField label="Venue name" required>
                    <input
                      name="venue"
                      value={form.venue}
                      onChange={handleChange}
                      placeholder="e.g. Sri Sri Banquet Hall"
                      className={inputClass}
                      required
                    />
                  </FormField>

                  <FormField label="Location / Address">
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="City, state, or complete address"
                      className={inputClass}
                    />
                  </FormField>
                </div>
              ) : (
                <div className="mt-5 sm:mt-6">
                  <FormField label="Online meeting URL" required>
                    <input
                      type="url"
                      name="onlineUrl"
                      value={form.onlineUrl}
                      onChange={handleChange}
                      placeholder="https://meet.google.com/..."
                      className={inputClass}
                      required
                    />
                  </FormField>
                </div>
              )}
            </section>

            {/* Organizer */}
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6 lg:p-8">
              <div className="mb-5 sm:mb-7">
                <h3 className="text-base font-semibold text-[#172033] sm:text-lg">
                  04. Organizer information
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#9299a8]">
                  Add the contact details for your event organizer.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                <FormField label="Organizer name" required>
                  <input
                    name="organizerName"
                    value={form.organizerName}
                    onChange={handleChange}
                    placeholder="Your organization or organizer name"
                    className={inputClass}
                    required
                  />
                </FormField>

                <FormField label="Organizer contact" required>
                  <input
                    name="organizerContact"
                    value={form.organizerContact}
                    onChange={handleChange}
                    placeholder="Email or phone number"
                    className={inputClass}
                    required
                  />
                </FormField>
              </div>
            </section>

            {/* Media */}
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6 lg:p-8">
              <div className="mb-5 sm:mb-7">
                <h3 className="text-base font-semibold text-[#172033] sm:text-lg">
                  05. Event branding
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#9299a8]">
                  Add image URLs. You can customize your event page later.
                </p>
              </div>

              <div className="grid gap-5 sm:gap-6">
                <FormField label="Banner image URL">
                  <input
                    type="url"
                    name="bannerUrl"
                    value={form.bannerUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/event-banner.jpg"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Event logo URL">
                  <input
                    type="url"
                    name="logoUrl"
                    value={form.logoUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/event-logo.png"
                    className={inputClass}
                  />
                </FormField>
              </div>
            </section>

            {/* Capacity */}
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 shadow-sm sm:p-6 lg:p-8">
              <div className="mb-5 sm:mb-7">
                <h3 className="text-base font-semibold text-[#172033] sm:text-lg">
                  06. Registration capacity
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#9299a8]">
                  Set an optional maximum number of attendees.
                </p>
              </div>

              <FormField label="Maximum registrations">
                <input
                  type="number"
                  name="maxRegistrations"
                  value={form.maxRegistrations}
                  onChange={handleChange}
                  placeholder="Leave empty for unlimited registrations"
                  min="1"
                  step="1"
                  className={inputClass}
                />
              </FormField>
            </section>

            {error && (
              <div className="wrap-break-word rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse justify-between gap-3 pb-8 sm:flex-row sm:pb-10">
              <Link
                href="/dashboard/events"
                className="w-full rounded-xl border border-[#e6e8ef] bg-white px-6 py-3 text-center text-sm font-medium text-[#737d91] transition hover:bg-[#f7f8fc] sm:w-auto"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#635bff] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#635bff]/20 transition hover:-translate-y-0.5 hover:bg-[#5046e5] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-7"
              >
                {loading ? "Creating event..." : "Create event →"}
              </button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
