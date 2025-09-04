import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function Sidebar() {
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState({ loading: true, error: null });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const active = searchParams.get("category") || "";

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setState({ loading: true, error: null });
      try {
        const res = await fetch("https://dummyjson.com/products/categories");
        if (!res.ok) throw new Error("Failed to fetch categories");
        const data = await res.json();

        // Normalize: supports both ["smartphones", ...] and [{slug:"smartphones", name:"Smartphones"}, ...]
        const normalized = Array.isArray(data)
          ? data
              .map((item) =>
                typeof item === "string"
                  ? item
                  : item?.slug || item?.name || ""
              )
              .filter(Boolean)
          : [];

        if (!cancelled) {
          setCategories(normalized);
          setState({ loading: false, error: null });
        }
      } catch (e) {
        if (!cancelled) setState({ loading: false, error: "Failed to load categories" });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function onSelect(cat) {
    const params = new URLSearchParams(searchParams);
    params.set("category", cat);
    navigate({ pathname: "/", search: params.toString() });
  }

  return (
    <aside className="sidebar">
      <h2>Categories</h2>
      {state.loading && <div className="muted">Loading…</div>}
      {state.error && <div className="error">{state.error}</div>}
      {!state.loading && !state.error && (
        <ul className="cat-list">
          {categories.map((cat) => (
            <li key={cat}>
              <button
                className={`cat-btn ${active === cat ? "active" : ""}`}
                onClick={() => onSelect(cat)}
              >
                {formatLabel(cat)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

function formatLabel(s) {
  return String(s)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
