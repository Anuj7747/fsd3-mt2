import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";

function ItemCard({ item }) {
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(item.reportDate)
  );

  return (
    <article className="item-card panel">
      <div className="item-card-top">
        <span className={`type-label type-${item.reportType.toLowerCase()}`}>
          {item.reportType}
        </span>
        <StatusBadge status={item.status} />
      </div>
      <div>
        <p className="item-category">{item.category}</p>
        <h3><Link to={`/items/${item._id}`}>{item.itemName}</Link></h3>
        <p className="item-description">{item.description}</p>
      </div>
      <div className="item-card-meta">
        <span><span aria-hidden="true">⌖</span> {item.location}</span>
        <time dateTime={item.reportDate}>{date}</time>
      </div>
      <Link className="text-link" to={`/items/${item._id}`}>
        View report <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

export default ItemCard;
