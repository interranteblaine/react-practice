import { NavLink } from "react-router";
import "./Navigation.css";

const DRILLS: { path: string; label: string }[] = [
  { path: "/", label: "Home" },
  { path: "/client-table", label: "Client Table" },
  { path: "/server-table", label: "Server Table" },
];

export function Navigation() {
  return (
    <nav className="navigation">
      <ul>
        {DRILLS.map((d) => (
          <li key={d.path}>
            <NavLink
              to={d.path}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {d.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
