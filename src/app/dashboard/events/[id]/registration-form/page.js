
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { showSuccess, showError } from "@/lib/toast";
import ConfirmDialog from "@/components/confirm-dialog";

const FIELD_TYPES = [
    { value: "SHORT_TEXT", label: "Short text" },
    { value: "LONG_TEXT", label: "Long text" },
    { value: "EMAIL", label: "Email" },
    { value: "PHONE", label: "Phone" },
    { value: "NUMBER", label: "Number" },
    { value: "DROPDOWN", label: "Dropdown" },
    { value: "RADIO", label: "Radio buttons" },
    { value: "CHECKBOX", label: "Checkbox" },
    { value: "DATE", label: "Date" },
];

const DEFAULT_OPTIONS = ["Option 1", "Option 2"];

export default function RegistrationFormBuilder() {
    const { id } = useParams();
    const router = useRouter();

    const [event, setEvent] = useState(null);
    const [form, setForm] = useState(null);
    const [fields, setFields] = useState([]);
    const [newType, setNewType] = useState("SHORT_TEXT");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [pendingDeleteField, setPendingDeleteField] = useState(null);
    const [deletingField, setDeletingField] = useState(false);

    const loadForm = useCallback(async () => {
        try {
            const [eventResponse, formResponse] = await Promise.all([
                fetch(`/api/events/${id}`),
                fetch(`/api/events/${id}/registration-form`),
            ]);
            setError("");

            const eventData = await eventResponse.json();
            const formData = await formResponse.json();

            if (!eventResponse.ok || !formResponse.ok) {
                throw new Error(
                    eventData.message || formData.message || "Unable to load registration form."
                );
            }

            setEvent(eventData.event);
            setForm(formData.registrationForm);
            setFields(formData.registrationForm?.fields || []);
        } catch (err) {
            const message = err.message || "Unable to load registration form.";
            setError(message);
            showError(message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        async function initialize() {
            await loadForm();
        }

        initialize();
    }, [loadForm]);


    async function addField() {
        try {
            setError("");
            setMessage("");

            const label =
                FIELD_TYPES.find((item) => item.value === newType)?.label ||
                "New field";

            const fieldKey = `field_${Date.now()}`;

            const response = await fetch(
                `/api/events/${id}/registration-form/fields`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        label,
                        fieldKey,
                        type: newType,
                        isRequired: false,
                        options: ["DROPDOWN", "RADIO", "CHECKBOX"].includes(newType)
                            ? DEFAULT_OPTIONS
                            : [],
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to add field.");
            }

            setLoading(true);
            await loadForm();
            setMessage("Field added successfully.");
            showSuccess("Registration field added successfully!");
        } catch (err) {
            const message = err.message || "Unable to add field.";
            setError(message);
            showError(message);
        }
    }


    async function updateField(fieldId, updates) {
        try {
            setError("");
            setMessage("");

            const response = await fetch(
                `/api/events/${id}/registration-form/fields/${fieldId}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updates),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update field.");
            }

            setLoading(true);
            await loadForm();
            setMessage("Field updated successfully.");
            showSuccess("Registration field updated successfully!");
        } catch (err) {
            const message = err.message || "Unable to update field.";
            setError(message);
            showError(message);
        }
    }


    function deleteField(fieldId) {
        const field = fields.find((item) => item.id === fieldId);

        if (field) {
            setPendingDeleteField(field);
        }
    }

    async function confirmDeleteField() {
        if (!pendingDeleteField) return;

        try {
            setDeletingField(true);
            setError("");
            setMessage("");

            const response = await fetch(
                `/api/events/${id}/registration-form/fields/${pendingDeleteField.id}`,
                { method: "DELETE" }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete field.");
            }

            setLoading(true);
            await loadForm();

            showSuccess("Registration field deleted successfully!");
            setPendingDeleteField(null);
        } catch (err) {
            const message = err.message || "Unable to delete field.";
            setError(message);
            showError(message);
        } finally {
            setDeletingField(false);
        }
    }


    async function moveField(index, direction) {
        const targetIndex = index + direction;

        if (targetIndex < 0 || targetIndex >= fields.length) return;

        const currentField = fields[index];
        const targetField = fields[targetIndex];

        // Move the current field first, then move the other field
        // into its previous position.
        await updateField(currentField.id, { position: targetIndex });
        await updateField(targetField.id, { position: index });
    }

    async function saveForm() {
        try {
            setSaving(true);
            setError("");
            setMessage("");

            const response = await fetch(
                `/api/events/${id}/registration-form`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({}),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save form.");
            }

            setLoading(true);
            await loadForm();
            setMessage("Registration form saved successfully.");
            showSuccess("Registration form saved successfully!");
        } catch (err) {
            const message = err.message || "Unable to save registration form.";
            setError(message);
            showError(message);
        } finally {
            setSaving(false);
        }
    }

    function updateLocalField(fieldId, key, value) {
        setFields((current) =>
            current.map((field) =>
                field.id === fieldId ? { ...field, [key]: value } : field
            )
        );
    }

    async function saveFieldOnBlur(fieldId, key, value) {
        await updateField(fieldId, { [key]: value });
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f7f8fc]">
                <DashboardSidebar />
                <main className="p-4 sm:p-6 lg:ml-[250px] lg:p-8">
                    <p className="text-sm text-slate-500">Loading registration form...</p>
                </main>
            </div>
        );
    }

    if (error && !event) {
        return (
            <div className="min-h-screen bg-[#f7f8fc]">
                <DashboardSidebar />
                <main className="p-4 sm:p-6 lg:ml-[250px] lg:p-8">
                    <p className="wrap-break-word text-red-600">{error}</p>
                    <button
                        onClick={loadForm}
                        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-white"
                    >
                        Retry
                    </button>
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
                            Events / {event?.name} / Registration form
                        </p>
                        <h1 className="mt-1 text-base font-semibold text-slate-900 sm:text-xl">
                            Registration Form Builder
                        </h1>
                    </div>

                    <button
                        onClick={saveForm}
                        disabled={saving}
                        className="shrink-0 whitespace-nowrap rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60 sm:px-6 sm:py-3 sm:text-sm"
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </header>

                <div className="container-shell min-w-0 py-6 sm:py-8">
                    <Link
                        href={`/dashboard/events/${id}`}
                        className="text-sm font-medium text-slate-600 hover:text-indigo-600"
                    >
                        ← Back to event management
                    </Link>

                    <div className="mt-6">
                        <h2 className="wrap-break-word text-xl font-semibold text-slate-900 sm:text-2xl">
                            Customize your registration form
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Add the information you need from people registering for your event.
                        </p>
                    </div>

                    {message && (
                        <div className="mt-6 wrap-break-word rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 sm:px-5">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="mt-6 wrap-break-word rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:px-5">
                            {error}
                        </div>
                    )}

                    <div className="mt-6 grid min-w-0 items-start gap-5 sm:mt-8 sm:gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
                        <section className="min-w-0 space-y-5 sm:space-y-6">
                            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                                <h3 className="text-lg font-semibold text-slate-900">
                                    Form fields
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Manage the information attendees must provide.
                                </p>

                                <div className="mt-6 space-y-4">
                                    {fields.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="min-w-0 rounded-xl border border-slate-200 p-4 sm:p-5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                                                        {field.type.replaceAll("_", " ")}
                                                    </p>
                                                    <p className="mt-1 wrap-break-word font-semibold text-slate-900">
                                                        {field.label}
                                                    </p>
                                                </div>

                                                <div className="flex shrink-0 flex-wrap items-center gap-2">
                                                    <button
                                                        onClick={() => moveField(index, -1)}
                                                        disabled={index === 0}
                                                        className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-30"
                                                        title="Move up"
                                                    >
                                                        ↑
                                                    </button>
                                                    <button
                                                        onClick={() => moveField(index, 1)}
                                                        disabled={index === fields.length - 1}
                                                        className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-30"
                                                        title="Move down"
                                                    >
                                                        ↓
                                                    </button>
                                                    <button
                                                        onClick={() => deleteField(field.id)}
                                                        className="shrink-0 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mt-5">
                                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                                    Field label
                                                </label>
                                                <input
                                                    value={field.label || ""}
                                                    onChange={(e) =>
                                                        updateLocalField(field.id, "label", e.target.value)
                                                    }
                                                    onBlur={(e) =>
                                                        saveFieldOnBlur(field.id, "label", e.target.value)
                                                    }
                                                    className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-indigo-500 sm:px-4"
                                                />
                                            </div>

                                            <div className="mt-4">
                                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                                    Field type
                                                </label>
                                                <select
                                                    value={field.type}
                                                    onChange={(e) =>
                                                        updateField(field.id, {
                                                            type: e.target.value,
                                                            options: ["DROPDOWN", "RADIO", "CHECKBOX"].includes(e.target.value)
                                                                ? field.options?.length
                                                                    ? field.options
                                                                    : DEFAULT_OPTIONS
                                                                : [],
                                                        })
                                                    }
                                                    className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-indigo-500 sm:px-4"
                                                >
                                                    {FIELD_TYPES.map((type) => (
                                                        <option key={type.value} value={type.value}>
                                                            {type.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {["DROPDOWN", "RADIO", "CHECKBOX"].includes(field.type) && (
                                                <div className="mt-4">
                                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                                        Options (one per line)
                                                    </label>
                                                    <textarea
                                                        value={(field.options || []).join("\n")}
                                                        onChange={(e) =>
                                                            updateLocalField(
                                                                field.id,
                                                                "options",
                                                                e.target.value.split("\n")
                                                            )
                                                        }
                                                        onBlur={(e) =>
                                                            saveFieldOnBlur(
                                                                field.id,
                                                                "options",
                                                                e.target.value
                                                                    .split("\n")
                                                                    .map((option) => option.trim())
                                                                    .filter(Boolean)
                                                            )
                                                        }
                                                        rows={3}
                                                        className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-indigo-500 sm:px-4"
                                                    />
                                                </div>
                                            )}

                                            <label className="mt-5 flex min-w-0 items-center gap-3 text-sm text-slate-700">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(field.isRequired)}
                                                    onChange={(e) =>
                                                        updateField(field.id, {
                                                            isRequired: e.target.checked,
                                                        })
                                                    }
                                                    className="h-4 w-4 accent-indigo-600"
                                                />
                                                Required field
                                            </label>
                                        </div>
                                    ))}

                                    {fields.length === 0 && (
                                        <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500 sm:px-5 sm:py-10">
                                            No fields yet. Add your first field.
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                                <h3 className="font-semibold text-slate-900">Add a new field</h3>

                                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                    <select
                                        value={newType}
                                        onChange={(e) => setNewType(e.target.value)}
                                        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-indigo-500 sm:px-4"
                                    >
                                        {FIELD_TYPES.map((type) => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        onClick={addField}
                                        className="shrink-0 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700 sm:px-6"
                                    >
                                        + Add field
                                    </button>
                                </div>
                            </div>
                        </section>

                        <aside className="min-w-0 xl:sticky xl:top-28">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="font-semibold text-slate-900">Live preview</h3>
                                <span className="text-xs text-slate-400">Preview only</span>
                            </div>

                            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-7">
                                <div className="border-b border-slate-100 pb-5">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                        Event registration
                                    </p>
                                    <h2 className="mt-2 wrap-break-word text-xl font-bold text-slate-900 sm:text-2xl">
                                        {event?.name}
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        Complete the form below to register for this event.
                                    </p>
                                </div>

                                <div className="mt-6 space-y-5">
                                    {fields.map((field) => (
                                        <div key={field.id}>
                                            <label className="mb-2 block text-sm font-medium text-slate-800">
                                                {field.label}
                                                {field.isRequired && (
                                                    <span className="ml-1 text-red-500">*</span>
                                                )}
                                            </label>

                                            {field.type === "DROPDOWN" ? (
                                                <select
                                                    disabled
                                                    className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-500 sm:px-4"
                                                >
                                                    <option>Select an option</option>
                                                    {(field.options || []).map((option, index) => (
                                                        <option key={index}>{option}</option>
                                                    ))}
                                                </select>
                                            ) : field.type === "RADIO" ? (
                                                <div className="space-y-2">
                                                    {(field.options || []).map((option, index) => (
                                                        <label
                                                            key={index}
                                                            className="flex min-w-0 items-center gap-2 text-sm text-slate-600"
                                                        >
                                                            <input type="radio" disabled className="shrink-0" />
                                                            {option}
                                                        </label>
                                                    ))}
                                                </div>
                                            ) : field.type === "CHECKBOX" ? (
                                                <div className="space-y-2">
                                                    {(field.options || []).map((option, index) => (
                                                        <label
                                                            key={index}
                                                            className="flex min-w-0 items-center gap-2 text-sm text-slate-600"
                                                        >
                                                            <input type="checkbox" disabled className="shrink-0" />
                                                            {option}
                                                        </label>
                                                    ))}
                                                </div>
                                            ) : field.type === "LONG_TEXT" ? (
                                                <textarea
                                                    disabled
                                                    rows={4}
                                                    placeholder={`Enter ${field.label?.toLowerCase() || "value"}`}
                                                    className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-500 sm:px-4"
                                                />
                                            ) : (
                                                <input
                                                    disabled
                                                    type={
                                                        field.type === "EMAIL"
                                                            ? "email"
                                                            : field.type === "PHONE"
                                                                ? "tel"
                                                                : field.type === "NUMBER"
                                                                    ? "number"
                                                                    : field.type === "DATE"
                                                                        ? "date"
                                                                        : "text"
                                                    }
                                                    placeholder={`Enter ${field.label?.toLowerCase() || "value"}`}
                                                    className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-500 sm:px-4"
                                                />
                                            )}
                                        </div>
                                    ))}

                                    {fields.length === 0 && (
                                        <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                                            Your registration fields will appear here.
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        disabled
                                        className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white opacity-70"
                                    >
                                        Complete registration
                                    </button>
                                </div>
                            </div>

                            <p className="mt-3 text-xs leading-5 text-slate-400">
                                This is a preview. Attendees will use the actual registration
                                form on the published event page.
                            </p>
                        </aside>
                    </div>
                </div>
            </main>
            <ConfirmDialog
                isOpen={Boolean(pendingDeleteField)}
                title="Delete registration field?"
                description={
                    pendingDeleteField
                        ? `Are you sure you want to delete "${pendingDeleteField.label}"? This action cannot be undone.`
                        : ""
                }
                confirmText="Delete Field"
                cancelText="Keep Field"
                variant="danger"
                loading={deletingField}
                onConfirm={confirmDeleteField}
                onCancel={() => setPendingDeleteField(null)}
            />

        </div>
    );
}
