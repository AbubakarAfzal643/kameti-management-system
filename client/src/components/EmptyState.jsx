export default function EmptyState({ title, body, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] backdrop-blur-md px-6 py-12 text-center shadow-lg">
      <h3 className="text-base font-semibold text-white tracking-tight">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
