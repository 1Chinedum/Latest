import { Heart, Comment, Share, Download } from './Icons.jsx'

export default function ActionBar({ likes, comments, onLike, onOpenComments }) {
  return (
    <div className="actions">
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <button className="act" onClick={onLike}><Heart /></button>
        <div className="count">{likes}</div>
      </div>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <button className="act" onClick={onOpenComments}><Comment /></button>
        <div className="count">{comments}</div>
      </div>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <button className="act"><Share /></button>
        <div className="count">Share</div>
      </div>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <button className="act"><Download /></button>
        <div className="count">Save</div>
      </div>
    </div>
  )
}
