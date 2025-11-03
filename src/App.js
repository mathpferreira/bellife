import React, { useState } from "react";
import StoreManager from "./StoreManager";
import StoreFront from "./StoreFront";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("store"); // "store" or "admin"

  return (
    <div className="app-root">
      <header className="topbar">
        <div className="brand">
          <div className="logo">SM</div>
          <div>
            <h1>BEL LIFE</h1>
            <div className="subtitle">site teste</div>
          </div>
        </div>

        <nav className="nav">
          <button className="nav-btn" onClick={() => setPage("store")}>Loja</button>
          <button className="nav-btn" onClick={() => setPage("admin")}>Dashboard</button>
        </nav>
      </header>

      <div className="content">
        {page === "store" ? <StoreFront /> : <StoreManager />}
      </div>

      <footer className="footer">© {new Date().getFullYear()} BEL LIFE by Isabelli Mafra</footer>
    </div>
  );
}
