import React, { useEffect, useState } from 'react';
import { paymentsAPI } from '../services/api';
import { toast } from 'react-toastify';

export default function PaymentPanel() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '', expiry: '', cvv: '', name: '',
  });

  useEffect(() => {
    paymentsAPI.list()
      .then((r) => {
        setPayments(r.data.results || r.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const set = (k, v) => setCardDetails((p) => ({ ...p, [k]: v }));

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv) {
      toast.error('Please fill all card details.');
      return;
    }
    setPaying(true);
    try {
      const res = await paymentsAPI.createIntent({
        payment_type: 'registration_fee',
      });
      if (res.data.success) {
        toast.success('✅ Payment Successful!');
        toast.info('📧 Confirmation email sent!');
        setShowForm(false);
        setCardDetails({ number: '', expiry: '', cvv: '', name: '' });
        const updated = await paymentsAPI.list();
        setPayments(updated.data.results || updated.data);
      }
    } catch (err) {
      toast.error('Payment failed. Try again.');
    }
    setPaying(false);
  };

  const STATUS_COLORS = {
    pending: '#FFB74D',
    completed: '#81C784',
    failed: '#EF5350',
    processing: '#4FC3F7',
    refunded: '#90A4AE',
  };

  return (
    <div style={s.container}>
      <h2 style={s.pageTitle}>💳 Payments</h2>

      {/* Fee Card */}
      <div style={s.feeCard}>
        <div style={s.feeCardBg1} />
        <div style={s.feeCardBg2} />
        <div style={s.feeContent}>
          <div>
            <h3 style={s.feeTitle}>📋 Conference Registration Fee</h3>
            <p style={s.feeSub}>Pay to activate your paper submission</p>
            <div style={s.feeAmount}>
              $50.00 <span style={s.feeCurrency}>USD</span>
            </div>
            <div style={s.feeFeatures}>
              {[
                '✅ Paper submission activation',
                '✅ Conference attendance',
                '✅ Certificate of presentation',
                '✅ Access to all proceedings',
                '✅ Networking sessions',
              ].map((f) => (
                <div key={f} style={s.featureItem}>{f}</div>
              ))}
            </div>
          </div>
          <div style={s.feeRight}>
            <div style={s.stripeBox}>
              <div style={s.stripeLogo}>💳 SECURE PAY</div>
              <div style={s.stripeText}>Demo Payment Mode</div>
            </div>
            <button
              style={s.payBtn}
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? '✕ Cancel' : '💳 Pay Now'}
            </button>
            <p style={s.secureText}>🔒 256-bit SSL Encryption</p>
          </div>
        </div>

        {/* Payment Form */}
        {showForm && (
          <form onSubmit={handlePayment} style={s.payForm}>
            <div style={s.formTitle}>💳 Enter Card Details</div>

            {/* Card Preview */}
            <div style={s.cardPreviewInner}>
              <div style={s.cardChip}>💳</div>
              <div style={s.cardNumber}>
                {cardDetails.number || '•••• •••• •••• ••••'}
              </div>
              <div style={s.cardBottom}>
                <div>
                  <div style={s.cardLabel}>CARD HOLDER</div>
                  <div style={s.cardValue}>
                    {cardDetails.name || 'YOUR NAME'}
                  </div>
                </div>
                <div>
                  <div style={s.cardLabel}>EXPIRES</div>
                  <div style={s.cardValue}>
                    {cardDetails.expiry || 'MM/YY'}
                  </div>
                </div>
              </div>
            </div>

            <div style={s.formGrid}>
              <div style={s.formGroup}>
                <label style={s.formLabel}>Card Holder Name</label>
                <input
                  style={s.formInput}
                  placeholder="Sneha Malviya"
                  value={cardDetails.name}
                  onChange={(e) => set('name', e.target.value)}
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.formLabel}>Card Number</label>
                <input
                  style={s.formInput}
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  value={cardDetails.number}
                  onChange={(e) => {
                    const val = e.target.value
                      .replace(/\D/g, '')
                      .replace(/(.{4})/g, '$1 ')
                      .trim();
                    set('number', val);
                  }}
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.formLabel}>Expiry Date</label>
                <input
                  style={s.formInput}
                  placeholder="MM/YY"
                  maxLength={5}
                  value={cardDetails.expiry}
                  onChange={(e) => {
                    const val = e.target.value
                      .replace(/\D/g, '')
                      .replace(/(\d{2})(\d)/, '$1/$2');
                    set('expiry', val);
                  }}
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.formLabel}>CVV</label>
                <input
                  style={s.formInput}
                  placeholder="123"
                  maxLength={3}
                  type="password"
                  value={cardDetails.cvv}
                  onChange={(e) => set('cvv', e.target.value)}
                />
              </div>
            </div>

            <div style={s.testNote}>
              💡 Test Card: 4242 4242 4242 4242 | Expiry: 12/26 | CVV: 123
            </div>

            <button
              type="submit"
              style={s.submitPayBtn}
              disabled={paying}
            >
              {paying ? '⏳ Processing...' : '🔒 Pay $50.00 Securely'}
            </button>
          </form>
        )}
      </div>

      {/* Payment History */}
      <div style={s.historyCard}>
        <h3 style={s.historyTitle}>📜 Payment History</h3>
        {loading ? (
          <div style={s.loading}>Loading...</div>
        ) : payments.length === 0 ? (
          <div style={s.noPayments}>No payment records found.</div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>
                {['ID', 'Type', 'Amount', 'Status', 'Date'].map((h) => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} style={s.tr}>
                  <td style={s.td}>#{p.id}</td>
                  <td style={s.td}>
                    {p.payment_type?.replace('_', ' ')}
                  </td>
                  <td style={{
                    ...s.td,
                    color: '#4FC3F7',
                    fontWeight: 'bold'
                  }}>
                    ${p.amount}
                  </td>
                  <td style={s.td}>
                    <span style={{
                      background: (STATUS_COLORS[p.status] || '#546E7A') + '20',
                      color: STATUS_COLORS[p.status] || '#546E7A',
                      padding: '3px 10px',
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 'bold',
                    }}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{
                    ...s.td,
                    color: 'rgba(255,255,255,0.4)'
                  }}>
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const s = {
  container: { maxWidth: 800, margin: '0 auto' },
  pageTitle: {
    fontSize: 22, fontWeight: 'bold',
    color: '#FFFFFF', marginBottom: 20,
  },
  feeCard: {
    position: 'relative',
    background: 'linear-gradient(135deg, #0D1F3C, #0A1628)',
    borderRadius: 16, padding: '28px 32px',
    marginBottom: 20, overflow: 'hidden',
    border: '1px solid rgba(79,195,247,0.2)',
  },
  feeCardBg1: {
    position: 'absolute', top: -40, right: -40,
    width: 180, height: 180, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(79,195,247,0.1) 0%, transparent 70%)',
  },
  feeCardBg2: {
    position: 'absolute', bottom: -30, left: 100,
    width: 120, height: 120, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(129,199,132,0.08) 0%, transparent 70%)',
  },
  feeContent: {
    position: 'relative', zIndex: 1,
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', flexWrap: 'wrap', gap: 20,
  },
  feeTitle: {
    fontSize: 18, fontWeight: 'bold',
    color: '#FFFFFF', margin: '0 0 6px',
  },
  feeSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    margin: '0 0 16px',
  },
  feeAmount: {
    fontSize: 48, fontWeight: '800',
    color: '#4FC3F7', lineHeight: 1,
    marginBottom: 16,
    textShadow: '0 0 20px rgba(79,195,247,0.3)',
  },
  feeCurrency: { fontSize: 20, color: 'rgba(79,195,247,0.7)' },
  feeFeatures: { display: 'flex', flexDirection: 'column', gap: 6 },
  featureItem: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  feeRight: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: 12,
  },
  stripeBox: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8, padding: '8px 20px',
    textAlign: 'center',
  },
  stripeLogo: {
    fontSize: 16, fontWeight: 'bold', color: '#FFFFFF',
  },
  stripeText: {
    fontSize: 10, color: 'rgba(255,255,255,0.5)', letterSpacing: '1px',
  },
  payBtn: {
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    color: '#fff', border: 'none',
    padding: '14px 32px', borderRadius: 10,
    fontSize: 16, fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(79,195,247,0.3)',
    minWidth: 160,
  },
  secureText: {
    fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: 0,
  },
  payForm: {
    position: 'relative', zIndex: 1,
    marginTop: 24,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12, padding: 24,
  },
  formTitle: {
    fontSize: 15, fontWeight: 'bold',
    color: '#FFFFFF', marginBottom: 20,
  },
  cardPreviewInner: {
    background: 'linear-gradient(135deg, #1565C0, #0D47A1)',
    borderRadius: 12, padding: '20px 24px',
    maxWidth: 320, marginBottom: 20,
    boxShadow: '0 8px 32px rgba(21,101,192,0.4)',
  },
  cardChip: { fontSize: 24, marginBottom: 16 },
  cardNumber: {
    fontSize: 18, fontWeight: 'bold',
    color: '#FFFFFF', letterSpacing: '3px',
    marginBottom: 20, fontFamily: 'monospace',
  },
  cardBottom: {
    display: 'flex', justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 9, color: 'rgba(255,255,255,0.6)',
    letterSpacing: '1px', marginBottom: 2,
  },
  cardValue: {
    fontSize: 13, color: '#FFFFFF',
    fontWeight: 'bold', textTransform: 'uppercase',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 16, marginBottom: 16,
  },
  formGroup: { display: 'flex', flexDirection: 'column' },
  formLabel: {
    fontSize: 11, fontWeight: 'bold',
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 6, textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  formInput: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8, padding: '10px 14px',
    color: '#FFFFFF', fontSize: 14,
    outline: 'none', fontFamily: 'monospace',
  },
  testNote: {
    background: 'rgba(255,183,77,0.08)',
    border: '1px solid rgba(255,183,77,0.2)',
    borderRadius: 8, padding: '10px 16px',
    fontSize: 12, color: '#FFB74D', marginBottom: 16,
  },
  submitPayBtn: {
    width: '100%', padding: 14,
    background: 'linear-gradient(135deg, #81C784, #2E7D32)',
    color: '#fff', border: 'none',
    borderRadius: 10, fontSize: 16,
    fontWeight: '700', cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(129,199,132,0.3)',
  },
  historyCard: {
    background: '#13181F',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16, padding: 24,
  },
  historyTitle: {
    fontSize: 16, fontWeight: 'bold',
    color: '#FFFFFF', marginBottom: 16,
  },
  loading: { textAlign: 'center', color: '#90A4AE', padding: 30 },
  noPayments: { textAlign: 'center', color: '#90A4AE', padding: 40 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '10px 12px', textAlign: 'left',
    fontSize: 11, fontWeight: 'bold',
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase', letterSpacing: '0.5px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  tr: { borderBottom: '1px solid rgba(255,255,255,0.04)' },
  td: {
    padding: '12px', fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
};
