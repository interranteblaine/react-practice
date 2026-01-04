import { Outlet } from "react-router";
import { Navigation } from "./Navigation";
import "./Layout.css";

export function Layout() {
  return (
    <div className="layout">
      <Navigation />
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
