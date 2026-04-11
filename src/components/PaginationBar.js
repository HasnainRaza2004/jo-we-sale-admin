import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Shared pagination (same layout as Orders listing).
 * @param {number} currentPage — 1-based
 * @param {(n: number) => void} setCurrentPage
 * @param {number} filteredLength — total items after filters
 * @param {number} itemsPerPage
 * @param {string} entityLabel — e.g. "orders", "products" (lowercase, plural)
 */
export function PaginationBar({ currentPage, setCurrentPage, filteredLength, itemsPerPage, entityLabel }) {
  const totalPages = Math.max(1, Math.ceil(filteredLength / itemsPerPage) || 1);
  const from = filteredLength === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const to = filteredLength === 0 ? 0 : Math.min(currentPage * itemsPerPage, filteredLength);

  return (
    <div className="pagination">
      <span className="pagination-info">
        Showing {from} to {to} of {filteredLength} {entityLabel}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            type="button"
            className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`}
            onClick={() => setCurrentPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
        <button
          type="button"
          className="pagination-btn"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
