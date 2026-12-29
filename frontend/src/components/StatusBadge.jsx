const statusClass = {
  Open: "status-open",
  Claimed: "status-claimed",
  Returned: "status-returned",
};

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${statusClass[status] || ""}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
}

export default StatusBadge;
