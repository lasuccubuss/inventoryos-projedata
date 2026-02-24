import React, { useState } from 'react';
import RawMaterialsPage from './pages/RawMaterialsPage';
import ProductsPage from './pages/ProductsPage';
import ProductionSuggestionPage from './pages/ProductionSuggestionPage';
import './App.css';

const PAGES = {
  PRODUCTS: 'products',
  RAW_MATERIALS: 'rawMaterials',
  PRODUCTION: 'production',
};

function App() {
  const [currentPage, setCurrentPage] = useState(PAGES.PRODUCTS);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">⚙</span>
          <span className="brand-name">InventoryOS</span>
        </div>
        <nav className="app-nav">
          <button
            className={`nav-btn ${currentPage === PAGES.PRODUCTS ? 'active' : ''}`}
            onClick={() => setCurrentPage(PAGES.PRODUCTS)}
          >
            <span>📦</span> Produtos
          </button>
          <button
            className={`nav-btn ${currentPage === PAGES.RAW_MATERIALS ? 'active' : ''}`}
            onClick={() => setCurrentPage(PAGES.RAW_MATERIALS)}
          >
            <span>🧱</span> Matérias-Primas
          </button>
          <button
            className={`nav-btn nav-btn--highlight ${currentPage === PAGES.PRODUCTION ? 'active' : ''}`}
            onClick={() => setCurrentPage(PAGES.PRODUCTION)}
          >
            <span>🏭</span> Sugestão de Produção
          </button>
        </nav>
      </header>

      <main className="app-main">
        {currentPage === PAGES.PRODUCTS && <ProductsPage />}
        {currentPage === PAGES.RAW_MATERIALS && <RawMaterialsPage />}
        {currentPage === PAGES.PRODUCTION && <ProductionSuggestionPage />}
      </main>
    </div>
  );
}

export default App;
