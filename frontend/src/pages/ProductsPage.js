import React, { useState, useEffect, useCallback } from 'react';
import { productsApi, rawMaterialsApi } from '../services/api';

const EMPTY_FORM = { name: '', price: '', rawMaterials: [] };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [allRawMaterials, setAllRawMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError('');
      const [prods, rms] = await Promise.all([productsApi.getAll(), rawMaterialsApi.getAll()]);
      setProducts(prods); setAllRawMaterials(rms);
    } catch { setError('Erro ao carregar dados.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditingItem(null); setForm(EMPTY_FORM); setError(''); setModalOpen(true); };
  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      price: item.price,
      rawMaterials: item.rawMaterials.map(prm => ({ rawMaterialId: prm.rawMaterialId, requiredQuantity: prm.requiredQuantity }))
    });
    setError('');
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);

  const addRawMaterial = () => setForm(f => ({...f, rawMaterials: [...f.rawMaterials, { rawMaterialId: '', requiredQuantity: '' }]}));
  const removeRawMaterial = (idx) => setForm(f => ({...f, rawMaterials: f.rawMaterials.filter((_, i) => i !== idx)}));
  const updateRawMaterial = (idx, field, value) => setForm(f => ({
    ...f,
    rawMaterials: f.rawMaterials.map((rm, i) => i === idx ? {...rm, [field]: value} : rm)
  }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = {
        name: form.name,
        price: parseFloat(form.price),
        rawMaterials: form.rawMaterials
          .filter(rm => rm.rawMaterialId && rm.requiredQuantity)
          .map(rm => ({ rawMaterialId: parseInt(rm.rawMaterialId), requiredQuantity: parseInt(rm.requiredQuantity) }))
      };
      if (editingItem) await productsApi.update(editingItem.id, payload);
      else await productsApi.create(payload);
      closeModal(); await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir este produto?')) return;
    try { await productsApi.delete(id); await load(); }
    catch { setError('Erro ao excluir.'); }
  };

  const formatCurrency = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">// Produtos</h1>
          <p className="page-subtitle">Cadastre produtos e vincule matérias-primas necessárias</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Novo Produto</button>
      </div>

      {error && <div className="error-msg">⚠ {error}</div>}

      {loading ? (
        <div className="loading">Carregando...</div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">📦</span>
          <p className="empty-state-text">Nenhum produto cadastrado ainda.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Valor</th>
                <th>Matérias-Primas</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><span className="badge badge-blue">{p.id}</span></td>
                  <td>{p.name}</td>
                  <td><span className="price">{formatCurrency(p.price)}</span></td>
                  <td>
                    <div style={{display:'flex', gap:'6px', flexWrap:'wrap'}}>
                      {p.rawMaterials.length === 0
                        ? <span style={{color:'var(--text-dim)', fontSize:'0.8rem'}}>Nenhuma</span>
                        : p.rawMaterials.map(prm => (
                          <span key={prm.id} className="badge badge-blue" title={`${prm.requiredQuantity} un. necessárias`}>
                            {prm.rawMaterialName} ×{prm.requiredQuantity}
                          </span>
                        ))
                      }
                    </div>
                  </td>
                  <td>
                    <div className="td-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>✏ Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑 Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editingItem ? 'Editar Produto' : 'Novo Produto'}</span>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="error-msg">⚠ {error}</div>}

                <div className="form-group">
                  <label>Nome do Produto</label>
                  <input type="text" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="Ex: Engrenagem Industrial" required />
                </div>

                <div className="form-group">
                  <label>Valor (R$)</label>
                  <input type="number" step="0.01" min="0.01" value={form.price} onChange={e => setForm(f=>({...f,price:e.target.value}))} placeholder="Ex: 150.00" required />
                </div>

                <div className="rm-section">
                  <div className="rm-section-header">
                    <span className="rm-section-title">🧱 Matérias-Primas</span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={addRawMaterial}>+ Adicionar</button>
                  </div>

                  {form.rawMaterials.length === 0 && (
                    <p style={{color:'var(--text-dim)', fontSize:'0.82rem', textAlign:'center', padding:'12px'}}>
                      Nenhuma matéria-prima vinculada.
                    </p>
                  )}

                  {form.rawMaterials.map((rm, idx) => (
                    <div className="rm-row" key={idx}>
                      <select value={rm.rawMaterialId} onChange={e => updateRawMaterial(idx, 'rawMaterialId', e.target.value)} required>
                        <option value="">Selecionar matéria-prima...</option>
                        {allRawMaterials.map(m => <option key={m.id} value={m.id}>{m.name} (estoque: {m.stockQuantity})</option>)}
                      </select>
                      <input
                        type="number" min="1" placeholder="Qtd"
                        value={rm.requiredQuantity}
                        onChange={e => updateRawMaterial(idx, 'requiredQuantity', e.target.value)}
                        style={{width:'80px'}}
                        required
                      />
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeRawMaterial(idx)}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
