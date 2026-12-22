import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function NewRecord() {
  const [formData, setFormData] = useState({
    site: '',
    month: '',
    activityValue: '',
    unit: '',
    scope: 1,
    factorId: ''
  });
  const [factors, setFactors] = useState([]);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFactors = async () => {
      try {
        const data = await api.get('/factors', token);
        setFactors(data.data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchFactors();
  }, [token]);

  const selectedFactor = factors.find(f => f._id === formData.factorId);

  useEffect(() => {
    if (formData.activityValue && selectedFactor) {
      const emissions = (formData.activityValue * selectedFactor.value) / 1000;
      setPreview(emissions.toFixed(2));
    } else {
      setPreview(null);
    }
  }, [formData.activityValue, selectedFactor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/records', {
        ...formData,
        activityValue: Number(formData.activityValue)
      }, token);
      navigate('/records');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '20px' }}>New Emission Record</h1>
      {error && <div style={{ color: 'red', marginBottom: '15px' }}>{error}</div>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Site</label>
          <input
            type="text"
            value={formData.site}
            onChange={(e) => setFormData({ ...formData, site: e.target.value })}
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Month (YYYY-MM)</label>
          <input
            type="text"
            value={formData.month}
            onChange={(e) => setFormData({ ...formData, month: e.target.value })}
            placeholder="2026-03"
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Activity Value</label>
          <input
            type="number"
            value={formData.activityValue}
            onChange={(e) => setFormData({ ...formData, activityValue: e.target.value })}
            required
            min="0"
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Emission Factor</label>
          <select
            value={formData.factorId}
            onChange={(e) => setFormData({ ...formData, factorId: e.target.value, unit: factors.find(f => f._id === e.target.value)?.unit || '', scope: factors.find(f => f._id === e.target.value)?.scope || 1 })}
            required
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box' }}
          >
            <option value="">Select a factor</option>
            {factors.map(factor => (
              <option key={factor._id} value={factor._id}>
                {factor.name} ({factor.unit}) - Scope {factor.scope} - {factor.value} kgCO2e/{factor.unit}
              </option>
            ))}
          </select>
        </div>
        {preview !== null && (
          <div style={{ background: '#e8f5e9', padding: '15px', borderRadius: '4px' }}>
            <strong>Emissions Preview:</strong> {preview} tCO2e
          </div>
        )}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="submit"
            disabled={loading}
            style={{ padding: '10px 20px', background: '#007bff', color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Creating...' : 'Create Record'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/records')}
            style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', cursor: 'pointer' }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
