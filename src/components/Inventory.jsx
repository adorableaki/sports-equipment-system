import { useState, useEffect } from 'react';

export default function Inventory() {
  const [equipment, setEquipment] = useState([]);
  const [formData, setFormData] = useState({ name: '', category: '', totalQty: '' });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  const API_URL = 'http://localhost:3001/api/equipment';

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setEquipment(data);
    } catch (err) {
      console.error('Error loading equipment:', err);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.totalQty) {
      showMessage('Please fill all fields!', 'error');
      return;
    }

    try {
      if (editingId) {
        // Edit existing item
        const item = equipment.find(i => i.id === editingId);
        const diff = item.total_qty - item.available_qty;
        const newTotal = parseInt(formData.totalQty);
        
        const updateRes = await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            category: formData.category,
            total_qty: newTotal,
            available_qty: Math.max(0, newTotal - diff)
          })
        });

        if (updateRes.ok) showMessage('✅ Item updated successfully!');
        setEditingId(null);
      } else {
        // Add new item
        const addRes = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            category: formData.category,
            total_qty: parseInt(formData.totalQty),
            available_qty: parseInt(formData.totalQty)
          })
        });

        if (addRes.ok) showMessage('✅ Item added successfully!');
      }
      
      loadEquipment();
      setFormData({ name: '', category: '', totalQty: '' });
    } catch (err) {
      showMessage('❌ Error saving item', 'error');
      console.error(err);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      category: item.category,
      totalQty: item.total_qty
    });
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const deleteRes = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (deleteRes.ok) showMessage('🗑️ Item deleted!');
      loadEquipment();
    } catch (err) {
      showMessage('❌ Error deleting item', 'error');
      console.error(err);
    }
  };

  const totalItems = equipment.reduce((sum, i) => sum + i.total_qty, 0);
  const totalAvailable = equipment.reduce((sum, i) => sum + i.available_qty, 0);

  return (
    <div>
      <h2>Inventory Management</h2>

      {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

      {/* Stats */}
      <div className="stats-bar">
        <div className="stat-card">
          <h4>Total Types</h4>
          <p>{equipment.length}</p>
        </div>
        <div className="stat-card">
          <h4>Total Quantity</h4>
          <p>{totalItems}</p>
        </div>
        <div className="stat-card">
          <h4>Available Now</h4>
          <p>{totalAvailable}</p>
        </div>
      </div>

      {/* Add/Edit Form */}
      <div className="form-card">
        <h3>{editingId ? 'Edit Equipment' : 'Add New Equipment'}</h3>
        <form onSubmit={handleSubmit} className="form-group">
          <input
            type="text"
            placeholder="Equipment Name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
          <input
            type="text"
            placeholder="Category (e.g., Ball Sports, Racket Sports)"
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          />
          <input
            type="number"
            placeholder="Total Quantity"
            min="1"
            value={formData.totalQty}
            onChange={(e) => setFormData({...formData, totalQty: e.target.value})}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Item' : 'Add to Inventory'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ name: '', category: '', totalQty: '' });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Inventory List */}
      <h3>Equipment List</h3>
      <div className="grid">
        {equipment.map(item => (
          <div key={item.id} className="card">
            <h3>{item.name}</h3>
            <p>Category: {item.category}</p>
            <p>Total: {item.total_qty}</p>
            <p className="stock">
              Available: {item.available_qty > 0
                ? <span className="available">{item.available_qty}</span>
                : <span className="unavailable">None</span>
              }
            </p>
            <div className="card-buttons">
              <button className="btn btn-secondary" onClick={() => handleEdit(item)}>Edit</button>
              <button className="btn btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
