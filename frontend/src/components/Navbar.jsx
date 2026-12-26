import { NavLink } from "react-router-dom";
import { Activity } from "lucide-react";

function Navbar() {
  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <Activity size={22} aria-hidden="true" />
          <span>MedSearch</span>
        </NavLink>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/dictionary" className={linkClass}>
            Dictionary
          </NavLink>
          <NavLink to="/history" className={linkClass}>
            History
          </NavLink>
          <NavLink to="/benchmark" className={linkClass}>
            Benchmark
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
