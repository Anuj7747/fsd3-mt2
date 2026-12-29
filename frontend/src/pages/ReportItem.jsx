import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createItem } from "../services/item.service.js";

const categories = ["Electronics", "ID Card", "Books", "Bags", "Accessories", "Other"];

function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function ReportItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    itemName: "",
    description: "",
    reportType: "Lost",
    category: "",
    location: "",
    reportDate: localToday(),
    studentName: "",
    rollNumber: "",
    contactEmail: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitReport(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const { item } = await createItem(form);
      navigate(`/items/${item._id}`, { state: { notice: "Your report is now on the campus board." } });
    } catch (submitError) {
      setError(submitError.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="content-page narrow-page">
      <section className="page-intro">
        <span className="eyebrow">Help it find its way</span>
        <h1>Report an item</h1>
        <p>Share a few details so the right person can recognize it.</p>
      </section>

      <form className="form-panel panel" onSubmit={submitReport}>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-section-heading">
          <span className="form-step">01</span>
          <div><h2>Item details</h2><p>Tell us what happened and where.</p></div>
        </div>
        <div className="form-grid">
          <label>
            <span>Report type <b>*</b></span>
            <select name="reportType" value={form.reportType} onChange={updateField} required>
              <option value="Lost">Lost</option>
              <option value="Found">Found</option>
            </select>
          </label>
          <label>
            <span>Category <b>*</b></span>
            <select name="category" value={form.category} onChange={updateField} required>
              <option value="">Choose a category</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="field-full">
            <span>Item name <b>*</b></span>
            <input name="itemName" value={form.itemName} onChange={updateField} maxLength="120" placeholder="e.g. Navy blue water bottle" required />
          </label>
          <label className="field-full">
            <span>Description <b>*</b></span>
            <textarea name="description" value={form.description} onChange={updateField} rows="4" maxLength="2000" placeholder="Add identifying details such as color, brand, or contents." required />
          </label>
          <label>
            <span>Location <b>*</b></span>
            <input name="location" value={form.location} onChange={updateField} maxLength="160" placeholder="Where was it last seen?" required />
          </label>
          <label>
            <span>Date <b>*</b></span>
            <input type="date" name="reportDate" value={form.reportDate} onChange={updateField} max={localToday()} required />
          </label>
        </div>

        <div className="form-divider" />
        <div className="form-section-heading">
          <span className="form-step">02</span>
          <div><h2>Your contact details</h2><p>These details help someone get in touch about the item.</p></div>
        </div>
        <div className="form-grid">
          <label>
            <span>Student name <b>*</b></span>
            <input name="studentName" value={form.studentName} onChange={updateField} maxLength="120" autoComplete="name" required />
          </label>
          <label>
            <span>Roll number <b>*</b></span>
            <input name="rollNumber" value={form.rollNumber} onChange={updateField} maxLength="40" required />
          </label>
          <label className="field-full">
            <span>Contact email <b>*</b></span>
            <input type="email" name="contactEmail" value={form.contactEmail} onChange={updateField} maxLength="254" autoComplete="email" required />
          </label>
        </div>

        <div className="form-footer">
          <p>New reports are marked <strong>Open</strong> until their status is updated.</p>
          <div className="form-actions">
            <Link className="button button-secondary" to="/">Cancel</Link>
            <button className="button button-primary" type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Publish report"}
              {!submitting && <span aria-hidden="true">↗</span>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ReportItem;
