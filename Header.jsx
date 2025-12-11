import { useState, useMemo } from 'react'
import { SearchIcon, Plus } from './Icons.jsx'
import { sampleVideos, sampleAccounts } from '../data.js'

export default function Header({ onOpenUpload, onSelectResult }) {
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return []
    const vids = sampleVideos.filter(v => [v.caption, v.handle, v.sound].some(x => x.toLowerCase().includes(term))).map(v => ({ type: 'video', label: v.caption, sub: v.handle, id: v.id }))
    const accs = sampleAccounts.filter(a => [a.name, a.handle].some(x => x.toLowerCase().includes(term))).map(a => ({ type: 'account', label: a.name, sub: a.handle, id: a.id }))
    return [...vids.slice(0, 5), ...accs.slice(0, 5)]
  }, [q])

  return (
    <div className="header">
      <div className="brand">Verti<span className="brand-badge">Stream</span></div>
      <div className="search">
        <SearchIcon />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search users, hashtags, sounds" />
      </div>
      <button className="upload-btn" onClick={onOpenUpload}><Plus /> Upload</button>
      <button className="upload-btn primary" onClick={onOpenUpload}>Create</button>
      {results.length > 0 && (
        <div className="results">
          {results.map(r => (
            <div key={r.type + r.id} className="result-item" onClick={() => onSelectResult(r)}>
              <div style={{ fontWeight: 600 }}>{r.label}</div>
              <div style={{ color: 'var(--muted)', fontSize: 12 }}>{r.type} · {r.sub}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
