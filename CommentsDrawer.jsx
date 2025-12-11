import { useState, useEffect } from 'react'

export default function CommentsDrawer({ open, onClose, video }) {
  const [items, setItems] = useState([
    { id: 'c1', author: '@viewer1', text: 'This is fire', ts: '2m' },
    { id: 'c2', author: '@viewer2', text: 'Love the vibe', ts: '5m' }
  ])
  const [text, setText] = useState('')

  useEffect(() => {
    const i = setInterval(() => {
      setItems(prev => prev.length > 25 ? prev : [{ id: Math.random().toString(36), author: '@auto', text: 'New comment', ts: 'now' }, ...prev])
    }, 4000)
    return () => clearInterval(i)
  }, [])

  return (
    <div className={open ? 'drawer open' : 'drawer'}>
      <div className="comments">
        {items.map(c => (
          <div key={c.id} className="comment">
            <div style={{ fontWeight: 600 }}>{c.author}</div>
            <div>{c.text}</div>
            <div className="meta">{c.ts}</div>
          </div>
        ))}
      </div>
      <div className="comment-input">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a comment" />
        <button onClick={() => { if (!text.trim()) return; setItems(prev => [{ id: Math.random().toString(36), author: '@you', text, ts: 'now' }, ...prev]); setText('') }}>Send</button>
        <button onClick={onClose} style={{ background: '#191926', color: 'var(--text)' }}>Close</button>
      </div>
    </div>
  )
}
