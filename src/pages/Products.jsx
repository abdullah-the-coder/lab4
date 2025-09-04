import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";

export default function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const [state, setState] = useState({
    loading: false,
    error: null,
    items: [],
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!category) {
        setState({ loading: false, error: null, items: [] });
        return;
      }
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await fetch(
          `https://dummyjson.com/products/category/${encodeURIComponent(
            category
          )}`
        );
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        const items = Array.isArray(data) ? data : data?.products || [];
        if (!cancelled) setState({ loading: false, error: null, items });
      } catch (e) {
        if (!cancelled)
          setState({ loading: false, error: "Failed to load products", items: [] });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [category]);

  if (!category) {
    return (
      <div className="placeholder">
        Select a category from the sidebar.
      </div>
    );
  }

  return (
    <div className="products">
      <h1>{formatLabel(category)}</h1>

      {state.loading && <div className="muted">Loading…</div>}
      {state.error && <div className="error">{state.error}</div>}

      {!state.loading && !state.error && (
        <div className="grid">
          {state.items.map((p) => (
            <article className="card" key={p.id}>
              <div className="thumb-wrap">
                <img
                  src={p.thumbnail || (p.images && p.images[0])}
                  alt={p.title}
                  loading="lazy"
                />
              </div>
              <div className="card-body">
                <h3 className="card-title">{p.title}</h3>
                {"price" in p && <p className="price">${p.price}</p>}
                <Link to={`/product/${p.id}`} className="details-link">
                  View details
                </Link>
              </div>
            </article>
          ))}
          {state.items.length === 0 && (
            <div className="muted">No products found.</div>
          )}
        </div>
      )}
    </div>
  );
}

function formatLabel(s) {
  return String(s)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
