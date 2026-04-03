import { useState } from 'react';
import axios from 'axios';
import '../styles/modal.css';

const CATEGORIES = ['Cooked Food', 'Fruits', 'Vegetables', 'Bakery', 'Dairy', 'Other'];

export default function FoodForm({ food, onClose, onSave }) {
  const [form, setForm] = useState({
    name: food?.name || '',
    quantity: food?.quantity || '',
    unit: food?.unit || 'servings',
    expiry: food?.expiry || '',
    location: food?.location || '',
    description: food?.description || '',
    category: food?.category || 'Other',
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(food?.image || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);

      if (food) {
        await axios.put(`/api/foods/${food.id}`, fd);
      } else {
        await axios.post('/api/foods', fd);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{food ? 'Edit Listing' : 'Add Food Donation'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={submit} className="modal-form">
          <div className="form-row">
            <div className="field">
              <label>Food Name *</label>
              <input name="name" value={form.name} onChange={handle} placeholder="e.g. Rice & Dal" required />
            </div>
            <div className="field">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handle}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Quantity *</label>
              <input type="number" name="quantity" value={form.quantity} onChange={handle} placeholder="5" required min="1" />
            </div>
            <div className="field">
              <label>Unit</label>
              <select name="unit" value={form.unit} onChange={handle}>
                {['servings', 'kg', 'packets', 'boxes', 'liters', 'pieces'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Expiry Date *</label>
            <input type="date" name="expiry" value={form.expiry} onChange={handle} required min={new Date().toISOString().split('T')[0]} />
          </div>

          <div className="field">
            <label>Location / Address *</label>
            <input name="location" value={form.location} onChange={handle} placeholder="e.g. Sector 12, Chandigarh" required />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handle} placeholder="Any details about the food, allergies, etc." rows={3} />
          </div>

          <div className="field">
            <label>Food Image</label>
            <div className="img-upload-wrap">
              {preview && <img src={preview} alt="preview" className="img-preview" />}
              <label className="img-upload-btn">
                📷 {preview ? 'Change Image' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleImage} hidden />
              </label>
            </div>
          </div>

          {error && <div className="form-error">⚠️ {error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? 'Saving...' : food ? 'Update Listing' : 'Post Donation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}