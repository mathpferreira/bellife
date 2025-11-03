import React, { useEffect, useState } from "react";

const STORAGE_KEY = "store_products";

function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export default function StoreFront() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    setProducts(loadProducts());
  }, []);

  return (
    <main className="store-root">
      <div className="store-hero card">
        <h2>Bem-vindo à loja</h2>
        <p className="muted">Navegue pelos produtos. Este é o ambiente público (fictício) — compras são ilustrativas.</p>
      </div>

      <div className="product-grid">
        {products.length === 0 && (
          <div className="muted">Nenhum produto no catálogo. Vá em Dashboard e adicione alguns.</div>
        )}

        {products.map((p) => (
          <article className="product-card" key={p.id}>
            <div className="product-media">
              <img src={p.image || "https://via.placeholder.com/420x280?text=Sem+imagem"} alt={p.name} />
            </div>
            <div className="product-body">
              <h3>{p.name}</h3>
              <div className="product-meta">
                <div className="price">R$ {Number(p.price || 0).toFixed(2)}</div>
                <div className={`stock ${p.stock < 10 ? "low" : p.stock < 20 ? "med" : "high"}`}>Estoque: {p.stock}</div>
              </div>
              <p className="product-desc">{p.description || "—"}</p>
              <div className="product-actions">
                <button className="primary">Comprar</button>
                <button className="secondary">Ver detalhes</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
