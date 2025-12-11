import { useCallback, useState } from 'react'

export default function UploadModal({ open, onClose, onUpload }) {
  const [fileName, setFileName] = useState('')
  const onDrop = useCallback(e => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file)
      setFileName(file.name)
      onUpload({ src: url, caption: file.name, sound: 'Original', handle: '@you', avatar: 'https://i.pravatar.cc/80?img=64' })
    }
  }, [onUpload])

  if (!open) return null
  return (
    <div className="modal" onDragOver={e => e.preventDefault()} onDrop={onDrop}>
      <div className="modal-card">
        <div style={{ fontWeight: 700, fontSize: 18 }}>Upload video</div>
        <div className="drop">Drag & drop a video file here</div>
        <div style={{ color: 'var(--muted)' }}>{fileName}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'end' }}>
          <button className="upload-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
