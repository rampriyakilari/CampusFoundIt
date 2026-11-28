import { useState, useEffect, useRef } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function App() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    itemName: '',
    type: 'Lost',
    location: '',
    contact: ''
  });

  const fetchItems = async () => {
    try {
      const res = await fetch(`${API_URL}/api/items`);
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error('Error fetching items:', err);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('itemName', form.itemName);
      formData.append('type', form.type);
      formData.append('location', form.location);
      formData.append('contact', form.contact);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await fetch(`${API_URL}/api/items`, {
        method: 'POST',
        body: formData
      });

      setForm({ itemName: '', type: 'Lost', location: '', contact: '' });
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchItems();
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setUploading(false);
    }
  };

  const toggleResolve = async (id) => {
    await fetch(`${API_URL}/api/items/${id}`, { method: 'PUT' });
    fetchItems();
  };

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/items/${id}`, { method: 'DELETE' });
    fetchItems();
  };

  const filteredItems = items.filter((item) =>
    filter === 'All' ? true : item.type === filter
  );

  const inputStyle = {
    width: '100%',
    height: '48px',
    padding: '12px 14px',
    border: '1.5px solid #94a3b8',
    borderRadius: '8px',
    fontSize: '1.05rem',
    boxSizing: 'border-box',
    backgroundColor: '#fff',
    color: '#0f172a'
  };

  const labelStyle = {
    display: 'block',
    fontWeight: 'bold',
    fontSize: '0.95rem',
    marginBottom: '6px'
  };

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: '800px', margin: '2rem auto', padding: '0 1rem', color: '#0f172a' }}>
      <h1 style={{ marginBottom: '0.25rem' , textAlign:'center'}}>CMRIT FoundIt — Campus Lost &amp; Found</h1>
      <p style={{ color: '#475569', marginTop: 0, marginBottom: '1.5rem', fontSize: '1.05rem',textAlign:'center' }}>
        Report lost belongings or post items found around campus.
      </p>

      {/* Report Form Card */}
      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: '#f8fafc',
          border: '2px solid #cbd5e1',
          borderRadius: '10px',
          padding: '24px',
          marginBottom: '24px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px'
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.25rem', gridColumn: '1 / -1' , textAlign:'center'}}>Report an Item</h2>

        <div>
          <label style={labelStyle}>Status</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            style={inputStyle}
          >
            <option value="Lost">Lost Item</option>
            <option value="Found">Found Item</option>
          </select>
        </div>

        <div>
          <label style={labelStyle}>Item Name</label>
          <input
            type="text"
            placeholder="e.g., Blue Water Bottle, ID Card"
            value={form.itemName}
            onChange={(e) => setForm({ ...form, itemName: e.target.value })}
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label style={labelStyle}>Location</label>
          <input
            type="text"
            placeholder="e.g., Library 2nd Floor, Canteen"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label style={labelStyle}>Contact Details</label>
          <input
            type="text"
            placeholder="e.g., 9876543210 or Hostel Room 204"
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            style={inputStyle}
            required
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Item Photo (Optional)</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
            style={{ ...inputStyle, padding: '10px' }}
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          style={{
            gridColumn: '1 / -1',
            height: '50px',
            backgroundColor: uploading ? '#94a3b8' : '#2563eb',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '1.1rem',
            border: 'none',
            borderRadius: '8px',
            cursor: uploading ? 'not-allowed' : 'pointer',
            marginTop: '4px'
          }}
        >
          {uploading ? 'Uploading & Posting...' : 'Post Alert'}
        </button>
      </form>

      {/* Filter Tabs */}
      <div style={{ marginBottom: '15px', display: 'flex', gap: '8px' }}>
        {['All', 'Lost', 'Found'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            style={{
              fontWeight: filter === tab ? 'bold' : 'normal',
              background: filter === tab ? '#2563eb' : '#e2e8f0',
              color: filter === tab ? '#fff' : '#0f172a',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '1rem',
              cursor: 'pointer'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Items List */}
      <div style={{ display: 'grid', gap: '12px' }}>
        {filteredItems.length === 0 ? (
          <p style={{ color: '#64748b' }}>No items reported yet.</p>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item._id}
              style={{
                border: '1px solid #cbd5e1',
                padding: '14px',
                borderRadius: '8px',
                background: item.isResolved ? '#f1f5f9' : '#fff',
                opacity: item.isResolved ? 0.75 : 1
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div>
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      marginRight: '8px',
                      background: item.type === 'Lost' ? '#fee2e2' : '#dcfce7',
                      color: item.type === 'Lost' ? '#b91c1c' : '#15803d'
                    }}
                  >
                    {item.type.toUpperCase()}
                  </span>
                  <strong style={{ fontSize: '1.1rem', textDecoration: item.isResolved ? 'line-through' : 'none' }}>
                    {item.itemName}
                  </strong>
                  {item.isResolved && <span style={{ marginLeft: '8px', color: '#15803d', fontWeight: 'bold' }}>(Returned)</span>}
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => toggleResolve(item._id)}
                    style={{ padding: '6px 10px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #94a3b8', background: '#fff' }}
                  >
                    {item.isResolved ? 'Reopen' : 'Mark Returned'}
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    style={{ padding: '6px 10px', cursor: 'pointer', borderRadius: '4px', border: 'none', background: '#dc2626', color: '#fff' }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.itemName}
                  style={{
                    width: '100%',
                    maxHeight: '260px',
                    objectFit: 'cover',
                    borderRadius: '6px',
                    marginTop: '12px',
                    border: '1px solid #e2e8f0'
                  }}
                />
              )}

              <p style={{ margin: '10px 0 0', fontSize: '0.95rem', color: '#334155' }}>
                Location: <strong>{item.location}</strong> | Contact: <strong>{item.contact}</strong>
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}