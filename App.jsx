import { useState } from 'react'
import Header from './components/Header.jsx'
import LeftSidebar from './components/LeftSidebar.jsx'
import RightSidebar from './components/RightSidebar.jsx'
import VideoFeed from './components/VideoFeed.jsx'
import CommentsDrawer from './components/CommentsDrawer.jsx'
import UploadModal from './components/UploadModal.jsx'
import { sampleVideos } from './data.js'

export default function App() {
  const [videos, setVideos] = useState(sampleVideos)
  const [current, setCurrent] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerVideo, setDrawerVideo] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)

  const openComments = v => { setDrawerVideo(v); setDrawerOpen(true) }
  const like = id => { setVideos(prev => prev.map(v => v.id === id ? { ...v, likes: v.likes + 1 } : v)) }
  const addUpload = v => { const id = 'u' + Math.random().toString(36).slice(2); setVideos(prev => [{ id, likes: 0, comments: 0, ...v }, ...prev]); setUploadOpen(false); setCurrent(0) }
  const onSelectResult = r => {
    const idx = videos.findIndex(v => v.id === r.id)
    if (idx >= 0) setCurrent(idx)
  }

  return (
    <div className="app">
      <Header onOpenUpload={() => setUploadOpen(true)} onSelectResult={onSelectResult} />
      <LeftSidebar />
      <main className="center">
        <VideoFeed items={videos} index={current} setIndex={setCurrent} onOpenComments={openComments} onLike={like} />
      </main>
      <RightSidebar video={videos[current]} onFollow={() => {}} />
      <CommentsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} video={drawerVideo} />
      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onUpload={addUpload} />
    </div>
  )
}
