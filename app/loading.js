export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat halaman">
      <div className="sk sk-title" />
      <div className="grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="sk sk-card" />)}</div>
    </div>
  );
}
