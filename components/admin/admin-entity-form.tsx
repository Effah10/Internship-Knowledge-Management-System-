"use client";

export type AdminFormOption = {
  label: string;
  value: string;
};

export type AdminFormField = {
  name: string;
  label: string;
  type: "text" | "textarea" | "date" | "select" | "checkbox";
  required?: boolean;
  placeholder?: string;
  options?: AdminFormOption[];
  helperText?: string;
};

type AdminEntityFormProps = {
  fields: AdminFormField[];
  values: Record<string, string | boolean>;
  errors: Record<string, string>;
  submitLabel: string;
  onChange: (name: string, value: string | boolean) => void;
  onCancel: () => void;
  onSubmit: () => void;
};

export function AdminEntityForm({
  fields,
  values,
  errors,
  submitLabel,
  onChange,
  onCancel,
  onSubmit,
}: AdminEntityFormProps) {
  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid gap-5 md:grid-cols-2">
        {fields.map((field) => {
          const value = values[field.name];
          const error = errors[field.name];
          const isTextarea = field.type === "textarea";
          const isCheckbox = field.type === "checkbox";
          const isFullWidth =
            isTextarea || field.name === "summary" || field.name === "content";

          return (
            <label
              key={field.name}
              className={`${isFullWidth ? "md:col-span-2" : ""} ${
                isCheckbox ? "flex items-start gap-3 rounded-[1.3rem] border border-brand-green/10 bg-brand-surface px-4 py-4" : "block"
              }`}
            >
              {isCheckbox ? (
                <>
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(event) =>
                      onChange(field.name, event.target.checked)
                    }
                    className="mt-1 h-4 w-4 rounded border-brand-green/20 text-brand-green focus:ring-brand-gold"
                  />
                  <span className="block">
                    <span className="block text-sm font-semibold text-brand-ink">
                      {field.label}
                    </span>
                    {field.helperText ? (
                      <span className="mt-1 block text-sm leading-6 text-slate-500">
                        {field.helperText}
                      </span>
                    ) : null}
                    {error ? (
                      <span className="mt-2 block text-sm text-red-600">
                        {error}
                      </span>
                    ) : null}
                  </span>
                </>
              ) : (
                <>
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {field.label}
                    {field.required ? " *" : ""}
                  </span>

                  {field.type === "textarea" ? (
                    <textarea
                      value={typeof value === "string" ? value : ""}
                      onChange={(event) =>
                        onChange(field.name, event.target.value)
                      }
                      placeholder={field.placeholder}
                      rows={5}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-brand-ink outline-none transition ${
                        error
                          ? "border-red-300 bg-red-50"
                          : "border-brand-green/15 bg-brand-mist focus:border-brand-gold/60 focus:bg-white"
                      }`}
                    />
                  ) : field.type === "select" ? (
                    <select
                      value={typeof value === "string" ? value : ""}
                      onChange={(event) =>
                        onChange(field.name, event.target.value)
                      }
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-brand-ink outline-none transition ${
                        error
                          ? "border-red-300 bg-red-50"
                          : "border-brand-green/15 bg-brand-mist focus:border-brand-gold/60 focus:bg-white"
                      }`}
                    >
                      <option value="">Select an option</option>
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      value={typeof value === "string" ? value : ""}
                      onChange={(event) =>
                        onChange(field.name, event.target.value)
                      }
                      placeholder={field.placeholder}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-brand-ink outline-none transition ${
                        error
                          ? "border-red-300 bg-red-50"
                          : "border-brand-green/15 bg-brand-mist focus:border-brand-gold/60 focus:bg-white"
                      }`}
                    />
                  )}

                  {field.helperText ? (
                    <span className="mt-2 block text-sm leading-6 text-slate-500">
                      {field.helperText}
                    </span>
                  ) : null}
                  {error ? (
                    <span className="mt-2 block text-sm text-red-600">
                      {error}
                    </span>
                  ) : null}
                </>
              )}
            </label>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 border-t border-brand-green/10 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-brand-green/15 bg-brand-mist px-5 py-3 text-sm font-semibold text-brand-green transition hover:border-brand-gold/40"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-full bg-brand-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-greenDeep"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
