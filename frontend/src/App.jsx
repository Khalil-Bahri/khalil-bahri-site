import { useState, useEffect, useRef } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function App() {
  const [page, setPage] = useState('gallery')
  const [artworks, setArtworks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Admin
  const [isAdmin, setIsAdmin] = useState(false)
  const [showAdminLogin, setShowAdminLogin] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')
  const [adminError, setAdminError] = useState('')

  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingArtwork, setEditingArtwork] = useState(null)
  const [viewArtwork, setViewArtwork] = useState(null)

  // Form
  const [form, setForm] = useState({ title: '', medium: '', dimensions: '', price: '', notes: '', available: true })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Toast
  const [toast, setToast] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const fileRef = useRef()

  // Load artworks from API on mount
  useEffect(() => {
    fetchArtworks()
  }, [])

  async function fetchArtworks() {
    try {
      setLoading(true)
      const res = await fetch(`${API_URL}/api/artworks`)
      if (!res.ok) throw new Error('Failed to load')
      const data = await res.json()
      setArtworks(data)
    } catch (err) {
      setError('Could not load artworks. Make sure the server is running.')
    } finally {
      setLoading(false)
    }
  }

  function showToast(msg) {
    setToastMsg(msg)
    setToast(true)
    setTimeout(() => setToast(false), 2600)
  }

  // Admin login
  async function handleAdminLogin() {
    try {
      const res = await fetch(`${API_URL}/api/health`, {
        headers: { 'x-admin-password': adminPassword }
      })
      // We just check if the password matches by testing a protected route
      const testRes = await fetch(`${API_URL}/api/artworks`, {
        method: 'POST',
        headers: { 'x-admin-password': adminPassword }
      })
      // 400 = wrong format but password was accepted, 401 = wrong password
      if (testRes.status === 401) {
        setAdminError('Wrong password')
        return
      }
      setIsAdmin(true)
      setAdminPassword('')
      setAdminError('')
      setShowAdminLogin(false)
      showToast('Admin mode active')
    } catch {
      setAdminError('Cannot connect to server')
    }
  }

  // Image pick
  function handleImagePick(e) {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setImagePreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  // Open add modal
  function openAdd() {
    setForm({ title: '', medium: '', dimensions: '', price: '', notes: '', available: true })
    setImageFile(null)
    setImagePreview(null)
    setFormError('')
    setEditingArtwork(null)
    setShowAddModal(true)
  }

  // Open edit modal
  function openEdit(artwork) {
    setForm({
      title: artwork.title,
      medium: artwork.medium,
      dimensions: artwork.dimensions,
      price: artwork.price,
      notes: artwork.notes,
      available: artwork.available,
    })
    setImageFile(null)
    setImagePreview(artwork.imageUrl)
    setFormError('')
    setEditingArtwork(artwork)
    setViewArtwork(null)
    setShowAddModal(true)
  }

  // Save artwork (create or update)
  async function saveArtwork() {
    if (!form.title.trim()) { setFormError('Title is required'); return }
    if (!editingArtwork && !imageFile) { setFormError('Image is required'); return }

    setSaving(true)
    setFormError('')

    try {
      const formData = new FormData()
      formData.append('title', form.title.trim() || 'Sans titre')
      formData.append('medium', form.medium)
      formData.append('dimensions', form.dimensions)
      formData.append('price', form.price)
      formData.append('notes', form.notes)
      formData.append('available', form.available)
      if (imageFile) formData.append('image', imageFile)

      const url = editingArtwork
        ? `${API_URL}/api/artworks/${editingArtwork._id}`
        : `${API_URL}/api/artworks`

      const method = editingArtwork ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'x-admin-password': adminPassword || import.meta.env.VITE_ADMIN_PASSWORD },
        body: formData,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save')
      }

      await fetchArtworks()
      setShowAddModal(false)
      showToast(editingArtwork ? 'Artwork updated' : 'Artwork added')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Delete artwork
  async function deleteArtwork(artwork) {
    if (!window.confirm(`Delete "${artwork.title}"? This cannot be undone.`)) return

    try {
      const res = await fetch(`${API_URL}/api/artworks/${artwork._id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': adminPassword || import.meta.env.VITE_ADMIN_PASSWORD },
      })
      if (!res.ok) throw new Error('Failed to delete')
      await fetchArtworks()
      setViewArtwork(null)
      showToast('Artwork deleted')
    } catch {
      showToast('Error deleting artwork')
    }
  }

  return (
    <>
      {/* NAV */}
      <nav>
        <div className="logo">Khalil Bahri</div>
        <div className="nav-right">
          <div className="nav-links">
            <button className={`nav-link ${page === 'gallery' ? 'active' : ''}`} onClick={() => setPage('gallery')}>Works</button>
            <button className={`nav-link ${page === 'about' ? 'active' : ''}`} onClick={() => setPage('about')}>About</button>
          </div>
          <button className="nav-ig" onClick={() => window.open('https://www.instagram.com/khalil__bahri/', '_blank')}>
            Instagram ↗
          </button>
          {!isAdmin && (
            <button className="nav-link" onClick={() => setShowAdminLogin(true)} style={{ color: '#2e2e28' }}>
              Admin
            </button>
          )}
          {isAdmin && (
            <button className="nav-link" onClick={() => setIsAdmin(false)} style={{ color: '#c8a96e' }}>
              Exit admin
            </button>
          )}
        </div>
      </nav>

      {/* GALLERY PAGE */}
      {page === 'gallery' && (
        <>
          <div className="hero">
            <div>
              <h1 className="hero-title">Original<br /><em>Works</em><br />&amp; Prints</h1>
            </div>
            <div className="hero-meta">
              <p><strong>Khalil Bahri</strong><br />Tunisian contemporary artist<br />Painting · Mixed media · Works on paper</p>
              <p style={{ marginTop: '0.8rem' }}>Each original is hand-signed and ships with<br />a certificate of authenticity.</p>
              <div className="hero-tag">Tunisia · Est. 2020</div>
            </div>
          </div>

          <div className="section-label">Collection</div>

          {loading && <div className="loading-screen">Loading collection…</div>}

          {error && <div className="loading-screen" style={{ color: '#f0997b' }}>{error}</div>}

          {!loading && !error && (
            <>
              {artworks.length === 0 && (
                <div className="empty-gallery">
                  {isAdmin ? 'No artworks yet. Add your first one below.' : 'Collection coming soon.'}
                </div>
              )}

              <div className="gallery-grid">
                {artworks.map((work, i) => (
                  <div
                    key={work._id}
                    className={`artwork-card ${i === 0 && artworks.length > 2 ? 'wide' : ''}`}
                    onClick={() => setViewArtwork(work)}
                  >
                    <img src={work.imageUrl} alt={work.title} loading="lazy" />
                    {!work.available && <div className="card-sold">Sold</div>}
                    <div className="card-overlay">
                      <h3>{work.title}</h3>
                      {work.medium && <p>{work.medium}</p>}
                      {work.price && work.available && <div className="card-price">{work.price}</div>}
                    </div>
                  </div>
                ))}
              </div>

              {isAdmin && (
                <div className="upload-zone" onClick={openAdd}>
                  <div className="upload-icon">+</div>
                  <h3>Add artwork</h3>
                  <p>Upload a new painting or print</p>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ABOUT PAGE */}
      {page === 'about' && (
        <div className="about-section">
          <div className="about-label">About<br />the<br />artist</div>
          <div className="about-text">
            <p><strong>Khalil Bahri</strong> is a Tunisian contemporary artist working across painting, mixed media, and works on paper. His practice explores themes of identity, memory, and the visual residue of daily life — translated through expressive mark-making and restrained composition.</p>
            <p>Based in Tunisia, Khalil draws on the visual traditions of North Africa while engaging with global contemporary movements. Each work is made to hold attention slowly: the longer you look, the more it gives.</p>
            <p>Originals and limited prints available. Commissions considered on a case-by-case basis. For inquiries write to <strong className="about-gold">contact@khalilbahri.art</strong></p>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer>
        <p>© 2025 Khalil Bahri — All rights reserved</p>
        <div className="footer-links">
          <a href="https://www.instagram.com/khalil__bahri/" target="_blank" rel="noreferrer">Instagram</a>
          <a href="mailto:contact@khalilbahri.art">Email</a>
        </div>
      </footer>

      {/* ADMIN LOGIN */}
      {showAdminLogin && (
        <div className="admin-login" onClick={() => setShowAdminLogin(false)}>
          <div className="admin-login-box" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowAdminLogin(false)}>✕</button>
            <h2>Admin access</h2>
            <label style={{ fontSize: '0.6rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#3a3a35', display: 'block', marginBottom: '0.35rem', marginTop: '1rem' }}>Password</label>
            <input
              type="password"
              placeholder="Enter admin password"
              value={adminPassword}
              onChange={e => setAdminPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
              style={{ width: '100%', border: '0.5px solid #252520', background: '#0d0d0b', padding: '0.6rem 0.75rem', fontFamily: 'Inter', fontSize: '0.83rem', color: '#e8e4dc', outline: 'none' }}
            />
            {adminError && <p className="error-msg">{adminError}</p>}
            <button className="save-btn" onClick={handleAdminLogin}>Enter</button>
          </div>
        </div>
      )}

      {/* ADD / EDIT ARTWORK MODAL */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            <h2>{editingArtwork ? 'Edit artwork' : 'Add artwork'}</h2>

            <label>Image {editingArtwork && '(leave empty to keep current)'}</label>
            <button className="file-btn" onClick={() => fileRef.current.click()}>↑ Choose file</button>
            <input type="file" ref={fileRef} accept="image/*" style={{ display: 'none' }} onChange={handleImagePick} />
            {imagePreview && <img src={imagePreview} alt="Preview" className="image-preview" />}

            <label>Title *</label>
            <input type="text" placeholder="Sans titre No. 4" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />

            <label>Medium &amp; year</label>
            <input type="text" placeholder="Oil on canvas · 2024" value={form.medium} onChange={e => setForm(f => ({ ...f, medium: e.target.value }))} />

            <label>Dimensions</label>
            <input type="text" placeholder="60 × 80 cm" value={form.dimensions} onChange={e => setForm(f => ({ ...f, dimensions: e.target.value }))} />

            <label>Price</label>
            <input type="text" placeholder="950 €" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />

            <label>Status</label>
            <select value={form.available} onChange={e => setForm(f => ({ ...f, available: e.target.value === 'true' }))}>
              <option value="true">Available</option>
              <option value="false">Sold</option>
            </select>

            <label>Notes</label>
            <textarea placeholder="Unique piece, framed, ships worldwide…" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />

            {formError && <p className="error-msg">{formError}</p>}

            <button className="save-btn" onClick={saveArtwork} disabled={saving}>
              {saving ? 'Saving…' : editingArtwork ? 'Save changes' : 'Add to gallery'}
            </button>

            {editingArtwork && (
              <button className="delete-btn" onClick={() => deleteArtwork(editingArtwork)}>
                Delete artwork
              </button>
            )}
          </div>
        </div>
      )}

      {/* VIEW ARTWORK MODAL */}
      {viewArtwork && (
        <div className="view-backdrop" onClick={() => setViewArtwork(null)}>
          <div className="view-inner" onClick={e => e.stopPropagation()}>
            <button className="view-close" onClick={() => setViewArtwork(null)}>✕</button>
            <img src={viewArtwork.imageUrl} alt={viewArtwork.title} />
            <div className="view-info">
              <h3>{viewArtwork.title}</h3>
              {viewArtwork.medium && <p className="view-medium">{viewArtwork.medium}</p>}
              {viewArtwork.dimensions && <p className="view-dim">{viewArtwork.dimensions}</p>}
              {viewArtwork.price && viewArtwork.available && <p className="view-price">{viewArtwork.price}</p>}
              {!viewArtwork.available && <p className="view-medium" style={{ marginTop: '0.5rem' }}>Sold</p>}
              <div className="view-actions">
                {viewArtwork.available && (
                  <a href="mailto:contact@khalilbahri.art" className="view-buy">Inquire to purchase</a>
                )}
                {isAdmin && (
                  <button className="view-edit" onClick={() => openEdit(viewArtwork)}>Edit</button>
                )}
                {isAdmin && (
                  <button className="view-edit" style={{ color: '#f0997b', borderColor: '#993c1d' }} onClick={() => deleteArtwork(viewArtwork)}>Delete</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      <div className={`toast ${toast ? 'show' : ''}`}>{toastMsg}</div>
    </>
  )
}
