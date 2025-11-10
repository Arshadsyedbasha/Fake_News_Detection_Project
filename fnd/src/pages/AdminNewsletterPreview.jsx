import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const AdminNewsletterPreview = () => {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user || user.role !== 'admin') {
      navigate('/signin');
      return;
    }
    fetchPreview();
  }, []);

  const fetchPreview = async () => {
    setLoading(true);
    const token = authService.getToken();
    try {
      const res = await fetch('/api/subscription/preview', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setHtml(data.html);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sendNow = async () => {
    setSending(true);
    const token = authService.getToken();
    try {
      const res = await fetch('/api/subscription/send-test', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) alert('Newsletter send triggered');
      else alert('Send failed');
    } catch (e) {
      console.error(e);
      alert('Send failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Newsletter Preview</h2>
      {loading ? <p>Loading preview...</p> : (
        <div>
          <div dangerouslySetInnerHTML={{ __html: html }} style={{ border: '1px solid #ddd', padding: 16, borderRadius: 6 }} />
          <div style={{ marginTop: 12 }}>
            <button onClick={fetchPreview} disabled={loading}>Refresh</button>
            <button onClick={sendNow} disabled={sending} style={{ marginLeft: 8 }}>{sending ? 'Sending...' : 'Send Now'}</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNewsletterPreview;
