import { sampleVideos, sampleAccounts } from './data.js'

const state = {
  videos: [...sampleVideos],
  current: 0,
  drawerOpen: false,
  route: 'for-you',
  routeParam: null,
  following: new Set(),
  followers: new Set(),
  user: null,
  myVideos: [],
  comments: [
    { id: 'c1', author: '@viewer1', text: 'This is fire', ts: '2m' },
    { id: 'c2', author: '@viewer2', text: 'Love the vibe', ts: '5m' }
  ],
  uploadOpen: false,
  searchQuery: '',
  infoOpen: false,
  infoContent: '',
  upload: { file: null, url: '', caption: '', sound: '', uploading: false, progress: 0 }
}

// persistence helpers
function saveLocal(key, value) { try { localStorage.setItem(key, JSON.stringify(value)) } catch (e) {} }
function loadLocal(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback } catch (e) { return fallback } }

// init persisted data
;(function initPersisted() {
  const user = loadLocal('vertistream_user', null)
  if (user) state.user = user
  const followingArr = loadLocal('vertistream_following', [])
  state.following = new Set(followingArr)
  const followersArr = loadLocal('vertistream_followers', [])
  state.followers = new Set(followersArr.length ? followersArr : ['@neonwave', '@bytebeats'])
  const myVideos = loadLocal('vertistream_my_videos', [])
  state.myVideos = myVideos
  // merge my videos into feed for visibility
  if (state.myVideos.length) state.videos = [...state.myVideos, ...state.videos.filter(v => !state.myVideos.some(m => m.id === v.id))]
})()

const root = document.getElementById('root')

function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag)
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') e.className = v
    else if (k === 'style') Object.assign(e.style, v)
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v)
    else e.setAttribute(k, v)
  })
  children.forEach(c => { if (typeof c === 'string') e.appendChild(document.createTextNode(c)); else if (c) e.appendChild(c) })
  return e
}

function header() {
  const wrap = el('div', { class: 'header' })
  const brand = el('div', { class: 'brand' }, ['Verti', el('span', { class: 'brand-badge' }, ['Stream'])])
  brand.onclick = () => { location.hash = '#/for-you' }
  const search = el('div', { class: 'search' })
  const searchIcon = el('span')
  searchIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="20" height="20"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>'
  const input = el('input', { placeholder: 'Search users, hashtags, sounds' })
  input.addEventListener('input', e => { state.searchQuery = e.target.value; renderSearchResults() })
  search.append(searchIcon, input)
  const up1 = el('button', { class: 'upload-btn' }, [svgPlus(), document.createTextNode(' Upload')])
  const up2 = el('button', { class: 'upload-btn primary' }, ['Create'])
  up1.onclick = () => { location.hash = '#/upload' }
  up2.onclick = () => { location.hash = '#/upload' }
  let userSection
  if (state.user) {
    userSection = el('a', { href: `#/profile/${state.user.handle}`, class: 'user-chip' })
    const img = el('img', { src: state.user.avatar || 'https://i.pravatar.cc/80?img=64', alt: 'u' })
    userSection.append(img, document.createTextNode(state.user.handle))
  } else {
    userSection = el('button', { class: 'upload-btn' }, ['Login'])
    userSection.onclick = () => { location.hash = '#/login' }
  }
  wrap.append(brand, search, up1, up2, userSection)
  return wrap
}

function svgPlus() {
  const s = el('span')
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="20" height="20"><path d="M12 5v14" /><path d="M5 12h14" /></svg>'
  return s
}

function leftSidebar() {
  const aside = el('aside', { class: 'left' })
  const nav = el('nav', { class: 'nav' })
  const forYou = el('a', { href: '#/for-you', class: state.route === 'for-you' ? 'active' : '' }, ['For You'])
  const following = el('a', { href: '#/following', class: state.route === 'following' ? 'active' : '' }, ['Following'])
  const profileHref = state.user ? `#/profile/${state.user.handle}` : '#/login'
  const profile = el('a', { href: profileHref, class: state.route === 'profile' ? 'active' : '' }, ['Profile'])
  const searchLink = el('a', { href: '#/search', class: state.route === 'search' ? 'active' : '' }, ['Search'])
  nav.append(forYou, following, profile, searchLink)
  const suggested = el('div', { class: 'suggested' })
  suggested.append(el('div', { style: { fontWeight: '700', marginBottom: '8px' } }, ['Suggested accounts']))
  sampleAccounts.forEach(a => {
    const row = el('div', { class: 'account' })
    const info = el('div', { class: 'info' })
    const avatar = el('img', { class: 'avatar', src: a.avatar, alt: 'avatar' })
    const names = el('div')
    const nameLink = el('a', { href: `#/profile/${a.handle}` })
    nameLink.append(el('div', { style: { fontWeight: '600' } }, [a.name]))
    names.append(nameLink, el('div', { class: 'muted', style: { fontSize: '12px' } }, [a.handle]))
    info.append(avatar, names)
    const follow = el('button', { class: 'follow' }, [state.following.has(a.handle) ? 'Following' : 'Follow'])
    follow.onclick = () => { if (state.following.has(a.handle)) state.following.delete(a.handle); else state.following.add(a.handle); saveLocal('vertistream_following', Array.from(state.following)); render() }
    avatar.onclick = () => { location.hash = `#/profile/${a.handle}` }
    row.append(info, follow)
    suggested.append(row)
  })
  const footer = el('div', { style: { marginTop: '16px', color: 'var(--muted)', fontSize: '12px' } })
  const about = el('a', { href: '#', style: { color: 'var(--muted)', marginRight: '8px' } }, ['About'])
  const help = el('a', { href: '#', style: { color: 'var(--muted)', marginRight: '8px' } }, ['Help'])
  const terms = el('a', { href: '#', style: { color: 'var(--muted)' } }, ['Terms'])
  about.onclick = (e) => { e.preventDefault(); state.infoOpen = true; state.infoContent = 'VertiStream is a TikTok-style demo app.'; renderInfo() }
  help.onclick = (e) => { e.preventDefault(); state.infoOpen = true; state.infoContent = 'Use the side nav to browse. Upload via the header.'; renderInfo() }
  terms.onclick = (e) => { e.preventDefault(); state.infoOpen = true; state.infoContent = 'Demo terms: no data is persisted.'; renderInfo() }
  footer.append(about, document.createTextNode('· '), help, document.createTextNode('· '), terms)
  aside.append(nav, suggested, footer)
  return aside
}

function actionBar(v) {
  const wrap = el('div', { class: 'actions' })
  const heart = el('div', { style: { display: 'grid', placeItems: 'center' } })
  const b1 = el('button', { class: 'act' })
  b1.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="24" height="24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>'
  b1.onclick = () => { v.likes += 1; render() }
  heart.append(b1, el('div', { class: 'count' }, [String(v.likes)]))

  const comm = el('div', { style: { display: 'grid', placeItems: 'center' } })
  const b2 = el('button', { class: 'act' })
  b2.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="24" height="24"><path d="M21 15a4 4 0 0 1-4 4H7l-4 4V5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" /></svg>'
  b2.onclick = () => { state.drawerOpen = true; renderDrawer() }
  comm.append(b2, el('div', { class: 'count' }, [String(v.comments)]))

  const share = el('div', { style: { display: 'grid', placeItems: 'center' } })
  const b3 = el('button', { class: 'act' })
  b3.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="24" height="24"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" /><path d="M12 17V3" /><path d="m7 8 5-5 5 5" /></svg>'
  b3.onclick = () => { copyShareLink(v) }
  share.append(b3, el('div', { class: 'count' }, ['Share']))

  const dl = el('div', { style: { display: 'grid', placeItems: 'center' } })
  const b4 = el('button', { class: 'act' })
  b4.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="24" height="24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5" /><path d="M12 15V3" /></svg>'
  b4.onclick = () => { const a = document.createElement('a'); a.href = v.src; a.download = (v.caption || 'video') + '.mp4'; a.click(); }
  dl.append(b4, el('div', { class: 'count' }, ['Save']))

  wrap.append(heart, comm, share, dl)
  return wrap
}

function getVisibleVideos() {
  if (state.route === 'following') {
    return state.videos.filter(v => state.following.has(v.handle))
  }
  if (state.route === 'profile') {
    const handle = state.routeParam || '@you'
    return state.videos.filter(v => v.handle === handle)
  }
  return state.videos
}

function videoFeed() {
  const feed = el('div', { class: 'feed' })
  const items = getVisibleVideos()
  items.forEach((v, i) => {
    const card = el('div', { class: 'card' })
    const prevnext = el('div', { class: 'prevnext' })
    const prev = el('button', {}, ['Prev'])
    const next = el('button', {}, ['Next'])
    prev.onclick = () => { state.current = i > 0 ? i - 1 : 0; scrollToIndex() }
    next.onclick = () => { state.current = i < items.length - 1 ? i + 1 : i; scrollToIndex() }
    prevnext.append(prev, next)
    const box = el('div', { class: 'video-box' })
    const vid = el('video', { src: v.src, autoplay: '', muted: '', loop: '', playsinline: '' })
    const overlay = el('div', { class: 'overlay-bottom' })
    overlay.append(el('div', { class: 'handle' }, [v.handle]), el('div', {}, [v.caption]), el('div', { class: 'muted' }, [v.sound]))
    box.append(vid, overlay, actionBar(v))
    card.append(prevnext, box)
    feed.append(card)
  })
  feed.addEventListener('scroll', () => {
    const i = Math.round(feed.scrollTop / feed.clientHeight)
    if (i !== state.current) { state.current = i; renderRight() }
  })
  return feed
}

function rightSidebar() {
  const aside = el('aside', { class: 'right' })
  updateRight(aside)
  return aside
}

function updateRight(aside) {
  aside.innerHTML = ''
  const items = getVisibleVideos()
  const v = items[state.current]
  if (!v) {
    if (state.route === 'profile') {
      const h = state.routeParam || (state.user?.handle || '@you')
      const header = el('div', { class: 'creator' })
      header.append(el('img', { class: 'avatar', src: 'https://i.pravatar.cc/80?img=64', alt: 'avatar' }))
      header.append(el('div', {}, [el('div', { style: { fontWeight: '700' } }, [h])]))
      aside.append(header)
      aside.append(profileLists(h))
    }
    return
  }
  const creator = el('div', { class: 'creator' })
  creator.append(el('img', { class: 'avatar', src: v.avatar, alt: 'avatar' }))
  const info = el('div')
  const handleLink = el('a', { href: `#/profile/${v.handle}` })
  handleLink.append(el('div', { style: { fontWeight: '700' } }, [v.handle]))
  info.append(handleLink, el('div', { class: 'muted', style: { fontSize: '12px' } }, [v.sound]))
  const follow = el('button', { class: 'follow-large' }, [state.following.has(v.handle) ? 'Following' : 'Follow'])
  follow.onclick = () => { if (state.following.has(v.handle)) state.following.delete(v.handle); else state.following.add(v.handle); saveLocal('vertistream_following', Array.from(state.following)); render() }
  creator.append(info, follow)
  aside.append(creator)
  if (state.route === 'profile') aside.append(profileLists(v.handle))
  else aside.append(el('div', { style: { marginTop: '12px', color: 'var(--muted)' } }, ['Related videos and accounts']))
}

let drawerEl
function drawer() {
  drawerEl = el('div', { class: 'drawer' })
  const comments = el('div', { class: 'comments' })
  state.comments.forEach(c => {
    const item = el('div', { class: 'comment' })
    item.append(el('div', { style: { fontWeight: '600' } }, [c.author]), el('div', {}, [c.text]), el('div', { class: 'meta' }, [c.ts]))
    comments.append(item)
  })
  const inputRow = el('div', { class: 'comment-input' })
  const inp = el('input', { placeholder: 'Add a comment' })
  const send = el('button', {}, ['Send'])
  send.onclick = () => { const t = inp.value.trim(); if (!t) return; state.comments.unshift({ id: Math.random().toString(36), author: '@you', text: t, ts: 'now' }); inp.value = ''; renderDrawer() }
  const close = el('button', { style: { background: '#191926', color: 'var(--text)' } }, ['Close'])
  close.onclick = () => { state.drawerOpen = false; renderDrawer() }
  inputRow.append(inp, send, close)
  drawerEl.append(comments, inputRow)
  return drawerEl
}

function renderDrawer() {
  if (!drawerEl) return
  drawerEl.className = state.drawerOpen ? 'drawer open' : 'drawer'
  const comments = drawerEl.querySelector('.comments')
  comments.innerHTML = ''
  state.comments.forEach(c => {
    const item = el('div', { class: 'comment' })
    item.append(el('div', { style: { fontWeight: '600' } }, [c.author]), el('div', {}, [c.text]), el('div', { class: 'meta' }, [c.ts]))
    comments.append(item)
  })
}

setInterval(() => {
  if (!state.drawerOpen) return
  if (state.comments.length > 25) return
  state.comments.unshift({ id: Math.random().toString(36), author: '@auto', text: 'New comment', ts: 'now' })
  renderDrawer()
}, 4000)

let uploadEl
function uploadModal() {
  uploadEl = el('div', { class: 'modal', style: { display: 'none' } })
  const card = el('div', { class: 'modal-card' })
  const title = el('div', { style: { fontWeight: '700', fontSize: '18px' } }, ['Upload video'])
  const drop = el('div', { class: 'drop' }, ['Drag & drop a video file here'])
  drop.addEventListener('dragover', e => e.preventDefault())
  drop.addEventListener('drop', e => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file)
      state.videos.unshift({ id: 'u' + Math.random().toString(36).slice(2), src: url, caption: file.name, sound: 'Original', handle: '@you', avatar: 'https://i.pravatar.cc/80?img=64', likes: 0, comments: 0 })
      state.current = 0
      render()
      state.uploadOpen = false
      renderUpload()
    }
  })
  const actions = el('div', { style: { display: 'flex', gap: '8px', justifyContent: 'end' } })
  const close = el('button', { class: 'upload-btn' }, ['Close'])
  close.onclick = () => { state.uploadOpen = false; renderUpload() }
  actions.append(close)
  card.append(title, drop, actions)
  uploadEl.append(card)
  return uploadEl
}

function renderUpload() {
  if (!uploadEl) return
  uploadEl.style.display = state.uploadOpen ? 'grid' : 'none'
}

let resultsEl
function renderSearchResults() {
  if (!resultsEl) return
  resultsEl.innerHTML = ''
  const term = state.searchQuery.trim().toLowerCase()
  if (!term) { resultsEl.style.display = 'none'; return }
  const vids = state.videos.filter(v => [v.caption, v.handle, v.sound].some(x => x.toLowerCase().includes(term))).slice(0, 5)
  const accs = sampleAccounts.filter(a => [a.name, a.handle].some(x => x.toLowerCase().includes(term))).slice(0, 5)
  ;[...vids.map(v => ({ type: 'video', label: v.caption, sub: v.handle, id: v.id })), ...accs.map(a => ({ type: 'account', label: a.name, sub: a.handle, handle: a.handle, id: a.id }))].forEach(r => {
    const item = el('div', { class: 'result-item' })
    item.append(el('div', { style: { fontWeight: '600' } }, [r.label]), el('div', { style: { color: 'var(--muted)', fontSize: '12px' } }, [`${r.type} · ${r.sub}`]))
    item.onclick = () => {
      if (r.type === 'video') {
        const idx = state.videos.findIndex(v => v.id === r.id)
        if (idx >= 0) { location.hash = `#/video/${r.id}`; resultsEl.style.display = 'none' }
      } else if (r.type === 'account') {
        location.hash = `#/profile/${r.handle}`
        resultsEl.style.display = 'none'
      }
    }
    resultsEl.append(item)
  })
  resultsEl.style.display = 'grid'
}

function scrollToIndex() {
  const feed = document.querySelector('.feed')
  const child = feed.children[state.current]
  if (child) child.scrollIntoView({ behavior: 'smooth', block: 'start' })
  renderRight()
}

function renderRight() {
  const aside = document.querySelector('.right')
  updateRight(aside)
}

function appLayout() {
  const app = el('div', { class: 'app' })
  const h = header()
  resultsEl = el('div', { class: 'results', style: { display: 'none' } })
  app.append(h)
  app.append(leftSidebar())
  const main = el('main', { class: 'center' })
  if (state.route === 'upload') main.append(uploadPage())
  else if (state.route === 'login') main.append(loginPage())
  else main.append(videoFeed())
  app.append(main)
  app.append(rightSidebar())
  app.append(drawer())
  app.append(uploadModal())
  app.append(resultsEl)
  const toast = el('div', { class: 'toast', style: { display: 'none' } })
  toast.id = 'toast'
  app.append(toast)
  if (state.infoOpen) app.append(infoModal())
  return app
}

function render() {
  root.innerHTML = ''
  root.append(appLayout())
}

render()

function infoModal() {
  const m = el('div', { class: 'modal' })
  const card = el('div', { class: 'modal-card' })
  const title = el('div', { style: { fontWeight: '700', fontSize: '18px' } }, ['Information'])
  const body = el('div', {}, [state.infoContent])
  const actions = el('div', { style: { display: 'flex', gap: '8px', justifyContent: 'end' } })
  const close = el('button', { class: 'upload-btn' }, ['Close'])
  close.onclick = () => { state.infoOpen = false; render() }
  actions.append(close)
  card.append(title, body, actions)
  m.append(card)
  return m
}

function renderInfo() { render() }

function showToast(text) {
  const t = document.getElementById('toast')
  if (!t) return
  t.textContent = text
  t.style.display = 'block'
  setTimeout(() => { t.style.display = 'none' }, 2000)
}

function handleRoute() {
  const h = location.hash.slice(1)
  if (!h) { state.route = 'for-you'; state.routeParam = null; render(); return }
  const parts = h.split('/').filter(Boolean)
  const main = parts[0]
  state.route = main
  state.routeParam = parts[1] || null
  if (main === 'video' && state.routeParam) {
    const id = state.routeParam
    state.route = 'for-you'
    state.routeParam = null
    const idx = state.videos.findIndex(v => v.id === id)
    if (idx >= 0) { state.current = idx; setTimeout(scrollToIndex, 50) }
  }
  if (main === 'search') {
    setTimeout(() => { const inp = document.querySelector('.search input'); if (inp) { inp.focus(); renderSearchResults() } }, 30)
  }
  render()
}

window.addEventListener('hashchange', handleRoute)
handleRoute()

function copyShareLink(v) {
  const url = `${location.origin}${location.pathname}#/video/${v.id}`
  navigator.clipboard?.writeText(url).then(() => showToast('Link copied')).catch(() => showToast('Copy failed'))
}
function uploadPage() {
  const page = el('div', { class: 'upload-page' })
  const title = el('div', { style: { fontWeight: '700', fontSize: '18px' } }, ['Upload video'])
  const grid = el('div', { class: 'upload-grid' })

  const left = el('div', { class: 'preview-box' })
  const drop = el('div', { class: 'drop' }, ['Drag & drop a video here'])
  drop.addEventListener('dragover', e => e.preventDefault())
  drop.addEventListener('drop', e => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || !file.type.startsWith('video/')) return
    const url = URL.createObjectURL(file)
    state.upload.file = file
    state.upload.url = url
    render()
  })
  const preview = el('div', { class: 'preview-inner' })
  if (state.upload.url) {
    const vid = el('video', { src: state.upload.url, autoplay: '', muted: '', loop: '', playsinline: '' })
    preview.append(vid)
  }
  left.append(drop, preview)

  const right = el('div', { class: 'uform' })
  const fieldCaption = el('div', { class: 'field' })
  fieldCaption.append(el('label', {}, ['Caption']), el('textarea', { rows: '3', value: state.upload.caption || '' }))
  const captionInput = fieldCaption.querySelector('textarea')
  captionInput.oninput = e => { state.upload.caption = e.target.value }

  const fieldSound = el('div', { class: 'field' })
  fieldSound.append(el('label', {}, ['Sound']), el('input', { placeholder: 'Original Sound', value: state.upload.sound || '' }))
  const soundInput = fieldSound.querySelector('input')
  soundInput.oninput = e => { state.upload.sound = e.target.value }

  const fileRow = el('div', { class: 'field' })
  const fileInput = el('input', { type: 'file', accept: 'video/*' })
  fileInput.onchange = e => {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith('video/')) return
    const url = URL.createObjectURL(file)
    state.upload.file = file
    state.upload.url = url
    render()
  }
  fileRow.append(el('label', {}, ['Select file']), fileInput)

  const progress = el('div', { class: 'progress' })
  const bar = el('div')
  bar.style.width = `${state.upload.progress}%`
  progress.append(bar)

  const actions = el('div', { class: 'btn-row' })
  const cancel = el('button', { class: 'upload-btn' }, ['Cancel'])
  cancel.onclick = () => { state.upload = { file: null, url: '', caption: '', sound: '', uploading: false, progress: 0 }; location.hash = '#/for-you' }
  const save = el('button', { class: 'upload-btn primary' }, ['Publish'])
  save.onclick = () => {
    if (!state.upload.file) { showToast('Select a video'); return }
    state.upload.uploading = true
    state.upload.progress = 0
    const interval = setInterval(() => {
      state.upload.progress = Math.min(100, state.upload.progress + 12)
      const p = document.querySelector('.progress > div')
      if (p) p.style.width = `${state.upload.progress}%`
      if (state.upload.progress >= 100) {
        clearInterval(interval)
        const url = state.upload.url
        const caption = state.upload.caption || state.upload.file.name
        const sound = state.upload.sound || 'Original'
        const handle = state.user?.handle || '@you'
        const video = { id: 'u' + Math.random().toString(36).slice(2), src: url, caption, sound, handle, avatar: state.user?.avatar || 'https://i.pravatar.cc/80?img=64', likes: 0, comments: 0 }
        state.myVideos.unshift(video)
        saveLocal('vertistream_my_videos', state.myVideos)
        state.videos.unshift(video)
        state.upload = { file: null, url: '', caption: '', sound: '', uploading: false, progress: 0 }
        location.hash = `#/profile/${handle}`
      }
    }, 150)
  }
  actions.append(cancel, save)

  right.append(fieldCaption, fieldSound, fileRow, progress, actions)

  grid.append(left, right)
  page.append(title, grid)
  return page
}

function loginPage() {
  const page = el('div', { class: 'auth-page' })
  const title = el('div', { style: { fontWeight: '700', fontSize: '18px' } }, ['Login'])
  const form = el('div', { class: 'uform' })
  const f1 = el('div', { class: 'field' })
  f1.append(el('label', {}, ['Handle (e.g., @you)']), el('input', { placeholder: '@handle', value: state.user?.handle || '' }))
  const handleInput = f1.querySelector('input')
  handleInput.oninput = e => {}
  const f2 = el('div', { class: 'field' })
  f2.append(el('label', {}, ['Display name']), el('input', { placeholder: 'Your name', value: state.user?.name || '' }))
  const nameInput = f2.querySelector('input')
  nameInput.oninput = e => {}
  const actions = el('div', { class: 'btn-row' })
  const cancel = el('button', { class: 'upload-btn' }, ['Cancel'])
  cancel.onclick = () => { location.hash = '#/for-you' }
  const login = el('button', { class: 'upload-btn primary' }, ['Login'])
  login.onclick = () => {
    let h = handleInput.value.trim()
    if (!h) { showToast('Enter a handle'); return }
    if (!h.startsWith('@')) h = '@' + h
    const name = nameInput.value.trim() || 'User'
    const avatar = 'https://i.pravatar.cc/80?img=64'
    state.user = { handle: h, name, avatar }
    saveLocal('vertistream_user', state.user)
    location.hash = `#/profile/${h}`
  }
  actions.append(cancel, login)
  form.append(f1, f2, actions)
  page.append(title, form)
  return page
}

function profileLists(handle) {
  const wrap = el('div')
  const counts = el('div', { class: 'flex row gap-12', style: { marginTop: '12px' } })
  const followersCount = el('div', { class: 'user-chip' }, [document.createTextNode(`Followers: ${Array.from(state.followers).filter(h => h !== handle).length}`)])
  const followingCount = el('div', { class: 'user-chip' }, [document.createTextNode(`Following: ${Array.from(state.following).length}`)])
  counts.append(followersCount, followingCount)
  wrap.append(counts)
  const lists = el('div', { class: 'list' })
  lists.append(el('div', { class: 'label' }, ['Followers']))
  Array.from(state.followers).forEach(h => {
    const acc = sampleAccounts.find(a => a.handle === h)
    const row = el('div', { class: 'list-item flex row items-center gap-10' })
    row.append(el('img', { class: 'avatar', src: acc?.avatar || 'https://i.pravatar.cc/80?img=12' }), el('a', { href: `#/profile/${h}` }, [acc?.name || h]))
    lists.append(row)
  })
  lists.append(el('div', { class: 'label' }, ['Following']))
  Array.from(state.following).forEach(h => {
    const acc = sampleAccounts.find(a => a.handle === h)
    const row = el('div', { class: 'list-item flex row items-center gap-10' })
    const unf = el('button', { class: 'follow' }, ['Unfollow'])
    unf.onclick = () => { state.following.delete(h); saveLocal('vertistream_following', Array.from(state.following)); render() }
    row.append(el('img', { class: 'avatar', src: acc?.avatar || 'https://i.pravatar.cc/80?img=12' }), el('a', { href: `#/profile/${h}` }, [acc?.name || h]), unf)
    lists.append(row)
  })
  if (state.user && state.user.handle === handle) {
    const logout = el('button', { class: 'upload-btn', style: { marginTop: '12px' } }, ['Logout'])
    logout.onclick = () => { state.user = null; saveLocal('vertistream_user', null); location.hash = '#/for-you' }
    wrap.append(logout)
  }
  return wrap
}
