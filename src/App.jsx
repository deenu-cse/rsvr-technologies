import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ticketApi } from './api';
import './interactive.css';
import './workspace.css';

const filters = ['All tickets', 'Open', 'In progress', 'Resolved'];
const statusClass = { Open: 'open', 'In progress': 'progress', Resolved: 'resolved' };
const portfolio = 'https://deendayal-gamma.vercel.app';

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    inbox: <><path d="M4 4h16l1 11h-5l-2 3h-4l-2-3H3L4 4Z"/><path d="M3 15h5l2 3h4l2-3h5"/><path d="M9 9h6"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>, chevron: <path d="m9 18 6-6-6-6"/>, down: <path d="m7 10 5 5 5-5"/>,
    plus: <><path d="M12 5v14"/><path d="M5 12h14"/></>, clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>, alert: <><circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/></>,
    spark: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>, arrow: <><path d="M7 17 17 7"/><path d="M7 7h10v10"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/></>,
    code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

const initialActivity = [
  { id: 'a-103', ticket: 103, title: 'Duplicate confirmation email', detail: 'Ticket resolved', actor: 'Deendayal', time: 'Yesterday', kind: 'resolved' },
  { id: 'a-102', ticket: 102, title: 'Update billing contact', detail: 'Moved to In progress', actor: 'Deendayal', time: '48 min ago', kind: 'progress' },
  { id: 'a-101', ticket: 101, title: 'Invoice PDF fails to download', detail: 'New ticket received', actor: 'Olivia Chen', time: '12 min ago', kind: 'open' },
];

function App() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState('inbox');
  const [filter, setFilter] = useState('All tickets');
  const [search, setSearch] = useState('');
  const [sortNewest, setSortNewest] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [drafts, setDrafts] = useState({});
  const [activity, setActivity] = useState(initialActivity);
  const [notice, setNotice] = useState('');
  const [menu, setMenu] = useState('');
  const [modal, setModal] = useState('');
  const [activeTicket, setActiveTicket] = useState(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const searchInput = useRef(null);

  useEffect(() => {
    let active = true;
    ticketApi.list().then((data) => { if (active) setTickets(data); })
      .catch(() => { if (active) setNotice('Tickets could not be loaded. Refresh to try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!modal) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') { setModal(''); setCreateError(''); } };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal]);

  useEffect(() => {
    const onShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (page !== 'inbox') setPage('inbox');
        window.setTimeout(() => searchInput.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [page]);

  const counts = useMemo(() => ({
    'All tickets': tickets.length,
    Open: tickets.filter((ticket) => ticket.status === 'Open').length,
    'In progress': tickets.filter((ticket) => ticket.status === 'In progress').length,
    Resolved: tickets.filter((ticket) => ticket.status === 'Resolved').length,
  }), [tickets]);

  const visibleTickets = useMemo(() => tickets.filter((ticket) =>
    (filter === 'All tickets' || ticket.status === filter) &&
    `${ticket.title} ${ticket.customer} ${ticket.id}`.toLowerCase().includes(search.toLowerCase().trim()),
  ).sort((a, b) => sortNewest ? (b.updatedAt || b.id) - (a.updatedAt || a.id) : (a.updatedAt || a.id) - (b.updatedAt || b.id)), [tickets, filter, search, sortNewest]);

  function goTo(nextPage) { setPage(nextPage); setMenu(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function showToast(message) { setNotice(message); window.setTimeout(() => setNotice(''), 3500); }

  async function saveStatus(ticket) {
    const status = drafts[ticket.id];
    if (!status || status === ticket.status || savingId !== null) return;
    setSavingId(ticket.id);
    setErrors((current) => ({ ...current, [ticket.id]: '' }));
    try {
      const updated = await ticketApi.updateStatus(ticket.id, status);
      setTickets((current) => current.map((item) => item.id === ticket.id ? updated : item));
      setDrafts((current) => ({ ...current, [ticket.id]: '' }));
      setActivity((current) => [{ id: `a-${Date.now()}`, ticket: ticket.id, title: ticket.title, detail: `Moved to ${status}`, actor: 'Deendayal', time: 'Just now', kind: statusClass[status] }, ...current]);
      showToast(`Ticket #${ticket.id} moved to ${status}.`);
    } catch (error) {
      setErrors((current) => ({ ...current, [ticket.id]: error.message }));
    } finally { setSavingId(null); }
  }

  async function createTicket(event) {
    event.preventDefault();
    setCreating(true);
    setCreateError('');
    const form = new FormData(event.currentTarget);
    const input = {
      title: String(form.get('title') || '').trim(),
      customer: String(form.get('customer') || '').trim(),
      email: String(form.get('email') || '').trim(),
      category: String(form.get('category') || 'General'),
      priority: String(form.get('priority') || 'Normal'),
    };
    try {
      const ticket = await ticketApi.create(input);
      setTickets((current) => [ticket, ...current]);
      setActivity((current) => [{ id: `a-${Date.now()}`, ticket: ticket.id, title: ticket.title, detail: 'Ticket created', actor: 'Deendayal', time: 'Just now', kind: 'open' }, ...current]);
      setFilter('All tickets'); setSearch(''); setSortNewest(true); setModal('');
      showToast(`Ticket #${ticket.id} created.`);
    } catch { setCreateError('We could not create the ticket. Please try again.'); }
    finally { setCreating(false); }
  }

  function openTicket(ticket) { setActiveTicket(ticket); setModal('ticket'); }
  function ProfileMenu() { return <div className="action-menu" role="menu"><button role="menuitem" onClick={() => goTo('profile')}><Icon name="user" size={16}/> About Deendayal</button><button role="menuitem" onClick={() => { setMenu(''); setModal('settings'); }}><Icon name="spark" size={16}/> Account preferences</button><a role="menuitem" href="mailto:vdeendayal866@gmail.com"><Icon name="mail" size={16}/> Contact</a></div>; }

  return (
    <div className="app-shell" onClick={() => menu && setMenu('')}>
      <aside className="sidebar">
        <button className="brand" onClick={() => goTo('inbox')} aria-label="Resolve inbox"><span className="brand-mark"><Icon name="inbox" size={20}/></span><span>resolve<span className="brand-period">.</span></span></button>
        <div className="workspace-label">WORKSPACE</div>
        <div className="menu-anchor"><button className="workspace-switch" aria-expanded={menu === 'workspace'} onClick={(event) => { event.stopPropagation(); setMenu(menu === 'workspace' ? '' : 'workspace'); }}><span className="workspace-avatar">R</span><span className="workspace-copy"><strong>Riverstone Studio</strong><small>Free workspace</small></span><Icon name="down" size={15}/></button>
          {menu === 'workspace' && <div className="action-menu workspace-menu" role="menu"><span className="menu-heading">YOUR WORKSPACE</span><div className="workspace-option"><span className="workspace-avatar">R</span><span><strong>Riverstone Studio</strong><small>Current workspace</small></span><Icon name="check" size={15}/></div><button role="menuitem" onClick={() => { setMenu(''); setModal('workspace'); }}><Icon name="globe" size={16}/> Workspace details</button></div>}
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={`nav-item ${page === 'inbox' ? 'active' : ''}`} onClick={() => goTo('inbox')}><Icon name="inbox"/><span>Inbox</span><span className="nav-count">{tickets.length}</span></button>
          <button className={`nav-item ${page === 'activity' ? 'active' : ''}`} onClick={() => goTo('activity')}><Icon name="clock"/><span>Activity</span></button>
          <button className={`nav-item ${page === 'profile' ? 'active' : ''}`} onClick={() => goTo('profile')}><Icon name="user"/><span>About developer</span></button>
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Icon name="spark" size={17}/></div><strong>Need a hand?</strong><p>Questions about this demo?</p><a href="mailto:vdeendayal866@gmail.com">Contact Deendayal <Icon name="arrow" size={13}/></a></div>
          <div className="menu-anchor"><button className="profile" aria-expanded={menu === 'profile'} onClick={(event) => { event.stopPropagation(); setMenu(menu === 'profile' ? '' : 'profile'); }}><span className="profile-avatar">DV</span><span className="profile-copy"><strong>Deendayal Verma</strong><small>Developer</small></span><Icon name="menu" size={17}/></button>{menu === 'profile' && <ProfileMenu/>}</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="crumb"><span>Workspace</span><Icon name="chevron" size={14}/><strong>{page === 'inbox' ? 'Inbox' : page === 'activity' ? 'Activity' : 'About Deendayal'}</strong></div><div className="topbar-right"><span className="online-dot"/><span className="online-label">All systems operational</span><span className="top-divider"/><div className="menu-anchor"><button className="avatar-mini" aria-label="Open profile menu" aria-expanded={menu === 'profile-top'} onClick={(event) => { event.stopPropagation(); setMenu(menu === 'profile-top' ? '' : 'profile-top'); }}>DV</button>{menu === 'profile-top' && <ProfileMenu/>}</div></div></header>
        <div className={`content-wrap ${page === 'profile' ? 'profile-content' : ''}`}>
          {page === 'inbox' && <>
            <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> SUPPORT CENTER</div><h1>Your inbox</h1><p className="page-subtitle">A clear view of every conversation that needs you.</p></div><button className="new-ticket" onClick={() => { setCreateError(''); setModal('new-ticket'); }}><Icon name="plus" size={17}/> New ticket</button></section>
            <section className="stat-grid" aria-label="Ticket overview">
              <article className="stat-card"><div className="stat-top"><span className="stat-label">Total tickets</span><span className="stat-icon blue"><Icon name="inbox" size={17}/></span></div><div className="stat-value">{loading ? '...' : tickets.length.toString().padStart(2, '0')}</div><div className="stat-foot"><span className="stat-note">Across all statuses</span></div></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-label">Awaiting response</span><span className="stat-icon amber"><Icon name="clock" size={17}/></span></div><div className="stat-value">{loading ? '...' : counts.Open.toString().padStart(2, '0')}</div><div className="stat-foot"><span className="tiny-dot amber-dot"/> <span className="stat-note">Needs your attention</span></div></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-label">In progress</span><span className="stat-icon violet"><Icon name="spark" size={17}/></span></div><div className="stat-value">{loading ? '...' : counts['In progress'].toString().padStart(2, '0')}</div><div className="stat-foot"><span className="stat-note">Being worked on</span></div></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-label">Resolved</span><span className="stat-icon green"><Icon name="check" size={17}/></span></div><div className="stat-value">{loading ? '...' : counts.Resolved.toString().padStart(2, '0')}</div><div className="stat-foot"><span className="stat-note">Successfully closed</span></div></article>
            </section>
            <section className="ticket-panel" aria-labelledby="ticket-heading">
              <div className="panel-heading"><div><div className="panel-title-row"><h2 id="ticket-heading">All tickets</h2><span className="total-pill">{loading ? '...' : visibleTickets.length}</span></div><p>Stay on top of your customer conversations.</p></div><div className="panel-actions"><label className="search-box"><Icon name="search" size={17}/><input ref={searchInput} type="search" placeholder="Search tickets..." aria-label="Search tickets" value={search} onChange={(event) => setSearch(event.target.value)}/><kbd>Ctrl K</kbd></label><button className="sort-button" onClick={() => setSortNewest((current) => !current)} aria-label={`Sort ${sortNewest ? 'oldest' : 'latest'} first`}><span>{sortNewest ? 'Latest' : 'Oldest'}</span><Icon name="down" size={14}/></button></div></div>
              <div className="filter-row" role="group" aria-label="Filter tickets by status">{filters.map((item) => <button key={item} className={`filter-tab ${filter === item ? 'selected' : ''}`} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}<span className="filter-count">{loading ? '-' : counts[item]}</span></button>)}</div>
              <div className="table-wrap"><table><thead><tr><th className="ticket-col">TICKET</th><th>CUSTOMER</th><th>PRIORITY</th><th>STATUS</th><th>UPDATED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
                {loading ? <tr><td colSpan="6"><div className="loading-state"><span className="spinner"/><span>Loading your tickets...</span></div></td></tr> : visibleTickets.length === 0 ? <tr><td colSpan="6"><div className="empty-state"><span className="empty-icon"><Icon name="search" size={21}/></span><strong>No tickets found</strong><span>{search ? 'Try a different search term.' : `There are no ${filter.toLowerCase()} tickets right now.`}</span><button onClick={() => { setFilter('All tickets'); setSearch(''); }}>Show all tickets</button></div></td></tr> : visibleTickets.map((ticket) => <tr key={ticket.id}>
                  <td><button className="ticket-open" onClick={() => openTicket(ticket)}><span className="ticket-id">#{ticket.id}</span><span className="ticket-title">{ticket.title}</span><span className="ticket-category">{ticket.category}</span></button></td>
                  <td><div className="customer-cell"><span className={`customer-avatar ${ticket.color}`}>{ticket.initials}</span><span className="customer-copy"><strong>{ticket.customer}</strong><small>{ticket.email}</small></span></div></td>
                  <td><span className={`priority ${ticket.priority === 'High' ? 'priority-high' : 'priority-normal'}`}><span/> {ticket.priority}</span></td>
                  <td><div className="status-cell"><span className={`status-pill ${statusClass[ticket.status]}`}><span className="status-dot"/>{ticket.status}</span>{drafts[ticket.id] && drafts[ticket.id] !== ticket.status && <span className="unsaved-hint">Unsaved</span>}</div>
                    <div className="status-editor"><label className="sr-only" htmlFor={`status-${ticket.id}`}>Change status for ticket {ticket.id}</label><select id={`status-${ticket.id}`} value={drafts[ticket.id] || ticket.status} onChange={(event) => { setDrafts((current) => ({ ...current, [ticket.id]: event.target.value })); setErrors((current) => ({ ...current, [ticket.id]: '' })); }} disabled={savingId !== null} aria-describedby={errors[ticket.id] ? `error-${ticket.id}` : undefined}><option>Open</option><option>In progress</option><option>Resolved</option></select><button className="save-button" disabled={!drafts[ticket.id] || drafts[ticket.id] === ticket.status || savingId !== null} onClick={() => saveStatus(ticket)}>{savingId === ticket.id ? 'Saving...' : errors[ticket.id] ? 'Retry save' : 'Save'}</button></div>
                    {errors[ticket.id] && <div className="save-error" id={`error-${ticket.id}`} role="alert"><Icon name="alert" size={14}/><span>{errors[ticket.id]}</span></div>}
                  </td>
                  <td><span className="updated"><Icon name="clock" size={14}/>{ticket.updated}</span></td><td><button className="row-menu" aria-label={`Open ticket ${ticket.id}`} onClick={() => openTicket(ticket)}>...</button></td>
                </tr>)}
              </tbody></table></div>
              <div className="panel-footer"><span>Showing <strong>{loading ? '-' : visibleTickets.length}</strong> of <strong>{loading ? '-' : tickets.length}</strong> tickets</span><div className="pagination"><button disabled aria-label="Previous page">&lt;</button><button className="page-current" aria-current="page">1</button><button disabled aria-label="Next page">&gt;</button></div></div>
            </section>
          </>}

          {page === 'activity' && <section className="inner-page"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> WORKSPACE</div><h1>Activity</h1><p className="page-subtitle">A running history of what is happening in your inbox.</p></div><button className="soft-button" onClick={() => goTo('inbox')}><Icon name="inbox" size={16}/> Back to inbox</button></div><div className="activity-card"><div className="activity-card-head"><div><h2>Recent activity</h2><p>Updates from tickets and your support team.</p></div><span className="total-pill">{activity.length} events</span></div>{activity.length ? <div className="activity-list">{activity.map((item) => <article className="activity-item" key={item.id}><span className={`activity-icon ${item.kind}`}><Icon name={item.kind === 'resolved' ? 'check' : item.kind === 'open' ? 'plus' : 'clock'} size={16}/></span><div className="activity-copy"><strong>{item.detail}</strong><p><button onClick={() => { const ticket = tickets.find((entry) => entry.id === item.ticket); if (ticket) openTicket(ticket); }}>{item.title}</button> <span>by {item.actor}</span></p></div><time>{item.time}</time></article>)}</div> : <div className="empty-state"><strong>No activity yet</strong><span>Updates will appear here as you work.</span></div>}</div></section>}

          {page === 'profile' && <section className="inner-page developer-page"><div className="profile-hero"><div className="profile-hero-top"><div className="developer-avatar">DV</div><div className="developer-intro"><div className="eyebrow"><span className="eyebrow-dot"/> DEVELOPER PROFILE</div><h1>Deendayal Verma</h1><p>Full Stack Developer · Haridwar, India</p><div className="hero-tags"><span>React</span><span>Next.js</span><span>Node.js</span><span>TypeScript</span></div></div><a className="portfolio-button" href={portfolio} target="_blank" rel="noreferrer">Visit portfolio <Icon name="arrow" size={15}/></a></div><p className="profile-summary">I build full stack products from idea to production, from customer facing apps and booking platforms to secure government systems. I enjoy owning the whole journey: product engineering, integrations, security, and deployment.</p><div className="profile-links"><a href={portfolio} target="_blank" rel="noreferrer"><Icon name="globe" size={15}/> deendayal-gamma.vercel.app <Icon name="arrow" size={12}/></a><a href="https://github.com/deenu-cse" target="_blank" rel="noreferrer">GitHub <Icon name="arrow" size={12}/></a><a href="https://www.linkedin.com/in/deendayal-verma" target="_blank" rel="noreferrer">LinkedIn <Icon name="arrow" size={12}/></a><a href="mailto:vdeendayal866@gmail.com"><Icon name="mail" size={15}/> Email</a></div></div>
            <div className="profile-metrics"><article><strong>600+</strong><span>real bookings</span></article><article><strong>620+</strong><span>travelers served</span></article><article><strong>15+</strong><span>partner hotels</span></article><article><strong>8.1</strong><span>B.Tech CGPA / 10</span></article></div>
            <div className="profile-columns"><div className="profile-main-col"><section className="profile-card"><div className="section-heading"><span className="section-icon"><Icon name="briefcase" size={17}/></span><div><h2>Selected work</h2><p>Products and projects from internships and client work.</p></div></div><article className="work-item"><div className="work-mark gov">UK</div><div className="work-content"><div className="work-title-line"><h3>SARRA · Government of Uttarakhand</h3><a href="https://sarra.uk.gov.in" target="_blank" rel="noreferrer">Live portal <Icon name="arrow" size={12}/></a></div><p>Built and deployed the Spring & River Rejuvenation Authority portal for the state Watershed Management Directorate. Delivered CERT-In audit remediation and deployment on ITDA government infrastructure.</p><div className="work-tags"><span>Next.js</span><span>Node.js</span><span>MongoDB</span><span>Security & deployment</span></div></div></article><article className="work-item"><div className="work-mark travel">Y</div><div className="work-content"><div className="work-title-line"><h3>YatriMap · TouristGo</h3><a href="https://yatrimap.com" target="_blank" rel="noreferrer">YatriMap <Icon name="arrow" size={12}/></a></div><p>Built a travel booking platform and three partner dashboards. Live at 15+ hotels and 12+ adventure companies, with 600+ bookings and 620+ travelers. Integrated verified Razorpay payments, WhatsApp confirmations, PDF tickets, and real time availability.</p><div className="work-tags"><span>3 dashboards</span><span>Razorpay</span><span>WhatsApp</span><span>Live product</span></div></div></article><article className="work-item"><div className="work-mark community">H</div><div className="work-content"><div className="work-title-line"><h3>HackByte CodeX</h3><a href="https://github.com/deenu-cse" target="_blank" rel="noreferrer">GitHub <Icon name="arrow" size={12}/></a></div><p>Founded a student technology community and platform that has onboarded 50+ colleges, with active leads at three institutions.</p><div className="work-tags"><span>Community</span><span>Open source</span><span>50+ colleges</span></div></div></article><article className="work-item last"><div className="work-mark client"><Icon name="code" size={17}/></div><div className="work-content"><div className="work-title-line"><h3>Freelance product work</h3><a href={portfolio} target="_blank" rel="noreferrer">More work <Icon name="arrow" size={12}/></a></div><p>Shipped client projects across e-commerce, education, events, healthcare, and content: Suryasangam, Luggage Lux, MediMeal, Trisco, and Vedic Pedia.</p><div className="work-tags"><span>4+ client projects</span><span>Production apps</span></div></div></article></section>
                <section className="profile-card education-card"><div className="section-heading"><span className="section-icon"><Icon name="globe" size={17}/></span><div><h2>Education</h2><p>Gurukul Kangri Vishwavidyalaya · Haridwar</p></div></div><div className="education-row"><strong>B.Tech, Computer Science & Engineering</strong><span>2023 — 2027</span><small>CGPA 8.1 / 10</small></div></section></div>
              <aside className="profile-side-col"><section className="profile-card skills-card"><div className="section-heading"><span className="section-icon"><Icon name="code" size={17}/></span><div><h2>Skills & tools</h2><p>Technologies from the resume.</p></div></div><h3>Frontend</h3><div className="skill-list">{['React.js','Next.js','TypeScript','Tailwind CSS','Redux Toolkit','Zustand','Framer Motion','Figma'].map((skill) => <span key={skill}>{skill}</span>)}</div><h3>Backend & data</h3><div className="skill-list">{['Node.js','Express.js','REST APIs','WebSockets','MongoDB','Redis','JWT','Webhooks'].map((skill) => <span key={skill}>{skill}</span>)}</div><h3>Cloud & security</h3><div className="skill-list">{['Vercel','GitHub','IIS / PM2','Cloudflare','CERT-In VAPT','OWASP'].map((skill) => <span key={skill}>{skill}</span>)}</div></section><section className="profile-card looking-card"><span className="looking-icon"><Icon name="spark" size={17}/></span><h2>Let's build something.</h2><p>Open to building thoughtful products and taking ideas all the way to production.</p><a className="contact-button" href="mailto:vdeendayal866@gmail.com">Get in touch <Icon name="arrow" size={14}/></a></section></aside></div>
          </section>}
          <footer className="page-footer"><span>Resolve Support · Product demo</span><span><a href={portfolio} target="_blank" rel="noreferrer">Deendayal's portfolio <Icon name="arrow" size={11}/></a><span className="footer-live"><i/> All systems normal</span></span></footer>
        </div>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setModal(''); setCreateError(''); } }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header"><div><span className="modal-kicker">{modal === 'new-ticket' ? 'INBOX' : modal === 'ticket' ? `TICKET #${activeTicket?.id}` : 'WORKSPACE'}</span><h2 id="modal-title">{modal === 'new-ticket' ? 'Create a ticket' : modal === 'ticket' ? activeTicket?.title : modal === 'settings' ? 'Account preferences' : 'Riverstone Studio'}</h2></div><button className="modal-close" aria-label="Close dialog" onClick={() => { setModal(''); setCreateError(''); }}>×</button></div>
        {modal === 'new-ticket' && <form className="ticket-form" onSubmit={createTicket}><p className="modal-description">Add a customer conversation to your inbox. It will start in Open status.</p><label>Subject<input name="title" required maxLength="120" placeholder="What does the customer need help with?" autoFocus/></label><div className="form-two-col"><label>Customer name<input name="customer" required placeholder="e.g. Alex Morgan"/></label><label>Email address<input name="email" type="email" required placeholder="alex@example.com"/></label></div><div className="form-two-col"><label>Category<select name="category"><option>General</option><option>Billing</option><option>Account</option><option>Technical</option><option>Delivery</option></select></label><label>Priority<select name="priority"><option>Normal</option><option>High</option></select></label></div>{createError && <p className="form-error" role="alert">{createError}</p>}<div className="modal-actions"><button type="button" className="soft-button" onClick={() => setModal('')}>Cancel</button><button className="new-ticket" disabled={creating}>{creating ? 'Creating...' : <><Icon name="plus" size={16}/> Create ticket</>}</button></div></form>}
        {modal === 'ticket' && activeTicket && <div className="ticket-detail"><div className="detail-status"><span className={`status-pill ${statusClass[activeTicket.status]}`}><span className="status-dot"/>{activeTicket.status}</span><span className={`priority ${activeTicket.priority === 'High' ? 'priority-high' : 'priority-normal'}`}><span/> {activeTicket.priority} priority</span></div><div className="detail-customer"><span className={`customer-avatar ${activeTicket.color}`}>{activeTicket.initials}</span><div><strong>{activeTicket.customer}</strong><a href={`mailto:${activeTicket.email}`}>{activeTicket.email}</a></div></div><div className="detail-field"><span>Category</span><strong>{activeTicket.category}</strong></div><div className="detail-field"><span>Last updated</span><strong>{activeTicket.updated}</strong></div><div className="modal-actions"><button className="soft-button" onClick={() => setModal('')}>Close</button><button className="new-ticket" onClick={() => { setModal(''); setPage('inbox'); showToast('Use the status menu in the ticket list to update this ticket.'); }}>Manage in inbox <Icon name="arrow" size={14}/></button></div></div>}
        {modal === 'settings' && <div className="info-modal"><p className="modal-description">Your profile and project details are available in the developer page.</p><div className="setting-row"><span><strong>Signed in as</strong><small>Demo workspace member</small></span><span className="setting-value">Deendayal</span></div><div className="setting-row"><span><strong>Notifications</strong><small>Activity updates in this demo</small></span><span className="setting-value setting-on">Enabled</span></div><button className="new-ticket" onClick={() => { setModal(''); goTo('profile'); }}>Open developer profile <Icon name="arrow" size={14}/></button></div>}
        {modal === 'workspace' && <div className="info-modal"><p className="modal-description">This demo workspace keeps your support tickets together in one simple inbox.</p><div className="setting-row"><span><strong>Workspace</strong><small>Current team space</small></span><span className="setting-value">Riverstone Studio</span></div><div className="setting-row"><span><strong>Members</strong><small>Support team</small></span><span className="setting-value">1 member</span></div><div className="setting-row"><span><strong>Tickets</strong><small>Current inbox</small></span><span className="setting-value">{tickets.length}</span></div></div>}
      </section></div>}
      <div className="sr-only" role="status" aria-live="polite">{notice}</div>{notice && <button className="toast" onClick={() => setNotice('')}><span className="toast-check"><Icon name="check" size={15}/></span>{notice}<span className="toast-close">×</span></button>}
    </div>
  );
}

export default App;
