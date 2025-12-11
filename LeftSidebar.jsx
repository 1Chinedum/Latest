import { sampleAccounts } from '../data.js'

export default function LeftSidebar() {
  return (
    <aside className="left">
      <nav className="nav">
        <a href="#" className="active">For You</a>
        <a href="#">Following</a>
        <a href="#">Profile</a>
        <a href="#">Search</a>
      </nav>
      <div className="suggested">
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Suggested accounts</div>
        <div>
          {sampleAccounts.map(a => (
            <div key={a.id} className="account">
              <div className="info">
                <img className="avatar" src={a.avatar} alt="avatar" />
                <div>
                  <div style={{ fontWeight: 600 }}>{a.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{a.handle}</div>
                </div>
              </div>
              <button className="follow">Follow</button>
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 16, color: 'var(--muted)', fontSize: 12 }}>
        <div>About · Help · Terms</div>
      </div>
    </aside>
  )
}
