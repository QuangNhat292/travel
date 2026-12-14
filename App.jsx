import React, { useEffect, useMemo, useRef, useState } from 'react'


const photo = (id, width = 900) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`

const heroImage = { image: photo(38116423, 1920), local: '/images/banner.jpg', fallback: '/images/banner-fallback.jpg' }
const initialTours = [
  { id: 1, name: 'Hạ Long – Kỳ quan vịnh biển', destination: 'Hạ Long', region: 'Miền Bắc', duration: 2, oldPrice: 2490000, newPrice: 1990000, image: photo(35222851), local: '/images/halong.jpg', fallback: '/images/halong.png', tag: 'Biển đảo', description: 'Lênh đênh giữa những đảo đá vôi, khám phá hang động và tận hưởng không gian biển trời Hạ Long.', itinerary: ['Khởi hành, tham quan vịnh Hạ Long và hang động.', 'Thư giãn, khám phá cảnh quan ven vịnh và trở về.'] },
  { id: 2, name: 'Hội An – Dấu ấn phố cổ', destination: 'Hội An', region: 'Miền Trung', duration: 3, oldPrice: 3490000, newPrice: 2890000, image: photo(32045721), local: '/images/hoian.jpg', fallback: '/images/hoian.png', tag: 'Văn hóa', description: 'Dạo bước qua phố vàng, ngắm đèn lồng lung linh và thưởng thức ẩm thực miền Trung.', itinerary: ['Đến Hội An, khám phá phố cổ và chùa Cầu.', 'Trải nghiệm làng nghề, thưởng thức đặc sản và phố đèn lồng.', 'Tham quan tự do, mua quà lưu niệm và trở về.'] },
  { id: 3, name: 'Đà Lạt – Thành phố mộng mơ', destination: 'Đà Lạt', region: 'Tây Nguyên', duration: 3, oldPrice: 2990000, newPrice: 2390000, image: photo(32457295), local: '/images/dalat.jpg', fallback: '/images/dalat.png', tag: 'Thiên nhiên', description: 'Tìm về những đồi thông, hồ nước bình yên và không khí trong lành của thành phố ngàn hoa.', itinerary: ['Đến Đà Lạt, dạo quanh hồ Xuân Hương.', 'Khám phá hồ Tuyền Lâm, rừng thông và các điểm tham quan.', 'Ghé chợ Đà Lạt, thưởng thức cà phê và trở về.'] },
  { id: 4, name: 'Phú Quốc – Chạm vào đảo ngọc', destination: 'Phú Quốc', region: 'Miền Nam', duration: 4, oldPrice: 4990000, newPrice: 3990000, image: photo(14012627), local: '/images/phuquoc.jpg', fallback: '/images/phuquoc.png', tag: 'Nghỉ dưỡng', description: 'Thả mình bên bờ cát trắng, khám phá đảo ngọc và đón hoàng hôn trên biển.', itinerary: ['Đến Phú Quốc, nhận phòng và nghỉ ngơi.', 'Khám phá bãi biển, tham quan cảnh đẹp đảo ngọc.', 'Trải nghiệm tự do, thưởng thức hải sản.', 'Mua đặc sản và trở về.'] },
]
const regions = ['Miền Bắc', 'Miền Trung', 'Tây Nguyên', 'Miền Nam']
const formatPrice = (n) => Number(n).toLocaleString('vi-VN') + '₫'
const normalize = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }


function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem(key)); return Array.isArray(saved) ? saved : initial }
    catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* vẫn sử dụng được trong phiên hiện tại */ } }, [key, value])
  return [value, setValue]
}

function Photo({ item, alt, className = '', loading = 'lazy' }) {

  const urls = [...new Set([item.local, item.image, item.fallback, '/images/placeholder.png'].filter(Boolean))]
  const [index, setIndex] = useState(0)
  useEffect(() => setIndex(0), [item.local, item.image, item.fallback])
  return <img className={className} src={urls[Math.min(index, urls.length - 1)]} alt={alt} loading={loading} onError={() => setIndex(i => Math.min(i + 1, urls.length - 1))} />
}

function Logo() { return <span className="brand"><span className="brand-icon" aria-hidden="true">✦</span> TRAVEL<span className="brand-dot">.</span></span> }

function Modal({ title, onClose, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => { const el = ref.current; el.showModal(); return () => { if (el.open) el.close() } }, [])
  return <dialog ref={ref} className={`modal ${wide ? 'wide' : ''}`} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === ref.current) onClose() }}>
    <div className="modal-inner"><div className="modal-head"><h2>{title}</h2><button className="icon-button close" aria-label="Đóng" onClick={onClose}>×</button></div>{children}</div>
  </dialog>
}

function TourCard({ tour, favorite, onFavorite, onDetail, onBook }) {
  const discount = tour.oldPrice > tour.newPrice ? Math.round((1 - tour.newPrice / tour.oldPrice) * 100) : 0
  return <article className="tour-card">
    <div className="tour-image">
      <button className="image-button" onClick={onDetail} aria-label={`Xem ${tour.name}`}><Photo item={tour} alt={tour.destination} /></button>
      <span className="tour-tag">{tour.tag || 'Khám phá'}</span>
      <button className={`favorite ${favorite ? 'active' : ''}`} onClick={onFavorite} aria-label={favorite ? `Bỏ lưu ${tour.name}` : `Lưu ${tour.name}`} aria-pressed={favorite}>{favorite ? '♥' : '♡'}</button>
      {discount > 0 && <span className="discount">−{discount}%</span>}
    </div>
    <div className="tour-body">
      <div className="tour-location">◉ {tour.destination} <span>· {tour.region}</span></div>
      <button className="tour-title" onClick={onDetail}>{tour.name}</button>
      <p className="tour-description">{tour.description || 'Khám phá những trải nghiệm thú vị trong hành trình này.'}</p>
      <div className="tour-meta"><span>◷ {tour.duration} ngày {Math.max(0,tour.duration-1)} đêm</span><span>✧ Tour trọn gói</span></div>
      <div className="tour-bottom"><div className="price"><span>Giá từ / khách</span><div>{discount > 0 && <del>{formatPrice(tour.oldPrice)}</del>}<strong>{formatPrice(tour.newPrice)}</strong></div></div><button className="button small primary" onClick={onBook}>Đặt tour <span aria-hidden="true">↗</span></button></div>
    </div>
  </article>
}

function Detail({ tour, onClose, onBook }) {
  return <Modal title="Chi tiết hành trình" onClose={onClose} wide>
    <Photo item={tour} alt={tour.destination} className="detail-photo" loading="eager" />
    <div className="detail-content"><p className="eyebrow">{tour.region} · {tour.duration} ngày {Math.max(0,tour.duration-1)} đêm</p><h2>{tour.name}</h2><p>{tour.description}</p><h3>Lịch trình dự kiến</h3>
      <ol className="itinerary">{(tour.itinerary?.length ? tour.itinerary : ['Khởi hành và khám phá điểm đến.', 'Tham quan, trải nghiệm theo chương trình.']).map((day,i) => <li key={i}><span>Ngày {i+1}</span><p>{day}</p></li>)}</ol>
      <div className="detail-footer"><div className="price"><span>Giá từ / khách</span><strong>{formatPrice(tour.newPrice)}</strong></div><button className="button primary" onClick={onBook}>Đặt tour ngay ↗</button></div>
    </div>
  </Modal>
}

function BookingForm({ tour, onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', date: today(), guests: 1, note: '' })
  const [error, setError] = useState('')
  const update = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  function submit(e) {
    e.preventDefault()
    if (!form.name.trim() || !/^[+\d][\d\s().-]{7,19}$/.test(form.phone.trim()) || form.date < today() || !Number.isInteger(Number(form.guests)) || Number(form.guests)<1 || Number(form.guests)>20) { setError('Vui lòng kiểm tra họ tên, số điện thoại, ngày đi và số khách.'); return }
    onSubmit({ ...form, name: form.name.trim(), phone: form.phone.trim(), guests: Number(form.guests), id: `TV-${Date.now().toString(36).toUpperCase()}`, tourId: tour.id, tourName: tour.name, total: Number(form.guests)*tour.newPrice, status: 'Chờ xác nhận' })
  }
  return <Modal title="Đặt tour du lịch" onClose={onClose}>
    <div className="booking-preview"><Photo item={tour} alt={tour.destination}/><div><strong>{tour.name}</strong><p>{tour.duration} ngày · {formatPrice(tour.newPrice)} / khách</p></div></div>
    <form className="form" onSubmit={submit}>
      <label>Họ và tên <input name="name" required value={form.name} onChange={update} placeholder="Nguyễn Văn A" maxLength="100"/></label>
      <label>Số điện thoại <input name="phone" type="tel" required value={form.phone} onChange={update} placeholder="Nhập số điện thoại" maxLength="20"/></label>
      <label>Email (không bắt buộc) <input name="email" type="email" value={form.email} onChange={update} placeholder="email@example.com"/></label>
      <div className="form-row"><label>Ngày khởi hành <input name="date" type="date" min={today()} required value={form.date} onChange={update}/></label><label>Số khách <input name="guests" type="number" min="1" max="20" required value={form.guests} onChange={update}/></label></div>
      <label>Ghi chú <textarea name="note" value={form.note} onChange={update} rows="2" placeholder="Yêu cầu thêm nếu có"/></label>
      <div className="booking-total"><span>Tổng chi phí dự kiến</span><strong>{formatPrice(Number(form.guests || 0)*tour.newPrice)}</strong></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button primary full" type="submit">Gửi yêu cầu đặt tour</button><p className="form-hint">Đơn được lưu trên thiết bị này. Chưa thanh toán trực tuyến.</p>
    </form>
  </Modal>
}

const blank = { name: '', destination: '', region: 'Miền Bắc', duration: 2, oldPrice: '', newPrice: '', image: '', tag: '', description: '', itinerary: '' }
function TourEditor({ tour, onClose, onSave }) {
  const [form, setForm] = useState(() => tour ? { ...tour, itinerary: (tour.itinerary || []).join('\n') } : { ...blank })
  const [error, setError] = useState('')
  const update = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  function submit(e) {
    e.preventDefault()
    const duration=Number(form.duration), oldPrice=Number(form.oldPrice), newPrice=Number(form.newPrice)
    if (!form.name.trim() || !form.destination.trim() || !Number.isSafeInteger(duration) || duration<1 || duration>60 || !Number.isSafeInteger(oldPrice) || !Number.isSafeInteger(newPrice) || newPrice<=0 || oldPrice<newPrice) { setError('Vui lòng nhập thông tin hợp lệ; giá gốc không nhỏ hơn giá bán.'); return }
    let image = form.image.trim()
    if (image && !/^https?:\/\//i.test(image) && !/^\/?(?:\.\/)?images\//i.test(image)) { setError('Ảnh phải là link https hoặc đường dẫn /images/ten-anh.jpg.'); return }
    if (image && !/^https?:\/\//i.test(image)) image = '/' + image.replace(/^\.?\//,'')
    onSave({ ...form, id: tour?.id ?? Date.now(), name: form.name.trim(), destination: form.destination.trim(), duration, oldPrice, newPrice, image, local: tour?.image === form.image ? tour.local : '', fallback: tour?.fallback || '/images/placeholder.png', itinerary: form.itinerary.split('\n').map(s=>s.trim()).filter(Boolean) })
  }
  return <Modal title={tour ? 'Chỉnh sửa tour' : 'Thêm tour mới'} onClose={onClose}>
    <form className="form" onSubmit={submit}>
      <label>Tên tour <input name="name" value={form.name} onChange={update} required placeholder="Tên tour du lịch"/></label>
      <div className="form-row"><label>Điểm đến <input name="destination" value={form.destination} onChange={update} required placeholder="Ví dụ: Hạ Long"/></label><label>Khu vực <select name="region" value={form.region} onChange={update}>{regions.map(r=><option key={r}>{r}</option>)}</select></label></div>
      <div className="form-row"><label>Thời gian (ngày) <input type="number" name="duration" min="1" max="60" value={form.duration} onChange={update} required/></label><label>Loại tour <input name="tag" value={form.tag} onChange={update} placeholder="Ví dụ: Nghỉ dưỡng"/></label></div>
      <div className="form-row"><label>Giá gốc (VNĐ) <input type="number" name="oldPrice" min="1" value={form.oldPrice} onChange={update} required/></label><label>Giá bán (VNĐ) <input type="number" name="newPrice" min="1" value={form.newPrice} onChange={update} required/></label></div>
      <label>Đường dẫn ảnh <input name="image" value={form.image} onChange={update} placeholder="/images/halong.jpg"/></label>
      <label>Mô tả <textarea name="description" value={form.description} onChange={update} rows="2"/></label>
      <label>Lịch trình (mỗi dòng một ngày) <textarea name="itinerary" value={form.itinerary} onChange={update} rows="3"/></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="button primary full">{tour ? 'Lưu thay đổi' : 'Thêm tour'}</button>
    </form>
  </Modal>
}

function Bookings({ bookings, onStatus, admin = false }) {
  if (!bookings.length) return <div className="empty-state"><span>▤</span><h3>Chưa có đơn đặt tour</h3><p>Các yêu cầu đặt tour sẽ được hiển thị tại đây.</p></div>
  return <div className="table-scroll"><table><thead><tr><th>Mã đơn / Tour</th><th>Khách hàng</th><th>Ngày đi</th><th>Số khách</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead><tbody>{bookings.map(b=><tr key={b.id}><td><strong>{b.tourName}</strong><small>{b.id}</small></td><td>{b.name}<small>{b.phone}</small></td><td>{b.date.split('-').reverse().join('/')}</td><td>{b.guests}</td><td className="no-wrap">{formatPrice(b.total)}</td><td>{admin ? <select aria-label={`Trạng thái ${b.id}`} value={b.status} onChange={e=>onStatus(b.id,e.target.value)}>{['Chờ xác nhận','Đã xác nhận','Đã hủy'].map(s=><option key={s}>{s}</option>)}</select> : <span className={'status '+(b.status==='Đã xác nhận'?'confirmed':b.status==='Đã hủy'?'cancelled':'pending')}>{b.status}</span>}</td></tr>)}</tbody></table></div>
}

function Admin({ tours, bookings, onEdit, onAdd, onDelete, onStatus, onHome }) {
  const [tab,setTab] = useState('tours')
  const [search,setSearch] = useState('')
  const active=bookings.filter(b=>b.status !== 'Đã hủy')
  return <main className="admin-page shell" id="main"><button className="text-link" onClick={onHome}>← Về trang chủ</button><div className="section-head"><div><p className="eyebrow">TRAVEL / ADMIN</p><h1>Quản lý du lịch</h1><p>Quản lý tour và theo dõi yêu cầu của khách hàng.</p></div><button className="button primary" onClick={onAdd}>＋ Thêm tour mới</button></div>
    <div className="stats"><div><span>Tổng số tour</span><strong>{tours.length}</strong></div><div><span>Đơn đặt tour</span><strong>{bookings.length}</strong></div><div><span>Chờ xác nhận</span><strong>{bookings.filter(b=>b.status==='Chờ xác nhận').length}</strong></div><div><span>Giá trị đơn chưa hủy</span><strong>{formatPrice(active.reduce((sum,b)=>sum+b.total,0))}</strong></div></div>
    <section className="admin-panel"><div className="admin-tabs"><button className={tab==='tours'?'selected':''} onClick={()=>setTab('tours')}>Danh sách tour ({tours.length})</button><button className={tab==='bookings'?'selected':''} onClick={()=>setTab('bookings')}>Đơn đặt tour ({bookings.length})</button></div>
      {tab==='tours' ? <><div className="admin-search"><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm tour trong danh sách..." aria-label="Tìm tour quản lý"/></div><div className="table-scroll"><table><thead><tr><th>Tên tour</th><th>Khu vực</th><th>Số ngày</th><th>Giá bán</th><th>Thao tác</th></tr></thead><tbody>{tours.filter(t=>normalize(t.name+' '+t.destination).includes(normalize(search))).map(t=><tr key={t.id}><td><div className="table-tour"><Photo item={t} alt=""/><strong>{t.name}</strong></div></td><td>{t.region}</td><td>{t.duration}</td><td className="no-wrap">{formatPrice(t.newPrice)}</td><td><div className="table-actions"><button className="button outline small" onClick={()=>onEdit(t)}>Sửa</button><button className="button danger small" onClick={()=>onDelete(t)}>Xóa</button></div></td></tr>)}</tbody></table>{!tours.filter(t=>normalize(t.name+' '+t.destination).includes(normalize(search))).length && <p className="empty-text">Không có tour phù hợp.</p>}</div></> : <Bookings bookings={bookings} onStatus={onStatus} admin/>}
    </section><p className="admin-note">Khu vực quản lý chạy cục bộ, chưa có tài khoản và phân quyền.</p>
  </main>
}

export default function App() {
  const [tours,setTours] = useStored('travelReactToursV1', initialTours)
  const [bookings,setBookings] = useStored('travelReactBookingsV1', [])
  const [favorites,setFavorites] = useStored('travelReactFavoritesV1', [])
  const [page,setPage] = useState('home')
  const [keyword,setKeyword] = useState('')
  const [region,setRegion] = useState('Tất cả')
  const [sort,setSort] = useState('default')
  const [budget,setBudget] = useState('all')
  const [onlyFavorites,setOnlyFavorites] = useState(false)
  const [modal,setModal] = useState(null)
  const [menuOpen,setMenuOpen] = useState(false)
  const [message,setMessage] = useState('')
  const [draft,setDraft] = useState({ keyword: '', region: 'Tất cả', budget: 'all' })
  useEffect(()=>{ if(!message)return; const timeout=setTimeout(()=>setMessage(''),4200); return ()=>clearTimeout(timeout) },[message])
  const filtered = useMemo(()=>{
    const result=tours.filter(t=>normalize(t.name+' '+t.destination+' '+t.region).includes(normalize(keyword.trim())) && (region==='Tất cả'||region===t.region) && (budget==='all'||t.newPrice<=Number(budget)) && (!onlyFavorites||favorites.includes(t.id)))
    if(sort==='asc')result.sort((a,b)=>a.newPrice-b.newPrice)
    if(sort==='desc')result.sort((a,b)=>b.newPrice-a.newPrice)
    if(sort==='days')result.sort((a,b)=>a.duration-b.duration)
    return result
  },[tours,keyword,region,budget,sort,onlyFavorites,favorites])
  function navigate(section='home') {
    setPage('home'); setMenuOpen(false)
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(section==='home')window.scrollTo({top:0,behavior:'smooth'}); else document.getElementById(section)?.scrollIntoView({behavior:'smooth'}) }))
  }
  function showAdmin() { setPage('admin'); setMenuOpen(false); window.scrollTo({top:0,behavior:'smooth'}) }
  function toggleFavorite(id) { setFavorites(list=>list.includes(id)?list.filter(x=>x!==id):[...list,id]) }
  function searchHero(e) { e.preventDefault(); setKeyword(draft.keyword);setRegion(draft.region);setBudget(draft.budget);setOnlyFavorites(false);navigate('tours') }
  function resetFilters() { setKeyword('');setRegion('Tất cả');setBudget('all');setSort('default');setOnlyFavorites(false) }
  function saveTour(tour) { setTours(list=>list.some(t=>t.id===tour.id)?list.map(t=>t.id===tour.id?tour:t):[...list,tour]);setModal(null);setMessage('Đã lưu thông tin tour.') }
  function deleteTour(tour) { setTours(list=>list.filter(t=>t.id!==tour.id));setFavorites(list=>list.filter(id=>id!==tour.id));setModal(null);setMessage('Đã xóa tour du lịch.') }
  function saveBooking(booking) { setBookings(list=>[booking,...list]);setModal({type:'success',booking}); }
  return <>
    <header className="site-header"><div className="shell nav"><button className="logo-button" onClick={()=>navigate()} aria-label="TRAVEL trang chủ"><Logo/></button><button className="mobile-menu icon-button" aria-label="Mở menu" aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)}>☰</button>
      <nav className={`nav-links ${menuOpen?'open':''}`} aria-label="Điều hướng chính"><button className={page==='home'?'nav-active':''} onClick={()=>navigate()}>Trang chủ</button><button onClick={()=>{resetFilters();navigate('tours')}}>Tour du lịch</button><button onClick={()=>navigate('about')}>Về TRAVEL</button><button onClick={()=>{setOnlyFavorites(true);setKeyword('');setRegion('Tất cả');setBudget('all');navigate('tours')}}>♡ Yêu thích {favorites.length>0&&<span className="count">{favorites.length}</span>}</button></nav>
      <div className="nav-actions"><button className="button outline booking-nav" onClick={()=>setModal({type:'bookings'})}>Đơn của tôi {bookings.length>0&&<span className="count">{bookings.length}</span>}</button><button className="button dark" onClick={showAdmin}>Quản lý ↗</button></div>
    </div></header>
    {page==='admin' ? <Admin tours={tours} bookings={bookings} onHome={()=>navigate()} onAdd={()=>setModal({type:'edit',tour:null})} onEdit={tour=>setModal({type:'edit',tour})} onDelete={tour=>setModal({type:'delete',tour})} onStatus={(id,status)=>{setBookings(list=>list.map(b=>b.id===id?{...b,status}:b));setMessage('Đã cập nhật trạng thái đơn.')}}/> : <main id="main">
      <section className="shell hero-wrap" aria-label="Khám phá Việt Nam"><div className="hero"><Photo item={heroImage} alt="Phong cảnh vịnh Hạ Long" className="hero-photo" loading="eager"/><div className="hero-shade"/><div className="hero-content"><span className="hero-kicker">✦ &nbsp; HÀNH TRÌNH KHÁM PHÁ VIỆT NAM</span><h1>Đi để thấy<br/>Việt Nam <em>đẹp hơn.</em></h1><p>Từ biển xanh đến núi cao, từ phố cổ đến những miền đất mới. Mỗi hành trình là một câu chuyện đáng nhớ.</p><button className="button primary hero-button" onClick={()=>navigate('tours')}>Khám phá ngay <span>↗</span></button></div><div className="hero-caption">◉ &nbsp; Vịnh Hạ Long, Việt Nam</div></div>
      <form className="hero-search" onSubmit={searchHero}><label><span>◉ &nbsp; Điểm đến</span><input value={draft.keyword} onChange={e=>setDraft({...draft,keyword:e.target.value})} placeholder="Bạn muốn đi đâu?"/></label><label><span>⌖ &nbsp; Khu vực</span><select value={draft.region} onChange={e=>setDraft({...draft,region:e.target.value})}><option>Tất cả</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label><label><span>◈ &nbsp; Ngân sách</span><select value={draft.budget} onChange={e=>setDraft({...draft,budget:e.target.value})}><option value="all">Tất cả mức giá</option><option value="2000000">Dưới 2.000.000₫</option><option value="3000000">Đến 3.000.000₫</option><option value="5000000">Đến 5.000.000₫</option></select></label><button className="button primary search-button" type="submit">⌕ &nbsp; Tìm tour</button></form></section>
      <section id="tours" className="shell tours-section"><div className="section-head"><div><p className="eyebrow">ĐIỂM ĐẾN TRUYỀN CẢM HỨNG</p><h2>{onlyFavorites?'Tour yêu thích của bạn':'Những hành trình nổi bật'}<span className="accent-dot">.</span></h2><p>Lựa chọn điểm đến yêu thích và bắt đầu chuyến đi của riêng bạn.</p></div><span className="result-count">{filtered.length} hành trình</span></div>
        <div className="filter-bar"><div className="filter-chips" aria-label="Lọc khu vực">{['Tất cả',...regions].map(r=><button key={r} className={`chip ${region===r?'selected':''}`} onClick={()=>setRegion(r)}>{r}</button>)}</div><div className="filter-inputs"><input aria-label="Tìm kiếm tour" type="search" placeholder="Tìm kiếm tour..." value={keyword} onChange={e=>setKeyword(e.target.value)}/><select aria-label="Sắp xếp tour" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Sắp xếp: mặc định</option><option value="asc">Giá thấp đến cao</option><option value="desc">Giá cao đến thấp</option><option value="days">Thời gian ngắn nhất</option></select></div></div>
        {(budget!=='all'||onlyFavorites)&&<div className="filter-summary">{budget!=='all'?`Ngân sách đến ${formatPrice(budget)}`:''} {onlyFavorites?' · Tour đã lưu':''} <button className="text-link" onClick={resetFilters}>Xóa bộ lọc ×</button></div>}
        {filtered.length ? <div className="tour-grid">{filtered.map(tour=><TourCard key={tour.id} tour={tour} favorite={favorites.includes(tour.id)} onFavorite={()=>toggleFavorite(tour.id)} onDetail={()=>setModal({type:'detail',tour})} onBook={()=>setModal({type:'book',tour})}/>)}</div> : <div className="empty-state"><span>⌕</span><h3>Không tìm thấy tour phù hợp</h3><p>Hãy thay đổi từ khóa hoặc bỏ bộ lọc để xem các tour khác.</p><button className="button outline" onClick={resetFilters}>Xem tất cả tour</button></div>}
      </section>
      <section id="about" className="about-section"><div className="shell about-grid"><div className="about-intro"><p className="eyebrow">VỀ CHÚNG MÌNH</p><h2>Chuyến đi đẹp,<br/>kỷ niệm đáng nhớ<span className="accent-dot">.</span></h2><p>TRAVEL mang đến một không gian khám phá những điểm đến Việt Nam, giúp bạn tìm kiếm và lên kế hoạch cho hành trình dễ dàng hơn.</p><button className="text-link" onClick={()=>navigate('tours')}>Tìm hành trình của bạn ↗</button></div><div className="benefits"><article><span className="benefit-icon">⌖</span><div><h3>Đa dạng điểm đến</h3><p>Khám phá biển đảo, thiên nhiên, văn hóa và phố cổ.</p></div></article><article><span className="benefit-icon">◈</span><div><h3>Thông tin rõ ràng</h3><p>So sánh lịch trình, thời gian và chi phí ngay trên website.</p></div></article><article><span className="benefit-icon">✓</span><div><h3>Đặt tour dễ dàng</h3><p>Gửi yêu cầu và theo dõi trạng thái trong mục Đơn của tôi.</p></div></article></div></div></section>
    </main>}
    <footer className="footer"><div className="shell footer-grid"><div><Logo/><p>Khám phá Việt Nam theo cách của bạn.</p><span className="footer-caption">Đi xa hơn, hiểu nhiều hơn.</span></div><div><h3>Khám phá</h3><button onClick={()=>navigate()}>Trang chủ</button><button onClick={()=>{resetFilters();navigate('tours')}}>Tour du lịch</button><button onClick={()=>navigate('about')}>Về TRAVEL</button></div><div><h3>Tiện ích</h3><button onClick={()=>setModal({type:'bookings'})}>Đơn của tôi</button><button onClick={showAdmin}>Quản lý tour</button><button onClick={()=>setModal({type:'credits'})}>Nguồn hình ảnh</button></div><div><h3>Hành trình tiếp theo</h3><p>Chọn điểm đến và lên kế hoạch ngay hôm nay.</p><button className="button primary small" onClick={()=>navigate('tours')}>Khám phá tour ↗</button></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} TRAVEL.</span><span>Website trải nghiệm du lịch</span></div></footer>
    {message&&<div className="toast" role="status">✓ &nbsp;{message}<button className="icon-button" aria-label="Đóng thông báo" onClick={()=>setMessage('')}>×</button></div>}
    {modal?.type==='detail'&&<Detail tour={modal.tour} onClose={()=>setModal(null)} onBook={()=>setModal({type:'book',tour:modal.tour})}/>}
    {modal?.type==='book'&&<BookingForm tour={modal.tour} onClose={()=>setModal(null)} onSubmit={saveBooking}/>}
    {modal?.type==='edit'&&<TourEditor tour={modal.tour} onClose={()=>setModal(null)} onSave={saveTour}/>}
    {modal?.type==='delete'&&<Modal title="Xóa tour du lịch?" onClose={()=>setModal(null)}><p>Bạn có muốn xóa <strong>{modal.tour.name}</strong>? Các đơn đã đặt trước đó vẫn được giữ lại.</p><div className="modal-actions"><button className="button outline" onClick={()=>setModal(null)}>Hủy</button><button className="button danger" onClick={()=>deleteTour(modal.tour)}>Xác nhận xóa</button></div></Modal>}
    {modal?.type==='bookings'&&<Modal title="Đơn đặt tour của tôi" onClose={()=>setModal(null)} wide><Bookings bookings={bookings}/></Modal>}
    {modal?.type==='success'&&<Modal title="Yêu cầu đã được lưu" onClose={()=>setModal(null)}><div className="success-screen"><span className="success-icon">✓</span><h3>Cảm ơn bạn đã lựa chọn TRAVEL!</h3><p>Mã đơn: <strong>{modal.booking.id}</strong></p><p>Trạng thái: Chờ xác nhận</p><p>Đây là đơn đặt tour lưu trên trình duyệt, chưa gửi cho nhà tổ chức tour.</p><button className="button primary full" onClick={()=>setModal({type:'bookings'})}>Xem đơn của tôi</button></div></Modal>}
    {modal?.type==='credits'&&<Modal title="Nguồn hình ảnh" onClose={()=>setModal(null)}><p>Ảnh phong cảnh sử dụng từ Pexels; bạn có thể thay bằng ảnh JPG của mình trong thư mục public/images.</p><ul className="credits">{[['Banner – Valeria Drozdova','https://www.pexels.com/photo/scenic-view-of-ha-long-bay-with-limestone-islands-38116423/'],['Hạ Long – Jordan Coleman','https://www.pexels.com/photo/scenic-view-of-limestone-isles-in-ha-long-bay-35222851/'],['Hội An – Nimit N','https://www.pexels.com/photo/colorful-lanterns-in-historic-h-i-an-vietnam-32045721/'],['Đà Lạt – Nguyên Đoàn','https://www.pexels.com/photo/scenic-view-of-tuyen-lam-lake-in-vietnam-32457295/'],['Phú Quốc – Quang Nguyen Vinh','https://www.pexels.com/photo/green-palm-trees-on-beach-shore-14012627/']].map(([n,u])=><li key={u}><a href={u} target="_blank" rel="noreferrer">{n} ↗</a></li>)}</ul></Modal>}
  </>
}
