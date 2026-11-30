export default function Card({ className = "", children }) {
  return (
    <div
      className={`rounded-2xl border border-black/10 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-950 ${className}`}
    >
      {children}
    </div>
  );
}
