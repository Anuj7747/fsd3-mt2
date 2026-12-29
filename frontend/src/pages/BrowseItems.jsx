import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Feedback from "../components/Feedback.jsx";
import ItemCard from "../components/ItemCard.jsx";
import { getItems } from "../services/item.service.js";

const categories = ["Electronics", "ID Card", "Books", "Bags", "Accessories", "Other"];

function BrowseItems() {
  const [filters, setFilters] = useState({
    itemName: "",
    reportType: "",
    category: "",
    status: "",
  });
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadItems = useCallback(async (nextPage = 1, nextFilters = filters) => {
    setLoading(true);
    setError("");
    try {
      const result = await getItems({ ...nextFilters, page: nextPage, limit: 9 });
      setItems(result.items);
      setPage(result.page);
      setPages(result.pages);
      setTotal(result.total);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadItems(1, filters);
  }, []);

  function updateFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submitFilters(event) {
    event.preventDefault();
    loadItems(1, filters);
  }

  function clearFilters() {
    const emptyFilters = { itemName: "", reportType: "", category: "", status: "" };
    setFilters(emptyFilters);
    loadItems(1, emptyFilters);
  }

  return (
    <div className="content-page">
      <section className="page-intro">
        <span className="eyebrow">Community board</span>
        <h1>Browse item reports</h1>
        <p>Search recent lost and found reports from around campus.</p>
      </section>

      <form className="filter-panel panel" onSubmit={submitFilters}>
        <label className="search-field">
          <span>Search by item name</span>
          <input
            name="itemName"
            value={filters.itemName}
            onChange={updateFilter}
            placeholder="Try “blue notebook”"
            maxLength="120"
          />
        </label>
        <label>
          <span>Report type</span>
          <select name="reportType" value={filters.reportType} onChange={updateFilter}>
            <option value="">All types</option>
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>
        </label>
        <label>
          <span>Category</span>
          <select name="category" value={filters.category} onChange={updateFilter}>
            <option value="">All categories</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>
          <span>Status</span>
          <select name="status" value={filters.status} onChange={updateFilter}>
            <option value="">All statuses</option>
            <option value="Open">Open</option>
            <option value="Claimed">Claimed</option>
            <option value="Returned">Returned</option>
          </select>
        </label>
        <div className="filter-actions">
          <button className="button button-primary" type="submit">Search</button>
          <button className="button button-secondary" type="button" onClick={clearFilters}>Clear</button>
        </div>
      </form>

      <div className="results-heading">
        <p>{loading ? "Loading reports..." : `${total} ${total === 1 ? "report" : "reports"} found`}</p>
        <Link className="text-link" to="/report">+ Report an item</Link>
      </div>

      <Feedback loading={loading} error={error} onRetry={() => loadItems(page, filters)} />
      {!loading && !error && items.length === 0 && (
        <div className="empty-state panel">
          <span className="empty-icon" aria-hidden="true">⌕</span>
          <h2>No reports match those filters.</h2>
          <p>Try changing your search or clearing the filters.</p>
          <button className="button button-secondary" onClick={clearFilters}>Clear filters</button>
        </div>
      )}
      {!loading && !error && items.length > 0 && (
        <>
          <div className="items-grid">
            {items.map((item) => <ItemCard key={item._id} item={item} />)}
          </div>
          {pages > 1 && (
            <nav className="pagination" aria-label="Report pages">
              <button
                className="button button-secondary"
                onClick={() => loadItems(page - 1)}
                disabled={page <= 1 || loading}
              >
                Previous
              </button>
              <span>Page {page} of {pages}</span>
              <button
                className="button button-secondary"
                onClick={() => loadItems(page + 1)}
                disabled={page >= pages || loading}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default BrowseItems;
