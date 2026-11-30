import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ChangelogPage, StatusPage } from "./pages";
import Whitepaper from "./whitepaper";
import "./styles.css";

const DOCS_BASE = "https://nathanoyewole.github.io/rampart-docs-site/";

function DocsRedirect({ path }: { path: string }) {
  const slug = path.replace(/^\/docs\/?/, "").replace(/\/$/, "");
  const target = DOCS_BASE + (slug ? `${slug}/` : "");
  useEffect(() => { window.location.replace(target); }, [target]);
  return <main className="not-found"><h1>Docs moved ↗</h1><p>Redirecting to the standalone docs site.</p><a href={target}>Open docs ↗</a></main>;
}

const path = window.location.pathname.replace(/\/$/, "") || "/";
const page = path === "/whitepaper" ? <Whitepaper />
  : path === "/changelog" ? <ChangelogPage />
  : path === "/status" ? <StatusPage />
  : path === "/docs" || path.startsWith("/docs/") ? <DocsRedirect path={path} />
  : path === "/" ? <App />
  : <main className="not-found"><h1>Page not found</h1><p>The requested Rampart page does not exist.</p><a href="/">Return home →</a></main>;

createRoot(document.getElementById("root")!).render(<StrictMode>{page}</StrictMode>);
