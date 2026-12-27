import { useState, useEffect } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token, user } = useAuth();

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const data = await api.get('/dashboard/summary', token);
        setSummary(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [token]);

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>;
  if (error) return <div style={{ color: 'red', padding: '20px' }}>{error}</div>;

  const monthlyData = Object.entries(summary.byMonth)
    .map(([month, emissions]) => ({ month, emissions: emissions.toFixed(2) }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const scopeData = Object.entries(summary.byScope)
    .map(([scope, emissions]) => ({ scope: `Scope ${scope}`, emissions: emissions.toFixed(2) }));

  const siteData = Object.entries(summary.bySite)
    .map(([site, emissions]) => ({ site, emissions: emissions.toFixed(2) }));

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>
        {user?.role === 'maker' ? 'My Dashboard' : 'My Approvals Dashboard'}
      </h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ background: '#e3f2fd', padding: '20px', borderRadius: '8px' }}>
          <div style={{ fontSize: '14px', color: '#666' }}>Total Emissions</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1976d2' }}>
            {summary.totalEmissions.toFixed(2)} tCO2e
          </div>
        </div>
        <div style={{ background: '#e8f5e9', padding: '20px', borderRadius: '8px' }}>
          <div style={{ fontSize: '14px', color: '#666' }}>Approved Records</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#388e3c' }}>
            {summary.totalRecords}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ marginBottom: '15px' }}>Monthly Emissions</h2>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="emissions" fill="#1976d2" name="Emissions (tCO2e)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div>
          <h2 style={{ marginBottom: '15px' }}>Emissions by Scope</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f5f5f5' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Scope</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Emissions (tCO2e)</th>
              </tr>
            </thead>
            <tbody>
              {scopeData.map(row => (
                <tr key={row.scope} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px' }}>{row.scope}</td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>{row.emissions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 style={{ marginBottom: '15px' }}>Emissions by Site</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f5f5f5' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Site</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Emissions (tCO2e)</th>
              </tr>
            </thead>
            <tbody>
              {siteData.map(row => (
                <tr key={row.site} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px' }}>{row.site}</td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>{row.emissions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
