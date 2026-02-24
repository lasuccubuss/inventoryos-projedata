import React, { useState, useEffect, useCallback } from 'react';
import { productsApi } from '../services/api';

export default function ProductionSuggestionPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true); setError('');
      setData(await productsApi.getProductionSuggestion());
    } catch { setError('Erro ao calcular sugestão de produção.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const formatCurrency = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">// Sugestão de Produção</h1>
          <p className="page-subtitle">Produtos que podem ser fabricados com o estoque atual — priorizados por maior valor</p>
        </div>
        <button className="btn btn-success refresh-btn" onClick={load}>↺ Recalcular</button>
      </div>

      {error && <div className="error-msg">⚠ {error}</div>}

      {loading ? (
        <div className="loading">Calculando sugestão de produção...</div>
      ) : !data || data.suggestions.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🏭</span>
          <p className="empty-state-text">Nenhum produto pode ser produzido com o estoque atual.</p>
          <p style={{color:'var(--text-dim)', fontSize:'0.82rem', marginTop:'8px'}}>
            Verifique se há matérias-primas em estoque e produtos com insumos associados.
          </p>
        </div>
      ) : (
        <>
          <div style={{marginBottom:'8px', color:'var(--text-muted)', fontSize:'0.82rem', fontFamily:'var(--mono)'}}>
            {data.suggestions.length} produto(s) podem ser produzidos
          </div>

          {data.suggestions.map((item, idx) => (
            <div className="suggestion-card" key={item.productId}>
              <div>
                <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                  <span style={{fontFamily:'var(--mono)', fontSize:'0.75rem', color:'var(--text-dim)'}}>#{idx + 1}</span>
                  <span className="suggestion-product-name">{item.productName}</span>
                </div>
                <div className="suggestion-meta">
                  <span className="suggestion-qty">
                    Unidades a produzir: <strong>{item.suggestedQuantity}</strong>
                  </span>
                  <span className="suggestion-qty">
                    Valor unitário: <strong>{formatCurrency(item.productPrice)}</strong>
                  </span>
                </div>
              </div>
              <div className="suggestion-value">
                <div className="suggestion-total-label">Valor Total</div>
                <div className="suggestion-total-amount">{formatCurrency(item.totalValue)}</div>
              </div>
            </div>
          ))}

          <div className="grand-total-box">
            <span className="grand-total-label">💰 Valor Total da Produção Sugerida</span>
            <span className="grand-total-value">{formatCurrency(data.grandTotalValue)}</span>
          </div>
        </>
      )}
    </div>
  );
}
