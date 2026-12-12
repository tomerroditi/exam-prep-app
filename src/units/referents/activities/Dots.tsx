/** The row of dots above a round: green and red for what is behind, purple for where the child is. */
export function Dots({ total, results }: { total: number; results: boolean[] }) {
  return (
    <div className="progress">
      {Array.from({ length: total }, (_, k) => (
        <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === results.length ? "cur" : ""} />
      ))}
    </div>
  );
}
