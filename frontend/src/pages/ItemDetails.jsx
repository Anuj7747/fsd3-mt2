import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Feedback from "../components/Feedback.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { deleteItem, getItem, updateItem } from "../services/item.service.js";

function ItemDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");

  const loadItem = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getItem(id);
      setItem(result.item);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  async function changeStatus(status) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await updateItem(id, { status });
      setItem(result.item);
      setNotice(`Status updated to ${status}.`);
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeReport() {
    if (!window.confirm("Delete this report? This cannot be undone.")) return;
    setSaving(true);
    setError("");
    try {
      await deleteItem(id);
      navigate("/items", { state: { notice: "Report deleted." } });
    } catch (deleteError) {
      setError(deleteError.message);
      setSaving(false);
    }
  }

  return (
    <div className="content-page narrow-page">
      <Link className="back-link" to="/items">← Back to reports</Link>
      {notice && <div className="notice-banner" role="status">{notice}</div>}
      <Feedback loading={loading} error={error} onRetry={loadItem} />
      {!loading && !error && item && (
        <article className="detail-panel panel">
          <div className="detail-topline">
            <span className={`type-label type-${item.reportType.toLowerCase()}`}>{item.reportType} item</span>
            <StatusBadge status={item.status} />
          </div>
          <span className="eyebrow">{item.category}</span>
          <h1>{item.itemName}</h1>
          <p className="detail-description">{item.description}</p>

          <div className="detail-facts">
            <div><span>Location</span><strong>{item.location}</strong></div>
            <div><span>{item.reportType === "Lost" ? "Date lost" : "Date found"}</span><strong>{new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(item.reportDate))}</strong></div>
            <div><span>Reported by</span><strong>{item.studentName}</strong></div>
            <div><span>Roll number</span><strong>{item.rollNumber}</strong></div>
            <div className="fact-full"><span>Contact email</span><a href={`mailto:${item.contactEmail}`}>{item.contactEmail}</a></div>
          </div>

          <section className="status-actions">
            <div>
              <h2>Update report status</h2>
              <p>Choose the status that best describes this item now.</p>
            </div>
            <div className="status-buttons">
              {["Open", "Claimed", "Returned"].map((status) => (
                <button
                  className={`button ${item.status === status ? "button-primary" : "button-secondary"}`}
                  key={status}
                  onClick={() => changeStatus(status)}
                  disabled={saving || item.status === status}
                >
                  {status}
                </button>
              ))}
            </div>
          </section>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="detail-bottom">
            <span>Report ID: <code>{item._id}</code></span>
            <button className="button button-danger" onClick={removeReport} disabled={saving}>Delete report</button>
          </div>
        </article>
      )}
    </div>
  );
}

export default ItemDetails;
