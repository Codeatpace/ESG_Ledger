import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function EditRecord() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    site: '',
    month: '',
    activityValue: '',
    factorId: ''
  });
  const [factors, setFactors] = useState([]);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fetchLoading, setFetchLoading] = useState(true);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setFetchLoading(true);
        const [recordData, factorsData] = await Promise.all([
          api.get(`/records/${id}`, token),
          api.get('/factors', token)
        ]);
        
        const record = recordData.data;
        setFormData({
          site: record.site,
          month: record.month,
          activityValue: record.activityValue,
          factorId: record.factorSnapshot.factorId
        });
        setFactors(factorsData.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setFetchLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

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
      // Only send the fields that can be updated
      // unit and scope are auto-set from factor on the backend
      const updateData = {
        site: formData.site,
        month: formData.month,
        activityValue: Number(formData.activityValue),
        factorId: formData.factorId
      };
      
      await api.put(`/records/${id}`, updateData, token);
      navigate('/records');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div style={{ textAlign: 'center', padding: '20px' }}>Loading record...</div>;
  if (error && fetchLoading) return <div style={{ color: 'red', padding: '20px' }}>{error}</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '20px' }}>Edit Emission Record</h1>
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
            onChange={(e) => setFormData({ ...formData, factorId: e.target.value })}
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
          {selectedFactor && (
            <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
              Unit: {selectedFactor.unit} | Scope: {selectedFactor.scope}
            </div>
          )}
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
            {loading ? 'Updating...' : 'Update Record'}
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
