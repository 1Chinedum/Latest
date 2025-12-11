import { useRef, useEffect } from 'react'
import ActionBar from './ActionBar.jsx'

export default function VideoFeed({ items, index, setIndex, onOpenComments, onLike }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const child = el.children[index]
    if (child) child.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [index])

  return (
    <div className="feed" ref={ref}>
      {items.map((v, i) => (
        <div key={v.id} className="card">
          <div className="prevnext">
            <button onClick={() => setIndex(i > 0 ? i - 1 : 0)}>Prev</button>
            <button onClick={() => setIndex(i < items.length - 1 ? i + 1 : i)}>Next</button>
          </div>
          <div className="video-box">
            <video src={v.src} autoPlay muted loop playsInline />
            <div className="overlay-bottom">
              <div className="handle">{v.handle}</div>
              <div>{v.caption}</div>
              <div className="muted">{v.sound}</div>
            </div>
            <ActionBar likes={v.likes} comments={v.comments} onLike={() => onLike(v.id)} onOpenComments={() => onOpenComments(v)} />
          </div>
        </div>
      ))}
    </div>
  )
}
