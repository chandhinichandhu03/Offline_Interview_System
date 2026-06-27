import { useState, useEffect, useRef } from 'react';
import api from '../services/api';

const formatBytes = (b) => {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(2)} MB`;
};

const KnowledgeBasePage = () => {
  const [documents, setDocuments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const fetchDocs = async () => {
    try { const r = await api.get('/documents/'); setDocuments(r.data); } catch {}
  };

  useEffect(() => {
    fetchDocs();
    const t = setInterval(fetchDocs, 4000);
    return () => clearInterval(t);
  }, []);

  const doUpload = async (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'txt', 'docx', 'doc'].includes(ext)) {
      setError('Only PDF, TXT, or DOCX files are supported.'); return;
    }
    setIsUploading(true); setError('');
    const form = new FormData();
    form.append('file', file);
    try {
      await api.post('/documents/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      fetchDocs();
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) doUpload(file);
    e.target.value = null;
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) doUpload(file);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document permanently?')) return;
    try { await api.delete(`/documents/${id}`); fetchDocs(); } catch {}
  };

  const getBadge = (status) => {
    if (status === 'ready')      return <span className="badge badge-ready">✓ Ready</span>;
    if (status === 'processing') return <span className="badge badge-processing pulse">⟳ Processing</span>;
    return <span className="badge badge-error">✕ Error</span>;
  };

  const totalSize = documents.reduce((s, d) => s + (d.file_size || 0), 0);
  const totalChunks = documents.reduce((s, d) => s + (d.chunk_count || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="page-title">📚 Knowledge Base</div>
            <div className="page-subtitle">Upload your notes for AI-powered retrieval — stored permanently on disk</div>
          </div>
          <label className="upload-btn" style={{ cursor: 'pointer' }}>
            {isUploading ? '⟳ Uploading...' : '↑ Upload Document'}
            <input ref={fileInputRef} type="file" accept=".pdf,.txt,.docx" onChange={handleInputChange} disabled={isUploading} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <div className="page-body">
        {/* Lifetime storage banner */}
        <div className="card anim-fade-in-up" style={{ marginBottom: '1.5rem', borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.05)' }}>
          <div className="card-body" style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ fontSize: '2rem' }}>🗄️</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, color: '#34d399', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Lifetime Persistent Storage</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                All files are saved permanently to <code style={{ background: 'rgba(255,255,255,0.07)', padding: '1px 6px', borderRadius: 4, fontSize: '0.78rem' }}>backend/uploads/</code> on your local disk. They persist across restarts and browser sessions forever — delete only when you no longer need them.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {[
                { label: 'Files', value: documents.length, icon: '📄', color: '#818cf8' },
                { label: 'Total Size', value: formatBytes(totalSize), icon: '💾', color: '#34d399' },
                { label: 'Chunks Indexed', value: totalChunks, icon: '🧩', color: '#f59e0b' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center', padding: '0.5rem 0.75rem', background: `${s.color}12`, border: `1px solid ${s.color}30`, borderRadius: 12, minWidth: 80 }}>
                  <div style={{ fontSize: '1rem' }}>{s.icon}</div>
                  <div style={{ fontWeight: 800, color: s.color, fontSize: '0.9rem' }}>{s.value}</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-dim)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

        {/* Drag & Drop Upload Zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${dragOver ? '#6366f1' : 'rgba(99,102,241,0.25)'}`,
            borderRadius: 18,
            padding: '2rem',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragOver ? 'rgba(99,102,241,0.07)' : 'rgba(99,102,241,0.02)',
            transition: 'all 0.25s',
            marginBottom: '1.5rem',
            transform: dragOver ? 'scale(1.01)' : 'scale(1)',
          }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{dragOver ? '📥' : '☁️'}</div>
          <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: '0.4rem' }}>
            {dragOver ? 'Drop to upload' : 'Drag & drop your file here'}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>or click to browse · PDF, TXT, DOCX supported</div>
          {isUploading && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <span className="spinner" style={{ display: 'inline-block' }}>⟳</span> Uploading and processing...
            </div>
          )}
        </div>

        {/* Documents List */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Your Documents</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{documents.length} file{documents.length !== 1 ? 's' : ''} · {formatBytes(totalSize)} total</span>
          </div>

          {documents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📂</div>
              <div className="empty-title">No documents yet</div>
              <div style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-dim)' }}>
                Upload PDF, TXT, or DOCX files to build your AI knowledge base
              </div>
            </div>
          ) : (
            <div>
              {documents.map((doc, i) => (
                <div key={doc.id} className="doc-list-item" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                    <div className="doc-icon">
                      {doc.file_type === 'pdf' ? '📄' : doc.file_type === 'docx' || doc.file_type === 'doc' ? '📝' : '📋'}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="doc-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.original_filename}</div>
                      <div className="doc-meta">
                        {doc.file_type?.toUpperCase()} · {formatBytes(doc.file_size)}
                        {doc.chunk_count > 0 && ` · ${doc.chunk_count} chunks indexed`}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
                    {getBadge(doc.status)}
                    <button className="delete-btn" onClick={() => handleDelete(doc.id)} title="Delete permanently">✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Supported format cards */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header"><span className="card-title">📎 Supported Formats</span></div>
          <div className="card-body" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {[
              { icon: '📄', label: 'PDF Files', desc: 'Lecture notes, textbooks, research papers', ext: '.pdf', color: '#ef4444' },
              { icon: '📝', label: 'DOCX Files', desc: 'Word documents, study guides', ext: '.docx', color: '#3b82f6' },
              { icon: '📋', label: 'TXT Files', desc: 'Plain text notes, code snippets', ext: '.txt', color: '#10b981' },
            ].map(f => (
              <div key={f.label} style={{ flex: '1', minWidth: '180px', padding: '1.25rem', background: 'var(--surface-2)', borderRadius: 14, border: '1px solid var(--border)', textAlign: 'center', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{f.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.25rem' }}>{f.label}</div>
                <div style={{ fontSize: '0.7rem', color: f.color, fontWeight: 700, marginBottom: '0.25rem' }}>{f.ext}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header"><span className="card-title">🔍 How RAG Works</span></div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem' }}>
              {[
                { step: '1', icon: '📤', title: 'Upload', desc: 'File saved to disk permanently', color: '#6366f1' },
                { step: '2', icon: '✂️', title: 'Chunk', desc: 'Text split into semantic chunks', color: '#a855f7' },
                { step: '3', icon: '🧮', title: 'Embed', desc: 'Chunks encoded into FAISS vectors', color: '#06b6d4' },
                { step: '4', icon: '🔎', title: 'Retrieve', desc: 'Ask AI — it searches your docs', color: '#10b981' },
              ].map(s => (
                <div key={s.step} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.75rem', background: `${s.color}08`, borderRadius: 12, border: `1px solid ${s.color}18` }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: `${s.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>{s.icon}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text)' }}>{s.step}. {s.title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: 2 }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBasePage;
