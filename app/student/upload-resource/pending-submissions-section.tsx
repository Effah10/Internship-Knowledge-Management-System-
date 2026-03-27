import { listResourceSubmissionsForStudent } from "@/services/resource-submissions.service";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export async function PendingSubmissionsSection({ userId }: { userId: string }) {
  const rows = await listResourceSubmissionsForStudent(userId);

  return (
    <section className="mt-10 rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-[0_14px_44px_rgba(0,77,38,0.06)] sm:p-8">
      <div className="flex flex-col gap-2 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
            Your submissions
          </p>
          <h2 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
            Review queue (not the public catalogue)
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Files here are saved for the Training Unit to review. The public Templates
            page only lists approved library items from the main templates list—not
            pending suggestions.
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-[#f8fafc] px-4 py-8 text-center text-sm text-slate-600">
          No submissions yet. After you send a suggestion, it will show here with
          status <span className="font-semibold text-slate-800">pending</span> until
          reviewed.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map((row) => (
            <li key={row.id}>
              <article className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white to-[#f8fafc] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{row.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(row.created_at)} · {row.file_type}
                  </p>
                </div>
                <span className="inline-flex w-fit shrink-0 rounded-full bg-[#f0faf5] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-portal-green">
                  {row.status}
                </span>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
