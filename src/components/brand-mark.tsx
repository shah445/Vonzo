/** Four ink dots: cyan, magenta, yellow, key. */
export function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="grid size-7 shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-zinc-900 p-1.5"
    >
      <span className="rounded-full bg-cyan-400" />
      <span className="rounded-full bg-fuchsia-500" />
      <span className="rounded-full bg-yellow-300" />
      <span className="rounded-full bg-white" />
    </span>
  );
}
