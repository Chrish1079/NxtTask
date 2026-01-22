export function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;

  const { page, pages, has_next, has_prev, total } = pagination;

  return (
    <div className="pagination">
      <div className="pagination-info">
        Showing {((page - 1) * pagination.per_page) + 1}–
        {Math.min(page * pagination.per_page, total)} of {total}
      </div>
      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onPageChange(page - 1)}
          disabled={!has_prev}
        >
          Previous
        </button>
        <span className="pagination-page">
          Page {page} of {pages}
        </span>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onPageChange(page + 1)}
          disabled={!has_next}
        >
          Next
        </button>
      </div>
    </div>
  );
}

