export function DynamicBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0 transition-colors duration-200"
        style={{ backgroundColor: 'var(--bg-base)' }}
      />
      <div className="lab-grid-bg absolute inset-0 opacity-75" />
    </div>
  );
}
