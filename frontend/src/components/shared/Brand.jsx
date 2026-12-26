export default function Brand({ compact = false }) {
  return <span className="inline-flex shrink-0 items-center gap-2.5" aria-label="PlaceSync">
    <img src="/favicon.svg" alt="" width="34" height="34" />
    {!compact && <span className="text-xl font-semibold tracking-tight">Place<span className="text-brand-text">Sync</span></span>}
  </span>
}
