// frontend/src/pages/KeralaStats.jsx
import { useState, useEffect } from 'react';
import { keralaService } from '../services/api';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import {
    CloudRain,
    Wind,
    Droplets,
    Thermometer,
    AlertTriangle,
    Sprout,
    TrendingUp,
    MapPin,
    Leaf,
    CheckCircle,
    Activity
} from 'lucide-react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export default function KeralaStats() {
    const [monsoon, setMonsoon] = useState(null);
    const [spices, setSpices] = useState([]);
    const [crops, setCrops] = useState([]);
    const [risks, setRisks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [monsoonRes, spiceRes, cropRes, riskRes] = await Promise.all([
                    keralaService.getMonsoonData(),
                    keralaService.getSpiceMarket(),
                    keralaService.getCropMonitor(),
                    keralaService.getDistrictRisks()
                ]);

                setMonsoon(monsoonRes.data);
                setSpices(spiceRes.data);
                setCrops(cropRes.data);
                setRisks(riskRes.data);
            } catch (err) {
                console.error("Failed to fetch Kerala data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const rainfallData = {
        labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
        datasets: [
            {
                label: 'Rainfall (mm)',
                data: [650, 720, 580, 400, 300, 200], // Mock data suitable for Kerala
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
                borderRadius: 4,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Monsoon Rainfall Trend 2023',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                }
            },
            x: {
                grid: {
                    display: false
                }
            }
        }
    };

    if (loading) return <div className="flex-center" style={{ height: '80vh' }}><div className="spinner"></div></div>;

    return (
        <div className="fade-in" style={{ paddingBottom: '60px' }}>
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.3)), url(/kerala_bg.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                padding: '80px 20px',
                textAlign: 'center',
                color: 'white',
                marginBottom: '40px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                borderRadius: '0 0 20px 20px'
            }}>
                <div className="container">
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', fontWeight: 700, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                        <span style={{ marginRight: '10px' }}>🌴</span> Kerala Agriculture Intelligence
                    </h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.95, fontWeight: 500 }}>
                        Real-time monsoon tracking, spice markets, and crop analytics.
                    </p>
                </div>
            </section>

            <div className="container">

                {/* 1. Monsoon Tracking & Analysis */}
                <div className="grid-2" style={{ gap: '30px', marginBottom: '40px' }}>
                    <section>
                        <h2 style={{ color: '#2E7D32', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CloudRain size={28} color="#0288D1" /> Monsoon Tracking
                        </h2>
                        {monsoon && (
                            <div className="card" style={{ background: '#E1F5FE', border: 'none', height: '100%' }}>
                                <div style={{ marginBottom: '20px' }}>
                                    <h3 style={{ color: '#0277BD', marginBottom: '15px', fontSize: '1.3rem' }}>{monsoon.status}</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                        <div className="stats-box" style={{ background: 'white', padding: '15px', borderRadius: '12px' }}>
                                            <div style={{ color: '#666', fontSize: '0.9rem' }}>Rainfall</div>
                                            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0277BD' }}>{monsoon.current_rainfall}</div>
                                            <small style={{ color: '#888' }}>Total: {monsoon.total_rainfall}</small>
                                        </div>
                                        <div className="stats-box" style={{ background: 'white', padding: '15px', borderRadius: '12px' }}>
                                            <div style={{ color: '#666', fontSize: '0.9rem' }}>Humidity</div>
                                            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#039BE5' }}>{monsoon.humidity}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#666' }}>
                                                <Droplets size={12} /> High
                                            </div>
                                        </div>
                                        <div className="stats-box" style={{ background: 'white', padding: '15px', borderRadius: '12px' }}>
                                            <div style={{ color: '#666', fontSize: '0.9rem' }}>Wind</div>
                                            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#546E7A' }}>{monsoon.wind_speed}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#666' }}>
                                                <Wind size={12} /> Moderate
                                            </div>
                                        </div>
                                        <div className="stats-box" style={{ background: 'white', padding: '15px', borderRadius: '12px' }}>
                                            <div style={{ color: '#666', fontSize: '0.9rem' }}>Forecast</div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#555', fontStyle: 'italic' }}>"{monsoon.forecast}"</div>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {monsoon.alerts.map((alert, idx) => (
                                        <div key={idx} style={{
                                            background: alert.level === 'Orange' ? '#FFF3E0' : '#FFF9C4',
                                            borderLeft: `4px solid ${alert.level === 'Orange' ? '#EF6C00' : '#FBC02D'}`,
                                            padding: '12px',
                                            borderRadius: '8px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px'
                                        }}>
                                            <AlertTriangle size={20} color={alert.level === 'Orange' ? '#EF6C00' : '#FBC02D'} />
                                            <div>
                                                <strong style={{ color: '#333', fontSize: '0.95rem' }}>{alert.type} - {alert.level} Alert</strong>
                                                <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: '#555' }}>{alert.message}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>

                    <section>
                        <h2 style={{ color: '#1565C0', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Activity size={28} /> Rainfall Trends
                        </h2>
                        <div className="card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Bar options={options} data={rainfallData} />
                        </div>
                    </section>
                </div>


                {/* 2. Kerala Crop Monitoring */}
                <section className="mb-4">
                    <h2 style={{ color: '#2E7D32', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Sprout size={28} color="#43A047" /> Critical Crop Monitor
                    </h2>
                    <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                        {crops.map((crop, index) => (
                            <div key={index} className="card hover-card" style={{ transition: 'all 0.3s ease', borderTop: `4px solid ${crop.status === 'Stable' ? '#43A047' : '#FF9800'}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                    <h3 style={{ color: '#2E7D32', margin: 0 }}>{crop.name}</h3>
                                    <span style={{
                                        background: crop.status === 'Stable' ? '#E8F5E9' : '#FFF3E0',
                                        color: crop.status === 'Stable' ? '#2E7D32' : '#EF6C00',
                                        padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600,
                                        display: 'flex', alignItems: 'center', gap: '4px'
                                    }}>
                                        {crop.status === 'Stable' ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                                        {crop.status}
                                    </span>
                                </div>
                                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#3E2723' }}>
                                    ₹{crop.current_price} <span style={{ fontSize: '0.9rem', color: '#795548', fontWeight: 400 }}>/ {crop.unit}</span>
                                </div>
                                <div style={{ marginTop: '8px', fontSize: '0.9rem', color: '#666', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <TrendingUp size={14} /> Range: {crop.price_range}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="grid-2" style={{ gap: '40px' }}>
                    {/* 3. Spice Market Intelligence */}
                    <section>
                        <h2 style={{ color: '#BF360C', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Leaf size={28} color="#FF5722" /> Spice Market Intelligence
                        </h2>
                        <div className="card" style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '12px', color: '#795548', background: '#FBE9E7', borderRadius: '8px 0 0 8px' }}>Spice</th>
                                        <th style={{ textAlign: 'right', padding: '12px', color: '#795548', background: '#FBE9E7' }}>Price (₹/kg)</th>
                                        <th style={{ textAlign: 'center', padding: '12px', color: '#795548', background: '#FBE9E7' }}>Trend</th>
                                        <th style={{ textAlign: 'right', padding: '12px', color: '#795548', background: '#FBE9E7', borderRadius: '0 8px 8px 0' }}>Market Hub</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {spices.map((spice, idx) => (
                                        <tr key={idx} style={{ transition: 'background 0.2s', cursor: 'default' }} className="hover-row">
                                            <td style={{ padding: '12px', fontWeight: 500, borderBottom: '1px solid #eee' }}>{spice.name}</td>
                                            <td style={{ padding: '12px', textAlign: 'right', fontWeight: 700, borderBottom: '1px solid #eee' }}>₹{spice.price}</td>
                                            <td style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #eee' }}>
                                                {spice.trend === 'up' && <span style={{ color: 'green', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', background: '#E8F5E9', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem' }}><TrendingUp size={14} /> Up</span>}
                                                {spice.trend === 'down' && <span style={{ color: 'red', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', background: '#FFEBEE', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem' }}><TrendingUp size={14} style={{ transform: 'scaleY(-1)' }} /> Down</span>}
                                                {spice.trend === 'stable' && <span style={{ color: '#666', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', background: '#F5F5F5', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>● Stable</span>}
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'right', fontSize: '0.9rem', color: '#666', borderBottom: '1px solid #eee' }}>{spice.market}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* 5. District Risk Mapping */}
                    <section>
                        <h2 style={{ color: '#C62828', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <MapPin size={28} color="#D32F2F" /> District Hazard Map
                        </h2>
                        <div className="card" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {risks.map((risk, idx) => (
                                <div key={idx} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '16px', marginBottom: '10px',
                                    borderRadius: '12px',
                                    transition: 'transform 0.2s',
                                    background: risk.risk_level === 'Critical' ? '#FFEBEE' : risk.risk_level === 'High' ? '#FFF3E0' : '#F1F8E9',
                                    borderLeft: `4px solid ${risk.risk_level === 'Critical' ? '#C62828' : risk.risk_level === 'High' ? '#F57C00' : '#43A047'}`
                                }}>
                                    <div>
                                        <h4 style={{ margin: 0, color: '#3E2723', fontSize: '1.1rem' }}>{risk.district}</h4>
                                        <span style={{ fontSize: '0.9rem', color: '#5D4037', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                            <AlertTriangle size={14} /> {risk.hazard}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{
                                            fontWeight: 700,
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                            background: 'rgba(255,255,255,0.6)',
                                            color: risk.risk_level === 'Critical' ? '#C62828' : risk.risk_level === 'High' ? '#EF6C00' : '#2E7D32'
                                        }}>
                                            {risk.risk_level.toUpperCase()}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '4px' }}>{risk.monsoon_days} Rainy Days</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
