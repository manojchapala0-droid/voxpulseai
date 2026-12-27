export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <div className="h-3 w-28 rounded bg-white/10" />
      <div className="h-8 w-72 max-w-full rounded-lg bg-white/10" />
      <div className="h-4 max-w-xl rounded bg-white/5" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-72 rounded-2xl bg-white/[0.04]" />
        <div className="h-72 rounded-2xl bg-white/[0.04]" />
      </div>
    </div>
  );
}
