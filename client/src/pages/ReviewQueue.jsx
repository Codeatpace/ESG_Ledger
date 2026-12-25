import { useState, useEffect } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ReviewQueue() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewing, setReviewing] = useState(null);
  const [comment, setComment] = useState('');
  const { token } = useAuth();

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const data = await api.get('/records?status=SUBMITTED', token);
      setRecords(data.data.records);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [token]);

  const handleReview = async (recordId, action) => {
    if (action === 'reject' && !comment.trim()) {
      alert('Comment is required for rejection');
      return;
    }

    try {
      await api.patch(`/records/${recordId}/review`, { action, comment: comment }, token);
      setReviewing(null);
      setComment('');
      fetchRecords();
    } catch (err) {
      if (err.message.includes('409')) {
        alert('This record has already been reviewed by another checker. Refreshing...');
        fetchRecords();
      } else {
        alert(err.message);
      }
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>;
  if (error) return <div style={{ color: 'red', padding: '20px' }}>{error}</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Review Queue</h1>
      
      {records.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          No records pending review.
        </div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f5f5f5' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Site</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Month</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Activity</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Emissions (tCO2e)</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Submitted By</th>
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
                <td style={{ padding: '12px' }}>{record.createdBy?.name}</td>
                <td style={{ padding: '12px' }}>
                  {reviewing === record._id ? (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Comment (required for rejection)"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        style={{ padding: '5px', width: '200px' }}
                      />
                      <button
                        onClick={() => handleReview(record._id, 'approve')}
                        style={{ padding: '5px 10px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReview(record._id, 'reject')}
                        style={{ padding: '5px 10px', background: '#dc3545', color: 'white', border: 'none', cursor: 'pointer' }}
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => { setReviewing(null); setComment(''); }}
                        style={{ padding: '5px 10px', cursor: 'pointer' }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setReviewing(record._id)}
                      style={{ padding: '5px 10px', cursor: 'pointer' }}
                    >
                      Review
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
