import React, { useState, useRef, useCallback } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { useDropzone } from 'react-dropzone';
import { useApp } from '../AppContext';

const STATUS_COLORS = { 'Draft': 'badge-warning', 'In Review': 'badge-accent', 'Signed': 'badge-success' };
const STATUSES = ['Draft', 'In Review', 'Signed'];

/* ── Mock PDF preview content ── */
function PdfPreviewMock({ doc }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header bar */}
      <div style={{
        background: '#1e40af', color: '#fff', padding: '10px 16px',
        borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{ fontSize: '1.1rem' }}>📕</span>
        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{doc.name}</span>
        <span className="badge" style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.7rem' }}>
          {doc.size}
        </span>
      </div>
      {/* Mock document body */}
      <div className="pdf-preview-body">
        <div className="pdf-line heading" />
        <div className="pdf-line" />
        <div className="pdf-line short" />
        <div className="pdf-line" />
        <div className="pdf-line" style={{ width: '80%' }} />
        <div style={{ height: 1, background: '#9ca3af', margin: '8px 0' }} />
        <div className="pdf-line" style={{ width: '70%' }} />
        <div className="pdf-line short" />
        <div className="pdf-line" />
        <div className="pdf-line" style={{ width: '90%' }} />
        <div className="pdf-line" style={{ width: '65%' }} />
        <div style={{ height: 20 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <div className="pdf-line sig-line" />
            <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: 4 }}>Investor Signature</div>
          </div>
          <div>
            <div className="pdf-line sig-line" />
            <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: 4 }}>Entrepreneur Signature</div>
          </div>
        </div>
      </div>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 4 }}>
        📄 Preview mode — upload a real PDF to view actual content.
      </p>
    </div>
  );
}

export default function DocumentsPage() {
  const { docs, addDoc, updateDocStatus } = useApp();
  const sigRef = useRef(null);
  const [sigDoc, setSigDoc]     = useState(null);
  const [signed, setSigned]     = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [filter, setFilter]     = useState('All');

  const onDrop = useCallback((files) => {
    files.forEach(f => {
      addDoc({
        name: f.name,
        status: 'Draft',
        size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
        date: new Date().toISOString().slice(0, 10),
        type: f.name.endsWith('.pdf') ? 'pdf' : 'doc',
      });
    });
  }, [addDoc]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': [],
      'application/msword': [],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [],
    },
  });

  const clearSig = () => { sigRef.current?.clear(); setSigned(false); };
  const saveSig  = () => {
    if (sigRef.current?.isEmpty()) return;
    setSigned(true);
    if (sigDoc) {
      updateDocStatus(sigDoc.id, 'Signed');
      setSigDoc(null);
    }
  };

  const filtered = filter === 'All' ? docs : docs.filter(d => d.status === filter);
  const docIcon  = (type) => type === 'pdf' ? '📕' : '📘';

  return (
    <div className="page-enter">
      <h1 className="page-title">📄 Document Chamber</h1>
      <p className="page-subtitle">Upload, review, sign, and track all your deals and contracts.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Upload Zone */}
        <div className="card" id="doc-upload">
          <h3 style={{ marginBottom: 14 }}>📤 Upload Documents</h3>
          <div {...getRootProps()} className={`doc-zone ${isDragActive ? 'dragover' : ''}`}>
            <input {...getInputProps()} />
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>📂</div>
            {isDragActive
              ? <p style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Drop files here…</p>
              : <p>Drag &amp; drop PDFs or Word docs here, or <strong style={{ color: 'var(--primary-light)' }}>click to browse</strong></p>
            }
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>Supported: .pdf, .doc, .docx</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['All', ...STATUSES].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(f)}>
              {f} {f === 'All' ? `(${docs.length})` : `(${docs.filter(d => d.status === f).length})`}
            </button>
          ))}
        </div>

        {/* Document Grid */}
        <div id="doc-grid">
          <div className="doc-grid">
            {filtered.map(doc => (
              <div key={doc.id} className="doc-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                  <span className="doc-icon">{docIcon(doc.type)}</span>
                  <span className={`badge ${STATUS_COLORS[doc.status]}`}>{doc.status}</span>
                </div>
                <div className="doc-name">{doc.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{doc.size} · {doc.date}</div>

                {/* Status controls */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                  {STATUSES.map(s => (
                    <button key={s}
                      className={`btn btn-sm ${doc.status === s ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ fontSize: '0.7rem', padding: '4px 8px' }}
                      onClick={() => updateDocStatus(doc.id, s)}>
                      {s}
                    </button>
                  ))}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }}
                    onClick={() => setPreviewDoc(doc)}>
                    👁️ Preview
                  </button>
                  {doc.status !== 'Signed' && (
                    <button className="btn btn-warning btn-sm" style={{ flex: 1 }}
                      onClick={() => { setSigDoc(doc); setSigned(false); }}>
                      ✍️ Sign
                    </button>
                  )}
                </div>

                {doc.status === 'Signed' && (
                  <div className="badge badge-success" style={{ width: '100%', justifyContent: 'center', padding: '8px' }}>
                    ✅ Signed
                  </div>
                )}
              </div>
            ))}

            {filtered.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>📭</div>
                <p>No {filter !== 'All' ? filter : ''} documents yet</p>
              </div>
            )}
          </div>
        </div>

        {/* ── PDF Preview Modal ── */}
        {previewDoc && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'blur(8px)', animation: 'fadeIn 0.2s ease both',
          }}>
            <div className="card" style={{ width: '100%', maxWidth: 580, maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
              <div className="flex-between" style={{ marginBottom: 16 }}>
                <h3>👁️ Document Preview</h3>
                <button className="btn btn-ghost btn-sm" onClick={() => setPreviewDoc(null)}>✕ Close</button>
              </div>
              <PdfPreviewMock doc={previewDoc} />
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                {previewDoc.status !== 'Signed' && (
                  <button className="btn btn-warning" style={{ flex: 1 }}
                    onClick={() => { setSigDoc(previewDoc); setPreviewDoc(null); setSigned(false); }}>
                    ✍️ Sign Document
                  </button>
                )}
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setPreviewDoc(null)}>
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── E-Signature Modal ── */}
        {sigDoc && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'blur(6px)',
          }}>
            <div className="card" style={{ width: '100%', maxWidth: 520, position: 'relative' }}>
              <h3 style={{ marginBottom: 6 }}>✍️ E-Signature</h3>
              <p style={{ fontSize: '0.875rem', marginBottom: 16 }}>
                Signing: <strong style={{ color: 'var(--text-primary)' }}>{sigDoc.name}</strong>
              </p>

              <div id="signature-pad">
                <div className="sig-canvas-wrap">
                  <SignatureCanvas
                    ref={sigRef}
                    penColor="#1e1b4b"
                    canvasProps={{ width: 480, height: 200, style: { display: 'block', maxWidth: '100%' } }}
                  />
                </div>
              </div>

              {signed && (
                <div className="badge badge-success" style={{ marginTop: 10, display: 'flex', padding: '10px 14px', borderRadius: 10 }}>
                  ✅ Signature saved! Document marked as Signed.
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button className="btn btn-primary" onClick={saveSig} style={{ flex: 1 }}>💾 Save Signature</button>
                <button className="btn btn-secondary" onClick={clearSig}>🗑️ Clear</button>
                <button className="btn btn-ghost" onClick={() => setSigDoc(null)}>✕ Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
