export function LoadingState() {
  return (
    <div className="state-view" role="status" aria-live="polite">
      <p className="state-kicker">FitFlow</p>
      <h2>Loading your habits…</h2>
      <div className="skeleton" aria-hidden="true"><span /><span /><span /></div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-view" role="alert">
      <p className="state-kicker">Something slipped</p>
      <h2>We could not load FitFlow.</h2>
      <p>{message}</p>
      <button type="button" className="primary-btn" onClick={onRetry}>Try again</button>
    </div>
  );
}

export function EmptyHabits({ filtered, onAdd, onClearFilters }) {
  return (
    <div className="empty-note empty-note--big">
      {filtered ? (
        <>
          <h3>No habits match that search.</h3>
          <p>Try a different name or category.</p>
          <button type="button" className="ghost-btn" onClick={onClearFilters}>Clear search and filters</button>
        </>
      ) : (
        <>
          <h3>No habits yet.</h3>
          <p>Add your first one — small, specific, and easy to check in.</p>
          <button type="button" className="primary-btn" onClick={onAdd}>Add your first habit</button>
        </>
      )}
    </div>
  );
}
