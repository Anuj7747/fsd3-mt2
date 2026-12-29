function Feedback({ loading = false, error = "", onRetry }) {
  if (loading) {
    return (
      <div className="feedback panel" role="status">
        <span className="spinner" aria-hidden="true" />
        Loading reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="feedback feedback-error panel" role="alert">
        <div>
          <strong>Something went wrong</strong>
          <p>{error}</p>
        </div>
        {onRetry && <button className="button button-secondary" onClick={onRetry}>Try again</button>}
      </div>
    );
  }

  return null;
}

export default Feedback;
