
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showSuccess, showError } from "@/lib/toast";
import ConfirmDialog from "@/components/confirm-dialog";

const SECTION_TYPES = [
  "ABOUT",
  "SCHEDULE",
  "SPEAKERS",
  "SPONSORS",
  "VENUE",
  "FAQS",
  "CONTACT",
  "CUSTOM",
];

const inputClass =
  "mt-2 w-full min-w-0 rounded-xl border border-[#e6e8ef] bg-white px-3 py-3 text-sm text-[#172033] outline-none focus:border-[#635bff] focus:ring-4 focus:ring-[#635bff]/10 sm:px-4";

export default function LandingPageBuilder() {
  const { id } = useParams();
  const router = useRouter();

  const [event, setEvent] = useState(null);
  const [page, setPage] = useState(null);
  const [bannerUrl, setBannerUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [newType, setNewType] = useState("ABOUT");
  const [pendingDeleteSection, setPendingDeleteSection] = useState(null);
  const [deletingSection, setDeletingSection] = useState(false);

  const loadPage = useCallback(async () => {
    try {
      const [eventResponse, pageResponse] = await Promise.all([
        fetch(`/api/events/${id}`),
        fetch(`/api/events/${id}/landing-page`),
      ]);
      setError("");

      if (eventResponse.status === 401 || pageResponse.status === 401) {
        showError("Your session has expired. Please log in again.");
        router.replace("/login");
        return;
      }

      const eventData = await eventResponse.json();
      const pageData = await pageResponse.json();

      if (!eventResponse.ok || !eventData.success) {
        throw new Error(eventData.message || "Unable to load event.");
      }

      if (!pageResponse.ok || !pageData.success) {
        throw new Error(pageData.message || "Unable to load landing page.");
      }
      setEvent(eventData.event);
      setBannerUrl(eventData.event.bannerUrl || "");
      setPage({
        template: pageData.landingPage.template || "default",
        heading: pageData.landingPage.heading || eventData.event.name,
        description:
          pageData.landingPage.description || eventData.event.description,
        highlights: Array.isArray(pageData.landingPage.highlights)
          ? pageData.landingPage.highlights
          : ["Expert speakers", "Networking opportunities", "Live sessions"],
        theme: {
          background:
            pageData.landingPage.theme?.background || "#ffffff",
          accent: pageData.landingPage.theme?.accent || "#635bff",
          fontFamily:
            pageData.landingPage.theme?.fontFamily || "Arial",
        },
      });

      setSections(pageData.landingPage.sections || []);
    } catch (err) {
      const message = err.message || "Unable to load landing page.";
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    if (!id) return;

    async function initialize() {
      await loadPage();
    }

    initialize();
  }, [id, loadPage]);

  function updatePage(field, value) {
    setPage((current) => ({ ...current, [field]: value }));
  }

  function updateTheme(field, value) {
    setPage((current) => ({
      ...current,
      theme: { ...current.theme, [field]: value },
    }));
  }

  function updateHighlight(index, value) {
    setPage((current) => {
      const highlights = [...current.highlights];
      highlights[index] = value;
      return { ...current, highlights };
    });
  }

  async function savePage() {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/events/${id}/landing-page`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...page,
          bannerUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save page.");
      }

      setMessage("Landing page settings saved successfully.");
      showSuccess("Landing page settings saved successfully!");
    } catch (err) {
      const message = err.message || "Unable to save page.";
      setError(message);
      showError(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSectionImageUpload(section, file) {
    if (!file) return;

    try {
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`/api/events/${id}/media/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to upload image.");
      }

      await updateSection(section.id, {
        content: {
          ...section.content,
          imageUrl: data.url,
        },
      });

      setMessage("Section image uploaded successfully.");
      showSuccess("Section image uploaded successfully!");
    } catch (err) {
      const message = err.message || "Unable to upload section image.";
      setError(message);
      showError(message);
    }
  }


  async function handleBannerUpload(file) {
    if (!file) return;

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`/api/events/${id}/media/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to upload banner.");
      }

      setBannerUrl(data.url);
      setMessage("Banner uploaded successfully. Click Save changes to apply it.");
      showSuccess("Banner uploaded successfully!");
    } catch (err) {
      const message = err.message || "Unable to upload banner.";
      setError(message);
      showError(message);
    } finally {
      setUploading(false);
    }
  }


  async function addSection() {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/events/${id}/landing-page/sections`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: newType,
            title:
              newType.charAt(0) + newType.slice(1).toLowerCase(),
            content: { text: "" },
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to add section.");
      }

      setSections((current) => [...current, data.section]);
      showSuccess("Section added successfully!");
    } catch (err) {
      const message = err.message || "Unable to add section.";
      setError(message);
      showError(message);
    }
  }

  async function updateSection(sectionId, changes) {
    setError("");

    try {
      const response = await fetch(
        `/api/events/${id}/landing-page/sections/${sectionId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(changes),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update section.");
      }

      setSections((current) =>
        current.map((section) =>
          section.id === sectionId ? data.section : section
        )
      );
      showSuccess("Section updated successfully!");
    } catch (err) {
      const message = err.message || "Unable to update section.";
      setError(message);
      showError(message);
      setLoading(true);
      await loadPage();
    }
  }


  function deleteSection(sectionId) {
    const section = sections.find((item) => item.id === sectionId);

    if (section) {
      setPendingDeleteSection(section);
    }
  }

  async function confirmDeleteSection() {
    if (!pendingDeleteSection) return;

    try {
      setDeletingSection(true);

      const response = await fetch(
        `/api/events/${id}/landing-page/sections/${pendingDeleteSection.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete section.");
      }

      setSections((current) =>
        current
          .filter((section) => section.id !== pendingDeleteSection.id)
          .map((section, index) => ({ ...section, position: index }))
      );

      showSuccess("Section deleted successfully!");
      setPendingDeleteSection(null);
    } catch (err) {
      const message = err.message || "Unable to delete section.";
      setError(message);
      showError(message);
    } finally {
      setDeletingSection(false);
    }
  }


  async function moveSection(index, direction) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const section = sections[index];
    const target = sections[targetIndex];

    // Update the target first so the API's position constraints are respected.
    await updateSection(target.id, { position: index });
    await updateSection(section.id, { position: targetIndex });

    setLoading(true);
    await loadPage();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4 text-center text-sm text-[#737d91] sm:p-6">
        Loading landing page builder...
      </div>
    );
  }

  if (!page || !event) {
    return (
      <div className="p-4 text-center sm:p-10">
        <p className="wrap-break-word text-red-600">{error || "Landing page unavailable."}</p>
        <Link href="/dashboard/events" className="mt-4 inline-block text-[#635bff]">
          Back to events
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-w-0 bg-[#f7f8fc] lg:ml-[250px]">
      <DashboardSidebar />

      <header className="sticky top-16 z-30 flex min-h-19 items-center justify-between gap-3 border-b border-[#e9eaf0] bg-white/95 px-4 py-3 backdrop-blur-xl sm:top-18 sm:px-8 lg:top-0">
        <div className="min-w-0">
          <p className="truncate text-xs text-[#9299a8] sm:whitespace-normal">
            Events / {event.name} / Landing page
          </p>
          <h1 className="truncate text-base font-semibold text-[#172033] sm:text-lg">
            Landing Page Builder
          </h1>
        </div>

        <button
          onClick={savePage}
          disabled={saving}
          className="shrink-0 whitespace-nowrap rounded-xl bg-[#635bff] px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-60 sm:px-5 sm:text-sm"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </header>

      <main className="mx-auto max-w-[1500px] p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="mb-6 sm:mb-7">
          <Link
            href={`/dashboard/events/${id}`}
            className="text-sm font-medium text-[#635bff]"
          >
            ← Back to event management
          </Link>
          <h2 className="mt-4 wrap-break-word text-xl font-semibold text-[#172033] sm:text-2xl">
            Design your event experience
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#737d91]">
            Customize the public page attendees will see.
          </p>
        </div>

        {error && (
          <div className="mb-5 wrap-break-word rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 wrap-break-word rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {message}
          </div>
        )}

        <div className="grid min-w-0 items-start gap-5 sm:gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-5 sm:space-y-6">
            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 lg:p-8">
              <h3 className="font-semibold text-[#172033]">Page settings</h3>

              <label className="mt-5 block text-sm font-medium">
                Template
                <select
                  value={page.template}
                  onChange={(e) => updatePage("template", e.target.value)}
                  className={inputClass}
                >
                  <option value="default">Classic</option>
                  <option value="modern">Modern</option>
                  <option value="minimal">Minimal</option>
                </select>
              </label>


              <div className="mt-5">
                <label className="block text-sm font-medium">
                  Upload banner image
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={(e) => {
                    handleBannerUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#9299a8]">
                  JPEG, PNG or WebP. Maximum file size: 5 MB.
                </p>

                {uploading && (
                  <p className="mt-2 text-sm text-[#635bff]">
                    Uploading banner...
                  </p>
                )}

                {bannerUrl && (
                  <div className="mt-4">
                    <img
                      src={bannerUrl}
                      alt="Uploaded event banner"
                      className="h-40 w-full rounded-xl object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => setBannerUrl("")}
                      className="mt-2 text-sm text-red-600"
                    >
                      Remove banner
                    </button>
                  </div>
                )}
              </div>


              <label className="mt-5 block text-sm font-medium">
                Main heading
                <input
                  value={page.heading}
                  onChange={(e) => updatePage("heading", e.target.value)}
                  maxLength={200}
                  className={inputClass}
                />
              </label>

              <label className="mt-5 block text-sm font-medium">
                Description
                <textarea
                  rows={5}
                  value={page.description}
                  onChange={(e) => updatePage("description", e.target.value)}
                  className={inputClass}
                />
              </label>
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 lg:p-8">
              <h3 className="font-semibold text-[#172033]">Highlights</h3>
              <p className="mt-1 text-xs text-[#9299a8]">
                Add three key reasons to attend.
              </p>

              {page.highlights.map((highlight, index) => (
                <input
                  key={index}
                  value={highlight}
                  onChange={(e) => updateHighlight(index, e.target.value)}
                  placeholder={`Highlight ${index + 1}`}
                  className={inputClass}
                />
              ))}
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 lg:p-8">
              <h3 className="font-semibold text-[#172033]">Appearance</h3>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5">
                <label className="text-sm font-medium">
                  Background
                  <input
                    type="color"
                    value={page.theme.background}
                    onChange={(e) => updateTheme("background", e.target.value)}
                    className="mt-2 h-12 w-full cursor-pointer rounded-lg border p-1"
                  />
                </label>

                <label className="text-sm font-medium">
                  Accent color
                  <input
                    type="color"
                    value={page.theme.accent}
                    onChange={(e) => updateTheme("accent", e.target.value)}
                    className="mt-2 h-12 w-full cursor-pointer rounded-lg border p-1"
                  />
                </label>

                <label className="text-sm font-medium">
                  Font family
                  <select
                    value={page.theme.fontFamily}
                    onChange={(e) => updateTheme("fontFamily", e.target.value)}
                    className={inputClass}
                  >
                    <option value="Arial">Arial</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Tahoma">Tahoma</option>
                    <option value="Trebuchet MS">Trebuchet MS</option>
                  </select>
                </label>

              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[#e9eaf0] bg-white p-4 sm:p-6 lg:p-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[#172033]">
                    Page sections
                  </h3>
                  <p className="mt-1 text-xs text-[#9299a8]">
                    Add and organize your content sections.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className={`${inputClass} mt-0 flex-1`}
                >
                  {SECTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0) + type.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>

                <button
                  onClick={addSection}
                  className="rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white"
                >
                  + Add section
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {sections.length === 0 && (
                  <p className="rounded-xl bg-[#f7f8fc] p-5 text-center text-sm text-[#9299a8]">
                    No sections yet. Add your first section.
                  </p>
                )}

                {sections.map((section, index) => (
                  <div
                    key={section.id}
                    className="min-w-0 rounded-xl border border-[#e9eaf0] p-3 sm:p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#635bff]">
                          {section.type}
                        </p>
                        <p className="mt-1 wrap-break-word text-sm font-semibold text-[#172033]">
                          {section.title || "Untitled section"}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          onClick={() => moveSection(index, -1)}
                          disabled={index === 0}
                          className="rounded-lg border px-3 py-2 text-sm disabled:opacity-30"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => moveSection(index, 1)}
                          disabled={index === sections.length - 1}
                          className="rounded-lg border px-3 py-2 text-sm disabled:opacity-30"
                        >
                          ↓
                        </button>
                        <button
                          onClick={() =>
                            updateSection(section.id, {
                              isVisible: !section.isVisible,
                            })
                          }
                          className="rounded-lg border px-3 py-2 text-xs"
                        >
                          {section.isVisible ? "Hide" : "Show"}
                        </button>
                        <button
                          onClick={() => deleteSection(section.id)}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <input
                      defaultValue={section.title || ""}
                      placeholder="Section title"
                      onBlur={(e) => {
                        if (e.target.value !== (section.title || "")) {
                          updateSection(section.id, {
                            title: e.target.value,
                          });
                        }
                      }}
                      className={inputClass}
                    />

                    <textarea
                      key={`${section.id}-${JSON.stringify(section.content)}`}
                      defaultValue={
                        typeof section.content?.text === "string"
                          ? section.content.text
                          : ""
                      }
                      placeholder="Write your section content..."
                      rows={3}
                      onBlur={(e) => {
                        const currentText =
                          typeof section.content?.text === "string"
                            ? section.content.text
                            : "";

                        if (e.target.value !== currentText) {
                          updateSection(section.id, {
                            content: {
                              ...section.content,
                              text: e.target.value,
                            },
                          });
                        }
                      }}
                      className={inputClass}
                    />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        handleSectionImageUpload(section, e.target.files?.[0]);
                        e.target.value = "";
                      }}
                      className={inputClass}
                    />

                    {section.content?.imageUrl && (
                      <img
                        src={section.content.imageUrl}
                        alt={`${section.title} image`}
                        className="mt-3 h-32 w-full rounded-xl object-cover"
                      />
                    )}

                    <p className="mt-2 text-xs text-[#9299a8]">
                      {section.isVisible ? "Visible on page" : "Hidden from page"}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <button
              onClick={savePage}
              disabled={saving}
              className="w-full rounded-xl bg-[#635bff] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60 sm:px-6 sm:py-4"
            >
              {saving ? "Saving..." : "Save landing page settings"}
            </button>
          </div>

          <aside className="min-w-0 xl:sticky xl:top-[100px]">

            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-[#172033]">Live preview</h3>
              <span className="text-xs text-[#9299a8]">Preview only</span>
            </div>

            <div
              className={`overflow-hidden border ${page.template === "modern"
                ? "rounded-[2rem] border-transparent shadow-xl"
                : page.template === "minimal"
                  ? "rounded-none border-x-0 border-y border-[#e9eaf0] shadow-none"
                  : "rounded-2xl border-[#e9eaf0] shadow-sm"
                }`}
              style={{
                backgroundColor: page.theme.background,
                fontFamily: page.theme.fontFamily,
              }}
            >
              {bannerUrl && (
                <img
                  src={bannerUrl}
                  alt={`${event.name} banner`}
                  className="mb-4 h-36 w-full rounded-xl object-cover sm:mb-6 sm:h-48"
                />
              )}
              <div
                className="p-5 sm:p-8 lg:p-10 xl:p-12"
                style={{
                  background: `linear-gradient(135deg, ${page.theme.accent}, #242047)`,
                }}
              >
                <span className="wrap-break-word rounded-full bg-white/15 px-3 py-1 text-xs text-white">
                  {event.category}
                </span>

                <h2 className="mt-5 wrap-break-word text-2xl font-bold leading-tight text-white sm:mt-7 sm:text-3xl lg:text-4xl">
                  {page.heading || "Your event heading"}
                </h2>

                <p className="mt-4 wrap-break-word text-sm leading-6 text-white/80 sm:mt-5 sm:leading-7">
                  {page.description || "Your event description will appear here."}
                </p>

                <div className="mt-7 flex flex-wrap gap-3 text-xs text-white">
                  <span className="rounded-lg bg-white/15 px-3 py-2 tabular-nums">
                    {new Date(event.startAt).toLocaleDateString("en-IN")}
                  </span>
                  <span className="rounded-lg bg-white/15 px-3 py-2">
                    {event.mode}
                  </span>
                </div>

                <button
                  type="button"
                  className="mt-7 rounded-xl bg-white px-5 py-3 text-sm font-semibold"
                  style={{ color: page.theme.accent }}
                >
                  Register now
                </button>
              </div>

              <div className="p-4 sm:p-6 lg:p-8">
                <h3 className="text-lg font-semibold text-[#172033]">
                  Why attend?
                </h3>

                <div className="mt-5 grid gap-3">
                  {page.highlights.map((highlight, index) => (
                    <div
                      key={index}
                      className="wrap-break-word rounded-xl border border-[#e9eaf0] p-4 text-sm text-[#737d91]"
                    >
                      <span
                        className="mr-3 shrink-0 font-bold tabular-nums"
                        style={{ color: page.theme.accent }}
                      >
                        0{index + 1}
                      </span>
                      {highlight || "Your highlight"}
                    </div>
                  ))}
                </div>

                {sections
                  .filter((section) => section.isVisible)
                  .map((section) => (
                    <div
                      key={section.id}
                      className="mt-8 border-t border-[#e9eaf0] pt-6"
                    >
                      <h3 className="wrap-break-word font-semibold text-[#172033]">
                        {section.title || section.type}
                      </h3>

                      {section.content?.imageUrl && (
                        <img
                          src={section.content.imageUrl}
                          alt={`${section.title || section.type} image`}
                          className="mt-4 max-h-56 w-full rounded-xl object-cover"
                        />
                      )}

                      <p className="mt-3 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-[#737d91] sm:leading-7">
                        {section.content?.text || "Add content to this section."}
                      </p>
                    </div>
                  ))}
              </div>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#9299a8]">
              This is an editor preview. The actual public event page will be
              available through the event&apos;s public slug after publishing.
            </p>
          </aside>
        </div>
      </main>

      <ConfirmDialog
        isOpen={Boolean(pendingDeleteSection)}
        title="Delete landing page section?"
        description={
          pendingDeleteSection
            ? `Are you sure you want to delete "${pendingDeleteSection.title}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete Section"
        cancelText="Keep Section"
        variant="danger"
        loading={deletingSection}
        onConfirm={confirmDeleteSection}
        onCancel={() => setPendingDeleteSection(null)}
      />


    </div>
  );
}
