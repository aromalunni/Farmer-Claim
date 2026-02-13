// frontend/src/pages/Claims.jsx
import { useState, useEffect } from 'react';
import { claimService } from '../services/api';
import {
  FileCheck,
  Clock,
  MapPin,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  History,
  Info,
  CheckCircle
} from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';

export default function Claims() {
  const { t } = useLanguage();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const res = await claimService.getMyClaims();
      setClaims(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--paddy-green)', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <History size={32} /> {t('myClaims') || 'My Claims History'}
          </h1>
          <p style={{ opacity: 0.7 }}>{t('trackClaims') || 'Track your crop insurance settlements and benefits'}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {claims.map(claim => (
          <div key={claim.id} className="glass-card">
            <div className="gov-grid" style={{ gridTemplateColumns: '1.5fr 1fr 1fr auto', gap: '2rem', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                  <h3 style={{ margin: 0 }}>{claim.claim_number}</h3>
                  <span className={`badge badge-${claim.claim_status}`}>{claim.claim_status}</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.6 }}>
                  <MapPin size={14} /> {t('surveyNo')} #{claim.land_survey} • {new Date(claim.created_at).toLocaleDateString()}
                </p>
              </div>

              <div>
                <p style={{ margin: 0, opacity: 0.6, fontSize: '0.8rem' }}>{t('assessedDamage') || 'ASSESSED DAMAGE'}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={16} color="var(--status-rejected)" />
                  <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>{claim.damage_percentage}%</span>
                </div>
              </div>

              <div>
                <p style={{ margin: 0, opacity: 0.6, fontSize: '0.8rem' }}>{t('settlementValue') || 'SETTLEMENT VALUE'}</p>
                <h3 style={{ margin: 0, color: 'var(--paddy-green)' }}>₹{claim.claim_amount.toLocaleString()}</h3>
              </div>

              <button className="btn-gov" style={{ padding: '8px' }}>
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Status Timeline or Rejection Note */}
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #eee' }}>
              {claim.claim_status === 'rejected' ? (
                <div style={{
                  color: '#C62828',
                  background: '#FFEBEE',
                  padding: '1rem',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}>
                  <AlertTriangle size={20} style={{ marginTop: '2px' }} />
                  <div>
                    <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Claim Rejected</strong>
                    <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
                      {claim.rejection_reason || 'This claim did not meet the verification criteria based on field assessment.'}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ position: 'relative', marginBottom: '1rem', padding: '0 1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
                      {['requested', 'verified', 'approved', 'paid'].map((step, index) => {
                        const statusOrder = ['requested', 'verified', 'approved', 'paid'];
                        const currentIdx = statusOrder.indexOf(claim.claim_status);
                        const isCompleted = index <= currentIdx;

                        return (
                          <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                            <div style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              background: isCompleted ? 'var(--paddy-green)' : '#eee',
                              color: 'white',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              marginBottom: '0.5rem',
                              transition: 'all 0.3s'
                            }}>
                              {isCompleted ? <CheckCircle size={14} /> : index + 1}
                            </div>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: isCompleted ? '600' : '400',
                              color: isCompleted ? 'var(--deep-forest)' : '#888',
                              textTransform: 'capitalize'
                            }}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {/* Progress Bar Container */}
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12.5%', // Center of first circle
                      right: '12.5%', // Center of last circle
                      height: '2px',
                      background: '#eee',
                      zIndex: 0
                    }}>
                      {/* Animated Progress Fill */}
                      <div style={{
                        width: `${(['requested', 'verified', 'approved', 'paid'].indexOf(claim.claim_status) / 3) * 100}%`,
                        height: '100%',
                        background: 'var(--paddy-green)',
                        transition: 'width 0.5s ease-in-out'
                      }}></div>
                    </div>
                  </div>

                  {claim.claim_status === 'requested' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#666', background: '#F9FAFB', padding: '0.8rem', borderRadius: '8px', marginTop: '1rem' }}>
                      <Clock size={16} color="var(--paddy-green)" />
                      <span>Estimated processing time: 7-10 working days pending inspection.</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {claims.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '5rem', opacity: 0.5 }}>
          <History size={64} style={{ marginBottom: '1rem' }} />
          <h3>No Claims History</h3>
          <p>You haven't filed any crop insurance claims yet.</p>
        </div>
      )}
    </div>
  );
}

