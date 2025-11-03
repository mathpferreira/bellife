import React, { useEffect, useState, useRef } from "react";

/*
StoreManager:
- products stored in localStorage under key 'store_products'
- image stored as base64 string (data URL) inside product.image
*/

const STORAGE_KEY = "store_products";

const sampleProducts = [
  {
    id: 1,
    name: "Camiseta Premium",
    price: 59.9,
    stock: 120,
    category: "Vestuário",
    image: "https://via.placeholder.com/240x160.png?text=Camiseta",
  },
  {
    id: 2,
    name: "Tênis Running",
    price: 299,
    stock: 38,
    category: "Calçados",
    image: "https://via.placeholder.com/240x160.png?text=Tênis",
  },
  {
    id: 3,
    name: "Mochila Urbana",
    price: 149.5,
    stock: 64,
    category: "Acessórios",
    image: "https://via.placeholder.com/240x160.png?text=Mochila",
  },
];

function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleProducts;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return sampleProducts;
    return parsed;
  } catch {
    return sampleProducts;
  }
}

export default function StoreManager() {
  const [products, setProducts] = useState(loadProducts);
  const [filter, setFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null or product object
  const fileRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const totals = {
    productsCount: products.length,
    totalStock: products.reduce((s, p) => s + (Number(p.stock) || 0), 0),
    revenueEstimate: products.reduce((s, p) => s + (Number(p.price) || 0) * 0.2, 0), // fake metric
  };

  function openNew() {
    setEditing({ name: "", price: "", stock: "", category: "", image: "" });
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing({ ...p });
    setModalOpen(true);
  }

  function handleDelete(id) {
    if (!confirm("Remover o produto selecionado?")) return;
    setProducts((prev) => prev.filter((x) => x.id !== id));
  }

  function handleImageFile(file, cb) {
    if (!file) return cb(null);
    const reader = new FileReader();
    reader.onload = () => cb(reader.result);
    reader.onerror = () => cb(null);
    reader.readAsDataURL(file);
  }

  function saveProduct(payload) {
    // validation
    if (!payload.name || !payload.sku) {
      // fallback: ensure name and sku exist
    }
    if (payload.id) {
      setProducts((prev) => prev.map((p) => (p.id === payload.id ? { ...payload } : p)));
    } else {
      payload.id = Date.now();
      setProducts((prev) => [payload, ...prev]);
    }
    setModalOpen(false);
    setEditing(null);
  }

  function onSubmitForm(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);

    const newProd = {
      id: editing?.id || undefined,
      name: fd.get("name") || "",
      sku: fd.get("sku") || `SKU-${Date.now()}`,
      price: parseFloat(fd.get("price")) || 0,
      stock: parseInt(fd.get("stock")) || 0,
      category: fd.get("category") || "",
      image: editing?.image || "",
      description: fd.get("description") || "",
    };

    const file = fd.get("image");
    // if file is a File object and has size -> convert
    if (file && file.size) {
      handleImageFile(file, (dataUrl) => {
        if (dataUrl) newProd.image = dataUrl;
        saveProduct(newProd);
      });
    } else {
      saveProduct(newProd);
    }
  }

  function exportJSON() {
    const dataStr = JSON.stringify(products, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJSON(e) {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed)) throw new Error("Formato inválido");
        setProducts(parsed);
        alert("Importado com sucesso");
      } catch (err) {
        alert("Erro ao importar: " + err.message);
      }
    };
    reader.readAsText(f);
  }

  const categories = Array.from(new Set(products.map((p) => p.category || "Sem categoria")));

  const filtered = products.filter((p) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.name || "").toLowerCase().includes(q) ||
      (p.sku || "").toLowerCase().includes(q) ||
      (p.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="manager-root">
      <div className="manager-header">
        <div>
          <h2>Dashboard — Gestão de Produtos</h2>
          <p className="muted">Adicione, edite e gerencie seu catálogo. Os dados são salvos localmente (localStorage).</p>
        </div>
        <div className="manager-actions">
          <button className="secondary" onClick={exportJSON}>Exportar JSON</button>
          <label className="btn-upload">
            Importar JSON
            <input type="file" accept="application/json" onChange={importJSON} />
          </label>
          <button className="primary" onClick={openNew}>+ Novo produto</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat">
          <h4>Total produtos</h4>
          <div className="big">{totals.productsCount}</div>
        </div>
        <div className="card stat">
          <h4>Estoque total</h4>
          <div className="big">{totals.totalStock}</div>
        </div>
        <div className="card stat">
          <h4>Estimativa (métrica)</h4>
          <div className="big">R$ {totals.revenueEstimate.toFixed(2)}</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-left">
          <div className="card search-card">
            <input
              placeholder="Pesquisar por nome, SKU ou categoria..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>

          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Nome</th>
                  <th>Preço</th>
                  <th>Estoque</th>
                  <th>Categoria</th>
                  <th style={{ width: 150 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="thumb">
                        <img src={p.image || "https://via.placeholder.com/120x80?text=Sem+imagem"} alt={p.name} />
                      </div>
                    </td>
                    <td>{p.name}</td>
                    <td>R$ {Number(p.price || 0).toFixed(2)}</td>
                    <td className={p.stock < 10 ? "stock-low" : p.stock < 20 ? "stock-medium" : "stock-high"}>
                      {p.stock}
                    </td>
                    <td>{p.category}</td>
                    <td>
                      <div className="actions-row">
                        <button className="secondary" onClick={() => openEdit(p)}>Editar</button>
                        <button className="danger" onClick={() => handleDelete(p.id)}>Remover</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted center">Nenhum produto encontrado</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="panel-right">
          <div className="card">
            <h4>Categorias</h4>
            <ul className="cat-list">
              <li key="all"><strong>Todas ({products.length})</strong></li>
              {categories.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h4>Atalhos</h4>
            <div className="shortcut-buttons">
              <button className="secondary" onClick={() => { setProducts(sampleProducts); alert("Restaurado dados de exemplo"); }}>Restaurar demo</button>
              <button className="secondary" onClick={() => { localStorage.removeItem(STORAGE_KEY); setProducts([]); alert("Todos os produtos removidos"); }}>Limpar tudo</button>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal */}
      {modalOpen && editing && (
        <div className="modal-overlay">
          <form className="modal" onSubmit={onSubmitForm}>
            <div className="modal-head">
              <h3>{editing.id ? "Editar produto" : "Novo produto"}</h3>
              <button type="button" className="close" onClick={() => { setModalOpen(false); setEditing(null); }}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-row">
                <label>Nome</label>
                <input name="name" defaultValue={editing.name} required />
              </div>

              <div className="form-row">
                <label>SKU</label>
                <input name="sku" defaultValue={editing.sku || `SKU-${Date.now()}`} />
              </div>

              <div className="form-row">
                <label>Preço (R$)</label>
                <input name="price" type="number" step="0.01" defaultValue={editing.price} />
              </div>

              <div className="form-row">
                <label>Estoque</label>
                <input name="stock" type="number" defaultValue={editing.stock} />
              </div>

              <div className="form-row">
                <label>Categoria</label>
                <input name="category" defaultValue={editing.category} />
              </div>

              <div className="form-row">
                <label>Descrição</label>
                <textarea name="description" defaultValue={editing.description || ""} />
              </div>

              <div className="form-row">
                <label>Imagem (subir arquivo)</label>
                <input name="image" ref={fileRef} type="file" accept="image/*" />
                <div className="img-preview">
                  <img src={editing.image || "https://via.placeholder.com/300x200?text=Sem+imagem"} alt="preview" />
                </div>
              </div>
            </div>

            <div className="modal-foot">
              <button type="button" className="secondary" onClick={() => { setModalOpen(false); setEditing(null); }}>Cancelar</button>
              <button type="submit" className="primary">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
