'use client';

import React, { useEffect, useState } from 'react';
import DrE from '@assets/icons/drE.webp';
import Voice from '@assets/icons/voice.svg';
import { ROUTES } from '@constants/routes';
import Image from 'next/image';
import Link from 'next/link';

function getTimeBasedGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
}

export default function Dashboard() {
    const [greeting, setGreeting] = useState(getTimeBasedGreeting);

    useEffect(() => {
        const interval = setInterval(() => setGreeting(getTimeBasedGreeting()), 60_000);
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            {/* Hero */}
            <section className="glass-panel hero-card float-animation">
                <div className="dr-e-avatar-wrapper">
                    <div className="dr-e-avatar dr-e-avatar-image">
                        <Image src={DrE} alt="Dr. E" width={88} height={88} className="dr-e-avatar-img" />
                    </div>
                </div>
                <h1 className="hero-title">
                    {greeting}. <span>How can Dr. E assist you?</span>
                </h1>

                <div className="action-bar">
                    <Link href={ROUTES.DASHBOARD_CHAT_WITH_DOCTOR} className="btn-primary">
                        <svg viewBox="0 0 24 24">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Start New Consultation
                    </Link>
                    {/* <button type="button" className="btn-voice" aria-label="Voice Mode">
                        <Voice />
                    </button> */}
                </div>

                <div className="quick-prompts">
                    <button type="button" className="prompt-chip">
                        <svg viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" strokeWidth="2" fill="none" />
                            <path d="M12 16v-4" strokeWidth="2" strokeLinecap="round" />
                            <path d="M12 8h.01" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        Analyze symptoms
                    </button>
                    <button type="button" className="prompt-chip">
                        <svg viewBox="0 0 24 24">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2" fill="none" />
                            <polyline points="14 2 14 8 20 8" strokeWidth="2" fill="none" />
                            <line x1="16" y1="13" x2="8" y2="13" strokeWidth="2" />
                            <line x1="16" y1="17" x2="8" y2="17" strokeWidth="2" />
                            <polyline points="10 9 9 9 8 9" strokeWidth="2" fill="none" />
                        </svg>
                        Explain report
                    </button>
                    <button type="button" className="prompt-chip">
                        <svg viewBox="0 0 24 24">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="2" fill="none" />
                            <circle cx="8.5" cy="8.5" r="1.5" strokeWidth="2" fill="none" />
                            <polyline points="21 15 16 10 5 21" strokeWidth="2" fill="none" />
                        </svg>
                        Review X-ray
                    </button>
                </div>
            </section>

            {/* Two column grid */}
            <div className="grid-2col">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <section className="glass-panel float-animation float-delay-1">
                        <div className="card-inner">
                            <div className="section-header">
                                <h2 className="section-title">Continue where you left off</h2>
                                <Link href={ROUTES.DASHBOARD_CHAT_HISTORY} className="section-link">
                                    View all
                                </Link>
                            </div>

                            <div className="list-item" role="button" tabIndex={0}>
                                <div className="item-icon">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="item-content">
                                    <div className="item-title">Patient: Sarah Jenkins</div>
                                    <div className="item-meta">
                                        <div className="status-dot active" /> Active draft • 2 hours ago
                                    </div>
                                </div>
                                <div className="item-action">Resume</div>
                            </div>

                            <div className="list-item" role="button" tabIndex={0}>
                                <div className="item-icon">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="item-content">
                                    <div className="item-title">Consult: Molar Extraction</div>
                                    <div className="item-meta">
                                        <div className="status-dot" /> Completed • Yesterday
                                    </div>
                                </div>
                                <div className="item-action">Review</div>
                            </div>

                            <div className="list-item" role="button" tabIndex={0}>
                                <div className="item-icon">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="item-content">
                                    <div className="item-title">X-Ray Analysis: Root Canal</div>
                                    <div className="item-meta">
                                        <div className="status-dot" /> Completed • Oct 12
                                    </div>
                                </div>
                                <div className="item-action">Review</div>
                            </div>
                        </div>
                    </section>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <section className="glass-panel float-animation float-delay-2">
                        <div className="card-inner">
                            <div className="section-header">
                                <h2 className="section-title">Upload & Analyze</h2>
                            </div>

                            <div className="upload-tabs">
                                <div className="tab-btn active">Images</div>
                                <div className="tab-btn">X-rays (DICOM)</div>
                            </div>

                            <div className="dropzone-area" role="button" tabIndex={0}>
                                <div className="dropzone-icon">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeWidth="2" fill="none" />
                                        <polyline points="17 8 12 3 7 8" strokeWidth="2" fill="none" />
                                        <line x1="12" y1="3" x2="12" y2="15" strokeWidth="2" />
                                    </svg>
                                </div>
                                <div className="dropzone-text">Drag & drop files here</div>
                                <div className="dropzone-subtext">or click to browse from device</div>
                            </div>
                        </div>
                    </section>

                    <section className="glass-panel float-animation float-delay-1">
                        <div className="card-inner">
                            <div className="section-header">
                                <h2 className="section-title">Recent Reports</h2>
                                <Link href={ROUTES.DASHBOARD_YOUR_REPORTS} className="section-link">
                                    Browse library
                                </Link>
                            </div>

                            <div className="list-item" role="button" tabIndex={0}>
                                <div className="item-icon pdf">
                                    <svg viewBox="0 0 24 24">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2" fill="none" />
                                        <polyline points="14 2 14 8 20 8" strokeWidth="2" fill="none" />
                                    </svg>
                                </div>
                                <div className="item-content">
                                    <div className="item-title">Post-Op Guidelines.pdf</div>
                                    <div className="item-meta">Auto-generated • 1.2 MB</div>
                                </div>
                                <div className="item-action">
                                    <svg viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeWidth="2" fill="none" />
                                        <polyline points="7 10 12 15 17 10" strokeWidth="2" fill="none" />
                                        <line x1="12" y1="15" x2="12" y2="3" strokeWidth="2" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* Micro cards */}
            <div className="micro-cards">
                <div className="glass-panel micro-card float-animation float-delay-2" style={{ background: 'rgba(255,255,255,0.25)' }}>
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" strokeWidth="2" fill="none" />
                        <polyline points="12 6 12 12 16 14" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="micro-text">
                        <strong>System speeds:</strong> Text responses 8-12s. Image processing 30-45s. All systems operational.
                    </div>
                </div>
                <div className="glass-panel micro-card float-animation float-delay-1" style={{ background: 'rgba(255,255,255,0.25)' }}>
                    <svg viewBox="0 0 24 24">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="micro-text">
                        <strong>Privacy Note:</strong> Dr. E assists with clinical drafting. Final medical decisions remain with the attending provider.
                    </div>
                </div>
            </div>
        </>
    );
}
