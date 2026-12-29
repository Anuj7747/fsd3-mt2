import { Link, NavLink, Route, Routes } from "react-router-dom";
import BrowseItems from "./pages/BrowseItems.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ItemDetails from "./pages/ItemDetails.jsx";
import ReportItem from "./pages/ReportItem.jsx";

const studentName = import.meta.env.VITE_STUDENT_NAME || "Anuj Kumar Kushwaha";
const rollNumber = import.meta.env.VITE_STUDENT_ROLL_NUMBER || "2500320100243";

function App() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="Campus Lost and Found home">
            <span className="brand-mark" aria-hidden="true">F</span>
            <span>
              <strong>Found on Campus</strong>
              <small>Lost &amp; found portal</small>
            </span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/items">Browse items</NavLink>
            <NavLink className="nav-cta" to="/report">Report an item</NavLink>
          </nav>
        </div>
      </header>

      <main className="page-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/items" element={<BrowseItems />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route path="/report" element={<ReportItem />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <span>Campus Lost &amp; Found Portal</span>
        <span>Created by {studentName} <span aria-hidden="true">·</span> Roll No. {rollNumber}</span>
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <section className="empty-state panel">
      <span className="eyebrow">Page not found</span>
      <h1>We could not find that page.</h1>
      <Link className="button button-primary" to="/">Back to dashboard</Link>
    </section>
  );
}

export default App;
