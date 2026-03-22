import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, eventAPI } from '../services/api';
import toast from 'react-hot-toast';
import './MyBookingsPage.css';

const STATUS_BADGE = {
  PENDING_APPROVAL: 'badge-yellow',
  APPROVED:         'badge-green',
  UPCOMING:         'badge-blue',
  ONGOING:          'badge-green',
  COMPLETED:        'badge-blue',
  CANCELLED:        'badge-red',
};

export default function AdminEventsPage() {
  const [events,  setEvents]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('ALL');
  const [search,  setSearch]  = useState('');
  const navigate = useNavigate();

  const load = () => {
    adminAPI.getAllEvents()
      .then(r => setEvents(r.data.data || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id, action) => {
    try {
      await adminAPI.approveEvent(id, action);
      toast.success(action === 'approve' ? 'Event approved! ✅' : 'Event rejected');
      load();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try { await eventAPI.delete(id); load(); toast.success('Deleted'); }
    catch(err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const FILTERS = ['ALL','PENDING_APPROVAL','APPROVED','CANCELLED'];

  const filtered = events.filter(e => {
    const matchFilter = filter === 'ALL' || e.status === filter;
    const matchSearch = !search || e.title?.toLowerCase().includes(search.toLowerCase()) || e.venue?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16,flexWrap:'wrap',gap:10}}>
        <div style={{display:'flex',gap:8}}>
          {FILTERS.map(f => (
            <button key={f}
              onClick={()=>setFilter(f)}
              style={{padding:'7px 14px',borderRadius:8,border:'1.5px solid',fontSize:'.78rem',fontWeight:600,cursor:'pointer',fontFamily:'inherit',
                background: filter===f ? 'var(--green)' : 'transparent',
                color: filter===f ? '#fff' : 'var(--muted2)',
                borderColor: filter===f ? 'var(--green)' : 'var(--border)',
              }}>
              {f==='ALL'?`All (${events.length})`:f==='PENDING_APPROVAL'?`⏳ Pending (${events.filter(e=>e.status==='PENDING_APPROVAL').length})`:f==='APPROVED'?`✅ Approved (${events.filter(e=>e.status==='APPROVED').length})`:`❌ Cancelled (${events.filter(e=>e.status==='CANCELLED').length})`}
            </button>
          ))}
        </div>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search events..."
          style={{background:'var(--input)',border:'1.5px solid var(--border)',borderRadius:10,padding:'9px 14px',color:'var(--text)',fontSize:'.85rem',fontFamily:'inherit',outline:'none',width:220}}/>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <div style={{flex:2.5}} className="th">Event</div>
          <div style={{flex:1.5}} className="th">Organizer</div>
          <div style={{flex:1.2}} className="th">Date / Venue</div>
          <div style={{flex:.9}}  className="th">Status</div>
          <div style={{flex:1.8,textAlign:'right'}} className="th">Actions</div>
        </div>
        {filtered.length === 0 ? (
          <div style={{padding:'40px',textAlign:'center',color:'var(--muted2)'}}>No events found</div>
        ) : filtered.map(ev => (
          <div className="table-row" key={ev.id}>
            <div style={{flex:2.5,fontWeight:600,fontSize:'.875rem'}}>{ev.title}</div>
            <div style={{flex:1.5,fontSize:'.8rem',color:'var(--muted2)'}}>{ev.organizerName}</div>
            <div style={{flex:1.2,fontSize:'.78rem',color:'var(--muted2)'}}>{ev.eventDate?.split('T')[0]}<br/>{ev.venue}</div>
            <div style={{flex:.9}}>
              <span className={`event-badge ${STATUS_BADGE[ev.status]||'badge-blue'}`}>
                {ev.status?.replace('_',' ')}
              </span>
            </div>
            <div style={{flex:1.8,display:'flex',justifyContent:'flex-end',gap:6,flexWrap:'wrap'}}>
              <button className="btn-sm btn-sm-outline" style={{fontSize:'.7rem',padding:'4px 9px'}}
                onClick={()=>navigate(`/events/${ev.id}`)}>View</button>
              {ev.status === 'PENDING_APPROVAL' && (<>
                <button style={{padding:'4px 9px',background:'rgba(34,197,94,.15)',color:'var(--green)',border:'1px solid rgba(34,197,94,.3)',borderRadius:7,cursor:'pointer',fontSize:'.7rem',fontWeight:700,fontFamily:'inherit'}}
                  onClick={()=>handleApprove(ev.id,'approve')}>✅ Approve</button>
                <button style={{padding:'4px 9px',background:'rgba(239,68,68,.12)',color:'var(--red)',border:'1px solid rgba(239,68,68,.25)',borderRadius:7,cursor:'pointer',fontSize:'.7rem',fontWeight:700,fontFamily:'inherit'}}
                  onClick={()=>handleApprove(ev.id,'reject')}>❌ Reject</button>
              </>)}
              <button style={{padding:'4px 9px',background:'rgba(239,68,68,.12)',color:'var(--red)',border:'1px solid rgba(239,68,68,.25)',borderRadius:7,cursor:'pointer',fontSize:'.7rem',fontFamily:'inherit'}}
                onClick={()=>del(ev.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
