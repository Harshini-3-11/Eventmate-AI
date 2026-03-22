import React, { useState, useEffect, useRef } from 'react';
import { bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import './QRPage.css';

function drawQR(ctx, w, h, booking) {
  const isVIP = booking.seatNumber?.includes('VIP');
  const c1 = isVIP ? '#fbbf24' : '#818cf8';
  const cs = 5;
  ctx.fillStyle = '#0a0f1a'; ctx.fillRect(0, 0, w, h);
  let seed = (booking.id || 1) * 1337 + 42;
  const rand = () => { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return (seed >>> 0) / 0xffffffff; };
  ctx.fillStyle = c1;
  for (let r = 0; r < Math.floor(h/cs); r++)
    for (let c = 0; c < Math.floor(w/cs); c++)
      if (rand() < 0.42) ctx.fillRect(c*cs, r*cs, cs-1, cs-1);
  const finder = (x,y) => {
    ctx.fillStyle = c1; ctx.fillRect(x,y,7*cs,7*cs);
    ctx.fillStyle = '#0a0f1a'; ctx.fillRect(x+cs,y+cs,5*cs,5*cs);
    ctx.fillStyle = c1; ctx.fillRect(x+2*cs,y+2*cs,3*cs,3*cs);
  };
  finder(0,0); finder(w-7*cs,0); finder(0,h-7*cs);
  ctx.fillStyle='rgba(10,15,26,.82)'; ctx.fillRect(w/2-34,h/2-14,68,28);
  ctx.fillStyle=c1; ctx.font='bold 8px sans-serif'; ctx.textAlign='center';
  ctx.fillText('#'+booking.id, w/2, h/2+4);
}

function ScanModal({ booking, onClose }) {
  const [phase, setPhase] = useState('idle'); // idle | scanning | done
  const canvasRef = useRef(null);

  const simulate = () => {
    if (!booking) { toast.error('No booking to scan'); return; }
    setPhase('scanning');
    setTimeout(() => {
      setPhase('done');
      setTimeout(() => {
        if (canvasRef.current) drawQR(canvasRef.current.getContext('2d'), 204, 204, booking);
      }, 50);
      toast.success('QR Verified! Entry allowed ✅');
    }, 1800);
  };

  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="scan-box">
        <div className="scan-box-hd">
          <h2>{phase==='done' ? '✅ Entry Verified!' : 'Scan QR Code'}</h2>
          <div className="xbtn" onClick={onClose}>✕</div>
        </div>
        <div className="scan-sub">
          {phase==='done' ? 'QR is valid. Welcome to the event!' : 'Click Scan Now to verify your entry pass'}
        </div>

        <div className="scan-viewfinder">
          <div className="sc tl"/><div className="sc tr"/><div className="sc bl"/><div className="sc br"/>
          {phase !== 'done' && <div className="scan-line" style={phase==='scanning'?{}:{animationPlayState:'paused'}}/>}
          <div className="scan-inner">
            {phase === 'done' ? (
              <canvas ref={canvasRef} width={204} height={204}/>
            ) : (
              <>
                <div style={{fontSize:'2rem',opacity:.3}}>📱</div>
                <div style={{fontSize:'.65rem',color:'var(--muted2)',marginTop:4}}>
                  {phase==='scanning'?'Scanning...':'Ready...'}
                </div>
              </>
            )}
          </div>
          {phase === 'done' && <div className="scan-ok">✅</div>}
        </div>

        {phase === 'done' && booking && (
          <div className="scan-result-box">
            <div className="sr-row"><span className="sr-lbl">Event</span><span className="sr-val">{booking.eventTitle}</span></div>
            <div className="sr-row"><span className="sr-lbl">Seat</span><span className="sr-val">{booking.seatNumber || `${booking.numberOfTickets} seat(s)`}</span></div>
            <div className="sr-row"><span className="sr-lbl">Date</span><span className="sr-val">{booking.eventDate?.split('T')[0]} · {booking.venue}</span></div>
            <div className="sr-row"><span className="sr-lbl">Booking ID</span><span className="sr-val">#{booking.id}</span></div>
            <div className="sr-row"><span className="sr-lbl">Status</span><span className="sr-val" style={{color:'var(--green)'}}>✅ VALID — Entry Allowed</span></div>
          </div>
        )}

        <div className="modal-btns">
          <button className="mbtn mbtn-o" onClick={onClose}>Cancel</button>
          <button className="mbtn mbtn-g" onClick={phase==='done'?onClose:simulate} disabled={phase==='scanning'}>
            {phase==='done' ? 'Done ✓' : phase==='scanning' ? 'Scanning...' : '📷 Scan Now'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function QRPage() {
  const [bookings, setBookings] = useState([]);
  const [selected, setSelected] = useState('');
  const [generated, setGenerated] = useState(null);
  const [history, setHistory] = useState([]);
  const [scanning, setScanning] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    bookingAPI.getMy()
      .then(r => setBookings(r.data.data || []))
      .catch(() => {});
  }, []);

  const generateQR = () => {
    if (!selected) { toast.error('Select a booked event first!'); return; }
    const b = bookings.find(x => String(x.id) === String(selected));
    if (!b) return;
    setGenerated(b);
    if (history.find(h => h.id === b.id)) { toast.success('QR already generated! ✅'); return; }
    setHistory(prev => [b, ...prev]);
    toast.success('QR generated! 📷');
    setTimeout(() => {
      if (canvasRef.current) drawQR(canvasRef.current.getContext('2d'), 196, 196, b);
    }, 50);
  };

  useEffect(() => {
    if (generated && canvasRef.current) {
      drawQR(canvasRef.current.getContext('2d'), 196, 196, generated);
    }
  }, [generated]);

  return (
    <div>
      <div className="qr-section">
        <div className="qr-gen-card">
          <div className="qr-card-title">Generate Entry QR</div>
          <div className={`qr-box${generated?' generated':''}`}>
            {generated ? (
              <canvas ref={canvasRef} width={196} height={196}/>
            ) : (
              <div className="qr-placeholder">📷</div>
            )}
          </div>
          <p className="qr-instructions">
            {generated ? (
              <><strong>{generated.eventTitle}</strong><br/>
                Booking #{generated.id} · {generated.seatNumber || `${generated.numberOfTickets} seat(s)`}
              </>
            ) : 'Select a booked event to generate your QR entry pass'}
          </p>
          <label className="qr-field-label">Select Booked Event</label>
          <select className="qr-select" value={selected} onChange={e=>setSelected(e.target.value)}>
            <option value="">-- Choose a booking --</option>
            {bookings.filter(b=>b.status!=='CANCELLED').map(b => (
              <option key={b.id} value={b.id}>{b.eventTitle} · #{b.id}</option>
            ))}
          </select>
          <button className="qr-btn qr-btn-green" onClick={generateQR}>⚡ Generate QR Code</button>
          <button className="qr-btn qr-btn-accent" onClick={()=>setScanning(true)}>📱 Scan & Verify QR</button>
        </div>

        <div className="qr-gen-card">
          <div className="qr-card-title">QR History</div>
          <div className="qr-hist">
            {history.length === 0 ? (
              <div className="qr-empty">
                <div className="qr-empty-icon">📋</div>
                Book events to generate QR passes
              </div>
            ) : history.map(b => (
              <div className="qr-hist-item" key={b.id}>
                <div className="qr-hi">🎫</div>
                <div className="qr-hist-info">
                  <div className="qr-hist-name">{b.eventTitle}</div>
                  <div className="qr-hist-seat">{b.seatNumber || `${b.numberOfTickets} seat(s)`}</div>
                  <div className="qr-hist-date">Generated today</div>
                </div>
                <span className="event-badge badge-green">Valid</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {scanning && (
        <ScanModal
          booking={generated || bookings[0]}
          onClose={() => setScanning(false)}
        />
      )}
    </div>
  );
}
