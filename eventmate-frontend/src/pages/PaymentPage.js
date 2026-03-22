import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingAPI, paymentAPI } from '../services/api';
import toast from 'react-hot-toast';
import './PaymentPage.css';

export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking,  setBooking]  = useState(null);
  const [qrData,   setQrData]   = useState(null);
  const [method,   setMethod]   = useState('UPI');
  const [loading,  setLoading]  = useState(true);
  const [paying,   setPaying]   = useState(false);
  const [step,     setStep]     = useState(1);  // 1=method, 2=result

  useEffect(() => {
    bookingAPI.getById(bookingId)
      .then(r => { setBooking(r.data.data); return paymentAPI.getQR(bookingId); })
      .then(r => setQrData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [bookingId]);

  const pay = async () => {
    setPaying(true);
    try {
      await paymentAPI.process({ bookingId: parseInt(bookingId), method });
      toast.success('Payment successful! 🎉');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally { setPaying(false); }
  };

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div style={{maxWidth:480}}>
      <div className="section-card">
        {step === 1 && (
          <>
            <div style={{textAlign:'center',marginBottom:22}}>
              <div style={{fontSize:'2.5rem',marginBottom:8}}>💳</div>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.2rem',fontWeight:800}}>Complete Payment</div>
              <div style={{color:'var(--muted2)',fontSize:'.875rem',marginTop:4}}>{booking?.eventTitle}</div>
            </div>

            {/* QR Code */}
            {qrData?.paymentQrBase64 && (
              <div style={{textAlign:'center',marginBottom:20}}>
                <div style={{background:'#fff',borderRadius:12,padding:12,display:'inline-block',marginBottom:8}}>
                  <img src={`data:image/png;base64,${qrData.paymentQrBase64}`} alt="UPI QR" style={{width:160,height:160,display:'block'}} />
                </div>
                <p style={{fontSize:'.78rem',color:'var(--muted2)'}}>Scan to pay via UPI</p>
              </div>
            )}

            {/* Booking summary */}
            <div style={{background:'var(--card2)',border:'1px solid var(--border)',borderRadius:12,padding:16,marginBottom:20}}>
              {[
                ['Event',   booking?.eventTitle],
                ['Seat',    booking?.seatNumber],
                ['Amount',  `₹${qrData?.amount || '—'}`],
                ['Booking', '#' + bookingId],
              ].map(([l,v]) => (
                <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--border)',fontSize:'.84rem'}}>
                  <span style={{color:'var(--muted2)'}}>{l}</span>
                  <span style={{fontWeight:600,color:l==='Amount'?'var(--green)':undefined}}>{v}</span>
                </div>
              )).slice(0,-1).concat(
                <div key="amount" style={{display:'flex',justifyContent:'space-between',padding:'6px 0',fontSize:'.84rem'}}>
                  <span style={{color:'var(--muted2)'}}>Amount</span>
                  <span style={{fontWeight:800,color:'var(--green)',fontFamily:"'Syne',sans-serif"}}>₹{qrData?.amount || '—'}</span>
                </div>
              )}
            </div>

            {/* Method */}
            <div style={{marginBottom:20}}>
              <div style={{fontSize:'.72rem',fontWeight:700,color:'var(--muted2)',textTransform:'uppercase',letterSpacing:'.08em',marginBottom:10}}>Payment Method</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
                {['UPI','CARD','WALLET'].map(m => (
                  <button key={m}
                    className={`method-btn${method===m?' active':''}`}
                    onClick={() => setMethod(m)}>
                    {m==='UPI'?'📱':m==='CARD'?'💳':'👛'}<br/>{m}
                  </button>
                ))}
              </div>
            </div>

            <button className="auth-btn" onClick={pay} disabled={paying} style={{margin:0}}>
              {paying ? 'Processing...' : `Pay ₹${qrData?.amount || ''}`}
            </button>
          </>
        )}

        {step === 2 && (
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:'4rem',marginBottom:14,animation:'bounce .5s ease'}}>🎉</div>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:'1.3rem',fontWeight:800,color:'var(--green)',marginBottom:6}}>Booking Confirmed!</div>
            <div style={{color:'var(--muted2)',marginBottom:22,fontSize:'.875rem'}}>Your seat is reserved. Check QR passes for entry.</div>
            <div style={{display:'flex',gap:10}}>
              <button className="auth-btn" style={{flex:1,background:'transparent',color:'var(--muted2)',border:'1px solid var(--border)',margin:0}} onClick={() => navigate('/my-bookings')}>My Bookings</button>
              <button className="auth-btn" style={{flex:1,margin:0}} onClick={() => navigate('/qr')}>Get QR Pass 📷</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
