import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function RecordHistory() {
  const { id } = useParams();
  const [history, setHistory] = useState([]);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [historyData, verifyData] = await Promise.all([
          api.get(`/records/${id}/history`, token),
          api.get(`/records/${id}/verify-history`, token)
        ]);
        setHistory(historyData.data);
        setVerification(verifyData.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>;
  if (error) return <div style={{ color: 'red', padding: '20px' }}>{error}</div>;

  return (
    <div>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '20px', padding: '5px 10px', cursor: 'pointer' }}>
        ← Back
      </button>
      
      <h1 style={{ marginBottom: '20px' }}>Record History</h1>
      
      <div style={{ marginBottom: '30px', padding: '15px', borderRadius: '4px', background: verification?.valid ? '#e8f5e9' : '#ffebee' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>{verification?.valid ? '✓' : '✗'}</span>
          <div>
            <strong>Integrity Status:</strong> {verification?.valid ? 'Verified' : 'Tampered'}
          </div>
        </div>
        <div style={{ marginTop: '5px', fontSize: '14px', color: '#666' }}>
          {verification?.message}
        </div>
        {verification?.tamperedLog && (
          <div style={{ marginTop: '10px', padding: '10px', background: '#fff', borderRadius: '4px', fontSize: '12px' }}>
            <strong>Tampered Entry:</strong>
            <pre>{JSON.stringify(verification.tamperedLog, null, 2)}</pre>
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          No audit history found for this record.
        </div>
      ) : (
        <div style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '20px' }}>
          <h2 style={{ marginBottom: '20px' }}>Audit Trail</h2>
          <div style={{ position: 'relative', paddingLeft: '30px' }}>
            <div style={{ 
              position: 'absolute', 
              left: '7px', 
              top: '0', 
              bottom: '0', 
              width: '2px', 
              background: '#ddd' 
            }}></div>
            
            {history.map((log, index) => {
              const isRejection = log.action === 'REJECT';
              const isApproval = log.action === 'APPROVE';
              
              return (
                <div key={log._id} style={{ position: 'relative', marginBottom: '25px' }}>
                  <div style={{ 
                    position: 'absolute', 
                    left: '-23px', 
                    top: '5px', 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    background: isRejection ? '#dc3545' : isApproval ? '#28a745' : '#007bff' 
                  }}></div>
                  
                  <div style={{ 
                    background: isRejection ? '#ffebee' : isApproval ? '#e8f5e9' : '#f5f5f5', 
                    padding: '15px', 
                    borderRadius: '4px',
                    border: isRejection ? '1px solid #dc3545' : isApproval ? '1px solid #28a745' : 'none'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <strong style={{ color: isRejection ? '#dc3545' : isApproval ? '#28a745' : '#007bff' }}>
                        {log.action}
                      </strong>
                      <span style={{ fontSize: '12px', color: '#666' }}>
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#666' }}>User: </span>
                      <span>{log.userId?.name} ({log.userId?.email})</span>
                    </div>
                  
                    {log.details && Object.keys(log.details).length > 0 && (
                      <div>
                        <span style={{ fontSize: '14px', color: '#666' }}>Details: </span>
                        <pre style={{ 
                          background: '#fff', 
                          padding: '10px', 
                          margin: '5px 0 0 0', 
                          fontSize: '12px', 
                          overflow: 'auto' 
                        }}>
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  
                    <div style={{ marginTop: '10px', fontSize: '11px', color: '#999' }}>
                      Hash: {log.hash}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
