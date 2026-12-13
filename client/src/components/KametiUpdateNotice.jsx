export default function KametiUpdateNotice({ message }) {
  if (!message) return null;

  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-100 sm:text-sm">
      {message}
    </div>
  );
}
