import React, { useState, useEffect, useCallback } from 'react';
import { rawMaterialsApi } from '../services/api';

const EMPTY_FORM = { name: '', stockQuantity: '' };

export default function RawMaterialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError('');
      setItems(await rawMaterialsApi.getAll());
    } catch { setError('Erro ao carregar matérias-primas.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditingItem(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (item) => { setEditingItem(item); setForm({ name: item.name, stockQuantity: item.stockQuantity }); setModalOpen(true); };
  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const payload = { name: form.name, stockQuantity: parseInt(form.stockQuantity) };
      if (editingItem) await rawMaterialsApi.update(editingItem.id, payload);
      else await rawMaterialsApi.create(payload);
      closeModal(); await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Excluir esta matéria-prima?')) return;
    try { await rawMaterialsApi.delete(id); await load(); }
    catch { setError('Erro ao excluir. Verifique se não está em uso.'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">// Matérias-Primas</h1>
          <p className="page-subtitle">Gerencie o estoque de insumos disponíveis</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nova Matéria-Prima</button>
      </div>

      {error && <div className="error-msg">⚠ {error}</div>}

      {loading ? (
        <div className="loading">Carregando...</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🧱</span>
          <p className="empty-state-text">Nenhuma matéria-prima cadastrada ainda.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Estoque</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td><span className="badge badge-blue">{item.id}</span></td>
                  <td>{item.name}</td>
                  <td>
                    <span className={`badge ${item.stockQuantity > 0 ? 'badge-green' : 'badge-orange'}`}>
                      {item.stockQuantity} un.
                    </span>
                  </td>
                  <td>
                    <div className="td-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}>✏ Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>🗑 Excluir</button>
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
              <span className="modal-title">{editingItem ? 'Editar Matéria-Prima' : 'Nova Matéria-Prima'}</span>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="error-msg">⚠ {error}</div>}
                <div className="form-group">
                  <label>Nome</label>
                  <input type="text" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Ex: Aço Carbono" required />
                </div>
                <div className="form-group">
                  <label>Quantidade em Estoque</label>
                  <input type="number" min="0" value={form.stockQuantity} onChange={e => setForm(f => ({...f, stockQuantity: e.target.value}))} placeholder="Ex: 500" required />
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
