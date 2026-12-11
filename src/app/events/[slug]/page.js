
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { showSuccess, showError } from "@/lib/toast";

export default function PublicEventPage() {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState("");
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    async function loadEvent() {
      try {
        const response = await fetch(`/api/public/events/${slug}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Event not found.");
        }

        setEvent(data.event);

        const availableTicket = data.event.ticketCategories.find(
          (ticket) => ticket.remainingSeats > 0
        );

        if (availableTicket) {
          setSelectedTicket(availableTicket.id);
        }
      } catch (err) {
        const message = err.message || "Unable to load event.";
        setError(message);
        showError(message);
      } finally {
        setLoading(false);
      }
    }

    if (slug) loadEvent();
  }, [slug]);

  function updateAnswer(fieldKey, value) {
    setAnswers((previous) => ({
      ...previous,
      [fieldKey]: value,
    }));
  }

  async function handleSubmit(eventObject) {
    eventObject.preventDefault();
    setError("");

    if (!selectedTicket) {
      const message = "Please select an available ticket category.";
      setError(message);
      showError(message);
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`/api/public/events/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketCategoryId: selectedTicket,
          answers,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess(data.registration);
      showSuccess("Registration completed successfully!");
    } catch (err) {
      const message = err.message || "Registration failed. Please try again.";
      setError(message);
      showError(message);
    } finally {
      setSubmitting(false);
    }
  }

  function formatDate(value) {
    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
    });
  }

  function renderField(field) {
    const commonClass =
      "mt-2 w-full rounded-xl border border-[#e2e6ef] bg-white px-4 py-3 text-sm outline-none focus:border-[#635bff]";

    const value = answers[field.fieldKey] ?? "";
    const options = Array.isArray(field.options) ? field.options : [];

    switch (field.type) {
      case "LONG_TEXT":
        return (
          <textarea
            className={commonClass}
            rows={4}
            value={value}
            required={field.isRequired}
            onChange={(e) => updateAnswer(field.fieldKey, e.target.value)}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        );

      case "EMAIL":
        return (
          <input
            type="email"
            className={commonClass}
            value={value}
            required={field.isRequired}
            onChange={(e) => updateAnswer(field.fieldKey, e.target.value)}
            placeholder="Enter your email"
          />
        );

      case "PHONE":
        return (
          <input
            type="tel"
            className={commonClass}
            value={value}
            required={field.isRequired}
            onChange={(e) => updateAnswer(field.fieldKey, e.target.value)}
            placeholder="Enter your phone number"
          />
        );

      case "NUMBER":
        return (
          <input
            type="number"
            className={commonClass}
            value={value}
            required={field.isRequired}
            onChange={(e) =>
              updateAnswer(
                field.fieldKey,
                e.target.value === "" ? "" : Number(e.target.value)
              )
            }
            placeholder="Enter a number"
          />
        );

      case "DATE":
        return (
          <input
            type="date"
            className={commonClass}
            value={value}
            required={field.isRequired}
            onChange={(e) => updateAnswer(field.fieldKey, e.target.value)}
          />
        );

      case "DROPDOWN":
        return (
          <select
            className={commonClass}
            value={value}
            required={field.isRequired}
            onChange={(e) => updateAnswer(field.fieldKey, e.target.value)}
          >
            <option value="">Select an option</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case "RADIO":
        return (
          <div className="mt-3 space-y-3">
            {options.map((option) => (
              <label key={option} className="flex min-w-0 items-center gap-3 break-words text-sm">
                <input
                  type="radio"
                  name={field.fieldKey}
                  value={option}
                  checked={value === option}
                  required={field.isRequired && !value}
                  onChange={() => updateAnswer(field.fieldKey, option)}
                  className="shrink-0 accent-[#635bff]"
                />
                {option}
              </label>
            ))}
          </div>
        );

      case "CHECKBOX":
        return (
          <div className="mt-3 space-y-3">
            {options.map((option) => {
              const selected = Array.isArray(value) ? value : [];

              return (
                <label key={option} className="flex min-w-0 items-center gap-3 break-words text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(option)}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...selected, option]
                        : selected.filter((item) => item !== option);

                      updateAnswer(field.fieldKey, next);
                    }}
                    className="shrink-0 accent-[#635bff]"
                  />
                  {option}
                </label>
              );
            })}
          </div>
        );

      default:
        return (
          <input
            type="text"
            className={commonClass}
            value={value}
            required={field.isRequired}
            maxLength={field.type === "LONG_TEXT" ? 10000 : 500}
            onChange={(e) => updateAnswer(field.fieldKey, e.target.value)}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        );
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <p className="text-sm text-[#737d91]">Loading event...</p>
      </main>
    );
  }

  if (error && !event) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#e8eaf1] bg-white p-6 text-center sm:p-10">
          <h1 className="text-xl font-semibold">Event unavailable</h1>
          <p className="mt-2 break-words text-sm text-[#737d91]">{error}</p>
        </div>
      </main>
    );
  }

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4 sm:p-6">
        <div className="w-full max-w-xl rounded-3xl border border-[#e8eaf1] bg-white p-5 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-2xl text-green-600 sm:h-16 sm:w-16 sm:text-3xl">
            ✓
          </div>

          <h1 className="mt-5 text-xl font-bold text-[#172033] sm:text-2xl">
            Registration confirmed!
          </h1>

          <p className="mt-2 break-words text-sm text-[#737d91]">
            Your seat for {event.name} has been reserved successfully.
          </p>

          <div className="mt-7 rounded-2xl bg-[#f7f8fc] p-4 text-left sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#737d91]">
              Registration ID
            </p>
            <p className="mt-2 break-all font-mono text-base font-bold text-[#5546ed] sm:text-lg">
              {success.registrationCode}
            </p>
            <p className="mt-4 break-words text-sm text-[#737d91]">
              Attendee: {success.fullName}
            </p>
            <p className="mt-1 break-words text-sm text-[#737d91]">
              Ticket: {success.ticketCategory?.name}
            </p>
          </div>

          <p className="mt-5 text-xs text-[#8791a5]">
            Please keep your registration ID for future reference.
          </p>
        </div>
      </main>
    );
  }

  const landingPage = event.landingPage;
  const theme = landingPage?.theme || {};
  const accent = theme.accent || "#635bff";
  const fontFamily = theme.fontFamily || "Arial";
  const fields = event.registrationForm?.fields || [];
  const availableTickets = event.ticketCategories.filter(
    (ticket) => ticket.remainingSeats > 0
  );

  return (
    <main
      className="min-h-screen bg-[#f7f8fc] text-[#172033]"
      style={{ fontFamily }}
    >

      <header className="border-b border-[#e8eaf1] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            {event.logoUrl ? (
              <img
                src={event.logoUrl}
                alt={`${event.name} logo`}
                className="h-10 w-10 shrink-0 rounded-xl object-contain sm:h-12 sm:w-12"
              />
            ) : (
              <span className="text-xl font-bold tracking-tight sm:text-2xl">
                gatherly<span style={{ color: accent }}>.</span>
              </span>
            )}
          </div>

          <span className="shrink-0 text-xs text-[#737d91] sm:text-sm">
            Event registration
          </span>
        </div>
      </header>


      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
        {event.bannerUrl && (
          <div className="mb-6 overflow-hidden rounded-2xl bg-white sm:mb-8 sm:rounded-3xl">
            <img
              src={event.bannerUrl}
              alt={event.name}
              className="max-h-64 w-full object-cover sm:max-h-[360px] lg:max-h-[440px]"
            />
          </div>
        )}

        <section className="min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-5 sm:rounded-3xl sm:p-8 md:p-10 lg:p-12">
          <span
            className="inline-flex max-w-full rounded-full px-3 py-1.5 text-xs font-semibold sm:px-4 sm:py-2"
            style={{ backgroundColor: `${accent}15`, color: accent }}
          >
            {event.category || "EVENT"}
          </span>

          <h1 className="mt-4 max-w-4xl break-words text-2xl font-bold tracking-tight sm:mt-5 sm:text-3xl md:text-4xl xl:text-5xl">
            {landingPage?.heading || event.name}
          </h1>

          <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-6 text-[#64748b] sm:mt-5 sm:text-base sm:leading-7">
            {landingPage?.description || event.description}
          </p>

          <div className="mt-6 grid gap-5 border-t border-[#edf0f5] pt-6 sm:mt-8 sm:grid-cols-2 sm:pt-8 lg:grid-cols-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase text-[#8791a5]">
                Date and time
              </p>
              <p className="mt-2 break-words text-sm font-medium tabular-nums">
                {formatDate(event.startAt)}
              </p>
              <p className="mt-1 break-words text-sm text-[#737d91] tabular-nums">
                Until {formatDate(event.endAt)}
              </p>
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase text-[#8791a5]">
                Location
              </p>
              <p className="mt-2 break-words text-sm font-medium">
                {event.mode === "ONLINE"
                  ? "Online event"
                  : event.venue || event.location || "Venue to be announced"}
              </p>
              {event.location && (
                <p className="mt-1 break-words text-sm text-[#737d91]">{event.location}</p>
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase text-[#8791a5]">
                Organized by
              </p>
              <p className="mt-2 break-words text-sm font-medium">
                {event.organizerName || "Event organizer"}
              </p>
              {event.organizerContact && (
                <p className="mt-1 break-words text-sm text-[#737d91]">
                  {event.organizerContact}
                </p>
              )}
            </div>
          </div>
        </section>

        {Array.isArray(landingPage?.highlights) &&
          landingPage.highlights.length > 0 && (
            <section className="mt-6 rounded-2xl border border-[#e8eaf1] bg-white p-5 sm:mt-8 sm:rounded-3xl sm:p-8">
              <h2 className="text-lg font-bold sm:text-xl">Event highlights</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {landingPage.highlights.map((highlight, index) => (
                  <div
                    key={index}
                    className="min-w-0 break-words rounded-xl bg-[#f7f8fc] p-4 text-sm"
                  >
                    <span style={{ color: accent }}>✦ </span>
                    {highlight}
                  </div>
                ))}
              </div>
            </section>
          )}

        {landingPage?.sections
          ?.filter((section) => section.isVisible)
          .map((section) => (
            <section
              key={section.id}
              className="mt-6 min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-5 sm:mt-8 sm:rounded-3xl sm:p-8"
            >
              <h2 className="break-words text-lg font-bold sm:text-xl">
                {section.title || section.type}
              </h2>

              {section.content?.imageUrl && (
                <img
                  src={section.content.imageUrl}
                  alt={`${section.title || section.type} image`}
                  className="mt-5 max-h-64 w-full rounded-xl object-cover sm:max-h-[320px] sm:rounded-2xl lg:max-h-[400px]"
                />
              )}

              {section.content?.text && (
                <p className="mt-4 break-words whitespace-pre-line text-sm leading-6 text-[#64748b] sm:text-base sm:leading-7">
                  {section.content.text}
                </p>
              )}

              {Array.isArray(section.content?.items) && (
                <ul className="mt-4 list-inside list-disc space-y-2 break-words text-sm text-[#64748b]">
                  {section.content.items.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

        <section className="mt-6 grid min-w-0 gap-5 sm:mt-8 sm:gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div className="min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-5 sm:rounded-3xl sm:p-8">
            <h2 className="text-xl font-bold sm:text-2xl">Choose your ticket</h2>
            <p className="mt-2 text-sm text-[#737d91]">
              All tickets are free for this event.
            </p>

            <div className="mt-6 space-y-4">
              {event.ticketCategories.map((ticket) => {
                const soldOut = ticket.remainingSeats <= 0;

                return (
                  <label
                    key={ticket.id}
                    className={`block min-w-0 rounded-2xl border p-4 sm:p-5 ${selectedTicket === ticket.id
                      ? "border-[#635bff] bg-[#f7f6ff]"
                      : "border-[#e8eaf1]"
                      } ${soldOut ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="ticket"
                        value={ticket.id}
                        disabled={soldOut}
                        checked={selectedTicket === ticket.id}
                        onChange={() => setSelectedTicket(ticket.id)}
                        className="mt-1 accent-[#635bff]"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2 sm:flex-nowrap sm:gap-3">
                          <h3 className="min-w-0 break-words font-semibold">
                            {ticket.name}
                          </h3>
                          <span className="shrink-0 text-sm font-bold tabular-nums" style={{ color: accent }}>
                            FREE
                          </span>
                        </div>

                        {ticket.description && (
                          <p className="mt-2 break-words text-sm text-[#737d91]">
                            {ticket.description}
                          </p>
                        )}

                        <p className="mt-3 break-words text-xs text-[#8791a5] tabular-nums">
                          {soldOut
                            ? "Sold out"
                            : `${ticket.remainingSeats} seats available`}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-[#e8eaf1] bg-white p-5 sm:rounded-3xl sm:p-8">
            <h2 className="break-words text-xl font-bold sm:text-2xl">
              Complete your registration
            </h2>
            <p className="mt-2 text-sm text-[#737d91]">
              Enter your details to reserve your seat.
            </p>

            {!event.registrationOpen ? (
              <div className="mt-6 rounded-2xl bg-amber-50 p-5 text-sm text-amber-800">
                Registration is currently closed or unavailable for this event.
              </div>
            ) : availableTickets.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-amber-50 p-5 text-sm text-amber-800">
                All ticket categories are sold out.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 min-w-0 space-y-5">
                {fields.map((field) => (
                  <div key={field.id} className="min-w-0">
                    <label className="break-words text-sm font-medium">
                      {field.label}
                      {field.isRequired && (
                        <span className="ml-1 text-red-500">*</span>
                      )}
                    </label>
                    {renderField(field)}
                  </div>
                ))}

                {error && (
                  <div className="break-words rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selectedTicket}
                  className="w-full break-words rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:py-4"
                  style={{ backgroundColor: accent }}
                >
                  {submitting ? "Submitting registration..." : "Complete registration"}
                </button>

                <p className="text-center text-xs text-[#8791a5]">
                  No payment required. Your registration is free.
                </p>
              </form>
            )}
          </div>
        </section>

        <footer className="py-8 text-center text-xs text-[#8791a5] sm:py-10">
          Powered by Gatherly
        </footer>
      </div>
    </main>
  );
}
