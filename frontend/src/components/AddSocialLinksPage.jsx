import React, { useState } from 'react';

function AddSocialLinksPage() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('idle'); 
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!url.trim()) {
      setStatus('error');
      setErrorMessage('Please enter a valid website URL.');
      return;
    }

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setStatus('error');
      setErrorMessage('URL must start with http:// or https://');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    setTimeout(() => {
      setStatus('success');
    }, 1500);
  };

  if (status === 'success') {
    return (
      <div className="social-page-wrapper">
        <div className="success-content">
          <div className="success-icon">🛡️</div>
          <h2>Website Protected!</h2>
          <p>SafeComment is now configured for <strong>{url}</strong>.</p>
          
          <div className="integration-key-box">
            <p>Integration Key:</p>
            <code>sc_pk_test_{Math.random().toString(36).substring(2, 15)}</code>
          </div>

          <button onClick={() => { setStatus('idle'); setUrl(''); }} className="btn-creative">
            Connect Another Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="social-page-wrapper">
      <div className="header-section">
        <h2>Connect Your Website</h2>
      </div>
      
      <p>Enter your website URL below to link it to SafeComment. Once connected, our system will begin monitoring and protecting your comment sections and reviews from spam and toxicity.</p>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="website-url">Website URL</label>
          <input
            type="url"
            id="website-url"
            className="creative-input"
            placeholder="https://www.yourwebsite.com"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (status === 'error') setStatus('idle');
            }}
            required
          />
          {status === 'error' && <p style={{ color: 'red', marginTop: '10px' }}>{errorMessage}</p>}
        </div>

        <button type="submit" disabled={status === 'submitting'} className="btn-creative" style={{ marginTop: '20px' }}>
          {status === 'submitting' ? 'Verifying...' : 'Protect This Website'}
        </button>
      </form>
    </div>
  );
}

export default AddSocialLinksPage;