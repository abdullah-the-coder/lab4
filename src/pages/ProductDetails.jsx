import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function ProductDetails() {
  const { id } = useParams();
  const [state, setState] = useState({
    loading: true,
    error: null,
    product: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setState({ loading: true, error: null, product: null });
      try {
        const res = await fetch(`https://dummyjson.com/products/${id}`);
        if (!res.ok) throw new Error("Failed to fetch product");
        const data = await res.json();
        if (!cancelled) setState({ loading: false, error: null, product: data });
      } catch (e) {
        if (!cancelled)
          setState({ loading: false, error: "Failed to load product", product: null });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.loading) return <div className="muted">Loading…</div>;
  if (state.error) return <div className="error">{state.error}</div>;
  if (!state.product) return null;

  const p = state.product;

  return (
    <div className="details">
      <div className="details-header">
        <h1>{p.title}</h1>
        <Link to="/" className="back-link">← Back</Link>
      </div>

      <div className="details-grid">
        <div className="gallery">
          <div className="hero">
            <img
              src={p.thumbnail || p.images?.[0]}
              alt={p.title}
              loading="eager"
            />
          </div>
          <div className="thumbs">
            {(p.images || []).map((src, i) => (
              <img key={i} src={src} alt={`${p.title} ${i + 1}`} loading="lazy" />
            ))}
          </div>
        </div>

        <div className="specs">
          <div className="spec-row"><span>Price</span><b>${p.price}</b></div>
          {"discountPercentage" in p && (
            <div className="spec-row">
              <span>Discount</span><b>{p.discountPercentage}%</b>
            </div>
          )}
          {"rating" in p && (
            <div className="spec-row"><span>Rating</span><b>{p.rating}</b></div>
          )}
          {"stock" in p && (
            <div className="spec-row"><span>Stock</span><b>{p.stock}</b></div>
          )}
          {"brand" in p && (
            <div className="spec-row"><span>Brand</span><b>{p.brand}</b></div>
          )}
          {"category" in p && (
            <div className="spec-row"><span>Category</span><b>{p.category}</b></div>
          )}
          {"warrantyInformation" in p && (
            <div className="spec-row">
              <span>Warranty</span><b>{p.warrantyInformation}</b>
            </div>
          )}
          {"shippingInformation" in p && (
            <div className="spec-row">
              <span>Shipping</span><b>{p.shippingInformation}</b>
            </div>
          )}
        </div>
      </div>

      {"description" in p && <p className="desc">{p.description}</p>}
    </div>
  );
}
