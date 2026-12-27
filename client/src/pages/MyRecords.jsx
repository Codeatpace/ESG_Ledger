import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecords } from '../hooks/useRecords.js';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

const statusColors = {
  DRAFT: '#6c757d',
  SUBMITTED: '#ffc107',
  APPROVED: '#28a745',
  REJECTED: '#dc3545'
};

export default function MyRecords() {
  const [page, setPage] = useState(1);
  const { records, loading, error, refetch } = useRecords({ page, limit: 20 });
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (recordId) => {
    try {
      await api.patch(`/records/${recordId}/submit`, {}, token);
      refetch();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (recordId) => {
    navigate(`/records/${recordId}/edit`);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>;
  if (error) return <div style={{ color: 'red', padding: '20px' }}>{error}</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>{user?.role === 'maker' ? 'My Records' : 'All Records' }</h1>
      


      {records.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          No records found. {user?.role === 'maker' && 'Create your first record!'}
        </div>
      ) : (
        <>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f5f5f5' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Site</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Month</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Activity</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Emissions (tCO2e)</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map(record => (
                <tr key={record._id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '12px' }}>{record.site}</td>
                  <td style={{ padding: '12px' }}>{record.month}</td>
                  <td style={{ padding: '12px' }}>{record.activityValue} {record.unit}</td>
                  <td style={{ padding: '12px' }}>{record.emissionsTco2e.toFixed(2)}</td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ 
                        background: statusColors[record.status], 
                        color: 'white', 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        fontSize: '12px' 
                      }}>
                        {record.status}
                      </span>
                      {record.wasRejected && (
                        <span style={{ 
                          background: '#fff3cd', 
                          color: '#856404', 
                          padding: '2px 6px', 
                          borderRadius: '4px', 
                          fontSize: '10px',
                          border: '1px solid #ffc107'
                        }}>
                          Previously Rejected
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => navigate(`/records/${record._id}/history`)}
                      style={{ padding: '4px 8px', cursor: 'pointer', marginRight: '5px' }}
                    >
                      History
                    </button>
                    {(record.status === 'DRAFT' || record.status === 'REJECTED') && user?.role === 'maker' && (
                      <button
                        onClick={() => handleSubmit(record._id)}
                        style={{ padding: '4px 8px', cursor: 'pointer', background: '#28a745', color: 'white', border: 'none', marginRight: '5px' }}
                      >
                        Submit
                      </button>
                    )}
                    {(record.status === 'DRAFT' || record.status === 'REJECTED') && user?.role === 'maker' && (
                      <button
                        onClick={() => handleEdit(record._id)}
                        style={{ padding: '4px 8px', cursor: 'pointer', background: '#007bff', color: 'white', border: 'none', marginRight: '5px' }}
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
