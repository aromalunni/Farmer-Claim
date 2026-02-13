// frontend/src/pages/Home.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { claimService, landService } from '../services/api';
import {
  Leaf,
  Map,
  FilePlus,
  History,
  TrendingUp,
  User,
  ChevronRight,
  ShieldCheck,
  IndianRupee,
  AlertTriangle
} from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';

export default function Home({ user }) {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [recentClaims, setRecentClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  // ... (rest of the state and useEffect logic remains same, just ensuring import is correct)

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, claimsRes] = await Promise.all([
        claimService.getStats(),
        claimService.getMyClaims()
      ]);
      setStats(statsRes.data);
      setRecentClaims(claimsRes.data.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Welcome Section */}
      <div className="glass-card mb-4" style={{
        background: 'linear-gradient(135deg, var(--paddy-green), var(--deep-forest))',
        color: 'white',
        border: 'none',
        padding: '3rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{t('welcome')}, {user?.full_name}</h1>
            <p style={{ opacity: 0.9, fontSize: '1.1rem' }}>{t('yourPartner')}</p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '20px', borderRadius: '24px' }}>
            <ShieldCheck size={48} />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="gov-grid mb-4">
        <Link to="/lands" className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{ background: 'rgba(0,132,61,0.1)', padding: '16px', borderRadius: '16px' }}>
            <Map color="var(--paddy-green)" size={32} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0 }}>{t('myLands')}</h3>
            <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>{t('manageRecords')}</p>
          </div>
          <ChevronRight opacity={0.3} />
        </Link>

        <Link to="/upload" className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{ background: 'rgba(239,108,0,0.1)', padding: '16px', borderRadius: '16px' }}>
            <FilePlus color="var(--status-pending)" size={32} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0 }}>{t('submitClaim')}</h3>
            <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>{t('reportDamage')}</p>
          </div>
          <ChevronRight opacity={0.3} />
        </Link>

        <Link to="/claims" className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{ background: 'rgba(21,101,192,0.1)', padding: '16px', borderRadius: '16px' }}>
            <History color="var(--status-completed)" size={32} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0 }}>{t('claimHistory')}</h3>
            <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>{t('trackSettlements')}</p>
          </div>
          <ChevronRight opacity={0.3} />
        </Link>
      </div>

      <div className="gov-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {/* Recent Claims */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={20} /> {t('recentActivities')}
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {recentClaims.map(claim => (
                <tr key={claim.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '1rem 0' }}>
                    <p style={{ fontWeight: '600', margin: 0 }}>{claim.claim_number}</p>
                    <p style={{ fontSize: '0.8rem', opacity: 0.6, margin: 0 }}>{claim.created_at ? new Date(claim.created_at).toLocaleDateString() : ''}</p>
                  </td>
                  <td style={{ padding: '1rem 0' }}>
                    <p style={{ margin: 0 }}>{claim.damage_type || 'Crop Damage'}</p>
                    <p style={{ fontSize: '0.8rem', opacity: 0.6, margin: 0 }}>₹{claim.claim_amount?.toLocaleString()}</p>
                  </td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    <span className={`badge badge-${claim.claim_status}`}>{claim.claim_status}</span>
                  </td>
                </tr>
              ))}
              {recentClaims.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '2rem', opacity: 0.5 }}>{t('noRecentClaims')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Info Card */}
        <div className="glass-card" style={{ background: '#FFF8E1', border: '1px solid #FFE082' }}>
          <h4 style={{ color: '#F57F17', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
            <AlertTriangle size={18} /> {t('farmerAlert')}
          </h4>
          <p style={{ fontSize: '0.9rem', color: '#5D4037' }}>
            {t('deadlineMsg')}
          </p>
          <div style={{ marginTop: '2rem', padding: '1rem', background: 'white', borderRadius: '12px' }}>
            <p style={{ fontSize: '0.8rem', opacity: 0.6, margin: 0 }}>{t('totalInsured')}</p>
            <h2 style={{ color: 'var(--paddy-green)', margin: 0 }}>₹{(stats?.total_claim_amount || 0).toLocaleString()}</h2>
          </div>
        </div>
      </div>
    </div>
  );
}

