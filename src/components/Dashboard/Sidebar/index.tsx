'use client';

import React, { useCallback } from 'react';
import { ROUTES } from '@constants/routes';
import { DashboardTabs, useDashboardSettings } from '@hooks/contexts/dashboardContext';
import { useNavigation } from '@hooks/useNavigation';
import { useProfile } from '@hooks/useProfile';
import { FallbackLine } from '@library/FallbackLine';
import { googleLogout } from '@react-oauth/google';
import { logout } from '@services/api/auth';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { unAuthorizedEvent } from '@/config';

export const Sidebar = () => {
    const router = useNavigation();
    const pathname = usePathname();
    const { setCurrentTab, setActiveSidebar, activeSidebar, startPageTransition, setSearchExpanded } = useDashboardSettings();
    const { profile, isLoading } = useProfile();

    const handleLogout = useCallback(async () => {
        if (profile?.loginType === 'google') googleLogout();
        await logout();
        window.dispatchEvent(new CustomEvent(unAuthorizedEvent));
    }, [profile?.loginType]);

    const handleNavClick = useCallback(
        (path: string, tab: DashboardTabs | string) => {
            setActiveSidebar(false);
            setCurrentTab(tab);
            startPageTransition(() => {
                router.push(path);
            });
        },
        [router, setActiveSidebar, setCurrentTab, startPageTransition],
    );

    const isActive = (path: string) => pathname === path || (path !== ROUTES.DASHBOARD && pathname.startsWith(path));

    return (
        <>
            <div className={`sidebar-backdrop-dr-e ${activeSidebar ? 'sidebar-backdrop-visible' : ''}`} aria-hidden={!activeSidebar} onClick={() => setActiveSidebar(false)} />
            <nav className={`sidebar glass-panel sidebar-dr-e ${activeSidebar ? 'sidebar-mobile-open' : ''}`}>
                <button type="button" className="sidebar-hamburger" aria-label="Open menu" onClick={() => setActiveSidebar(true)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <line x1="3" y1="12" x2="21" y2="12" />
                        <line x1="3" y1="18" x2="21" y2="18" />
                    </svg>
                </button>
                <div className="sidebar-mobile-header">
                    <div className="brand">
                        <Link href={ROUTES.DASHBOARD} onClick={() => handleNavClick(ROUTES.DASHBOARD, DashboardTabs.HOME)} className="brand-link" aria-label="Dr. E Home">
                            <Image src="/icons/mainLogo.png" alt="Dr. E" width={120} height={100} className="brand-logo" priority />
                        </Link>
                    </div>
                    <div className="sidebar-mobile-actions topbar-actions">
                        <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearchExpanded(prev => !prev)}>
                            <svg viewBox="0 0 24 24">
                                <circle cx="11" cy="11" r="8" strokeWidth="2" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                        <button type="button" className="icon-btn" aria-label="Language">
                            <svg viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" strokeWidth="2" fill="none" />
                                <line x1="2" y1="12" x2="22" y2="12" strokeWidth="2" />
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" strokeWidth="2" fill="none" />
                            </svg>
                        </button>
                        <button type="button" className="icon-btn" aria-label="Notifications">
                            <svg viewBox="0 0 24 24">
                                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                        <div className="profile-btn">
                            {isLoading || !profile ? (
                                <FallbackLine containerStyle={{ width: 24, height: 24 }} lineStyle={{ borderRadius: 50 }} className="profile-btn-loader" />
                            ) : profile?.profileUrl ? (
                                <Image src={profile.profileUrl} alt="Profile" width={40} height={40} style={{ borderRadius: '50%', objectFit: 'cover', width: 40, height: 40 }} />
                            ) : (
                                (profile?.username || profile?.email || '?').slice(0, 2).toUpperCase()
                            )}
                        </div>
                    </div>
                    <button type="button" className="sidebar-close" aria-label="Close menu" onClick={() => setActiveSidebar(false)}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>
                <ul className="nav-menu nav-menu-main">
                    <li className={`nav-item ${pathname === ROUTES.DASHBOARD ? 'active' : ''}`}>
                        <Link
                            href={ROUTES.DASHBOARD}
                            onClick={e => {
                                e.preventDefault();
                                handleNavClick(ROUTES.DASHBOARD, DashboardTabs.HOME);
                            }}
                        >
                            <svg viewBox="0 0 24 24">
                                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                <polyline points="9 22 9 12 15 12 15 22" strokeWidth="2" fill="none" />
                            </svg>
                            <span className="nav-label">Overview</span>
                        </Link>
                    </li>
                    <li className={`nav-item ${isActive(ROUTES.DASHBOARD_CHAT_WITH_DOCTOR) ? 'active' : ''}`}>
                        <Link
                            href={ROUTES.DASHBOARD_CHAT_WITH_DOCTOR}
                            onClick={e => {
                                e.preventDefault();
                                handleNavClick(ROUTES.DASHBOARD_CHAT_WITH_DOCTOR, DashboardTabs.CHAT_WITH_DOCTOR);
                            }}
                        >
                            <svg viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" strokeWidth="2" fill="none" />
                                <line x1="12" y1="8" x2="12" y2="16" strokeWidth="2" />
                                <line x1="8" y1="12" x2="16" y2="12" strokeWidth="2" />
                            </svg>
                            <span className="nav-label">New Session</span>
                        </Link>
                    </li>
                    <li className={`nav-item ${isActive(ROUTES.DASHBOARD_CHAT_HISTORY) ? 'active' : ''}`}>
                        <Link
                            href={ROUTES.DASHBOARD_CHAT_HISTORY}
                            onClick={e => {
                                e.preventDefault();
                                handleNavClick(ROUTES.DASHBOARD_CHAT_HISTORY, DashboardTabs.CHAT_HISTORY);
                            }}
                        >
                            <svg viewBox="0 0 24 24">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span className="nav-label">Chat History</span>
                        </Link>
                    </li>
                    <li className={`nav-item ${isActive(ROUTES.DASHBOARD_UPLOADS) ? 'active' : ''}`}>
                        <Link
                            href={ROUTES.DASHBOARD_UPLOADS}
                            onClick={e => {
                                e.preventDefault();
                                handleNavClick(ROUTES.DASHBOARD_UPLOADS, DashboardTabs.UPLOADS);
                            }}
                        >
                            <svg viewBox="0 0 24 24">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="2" fill="none" />
                                <circle cx="8.5" cy="8.5" r="1.5" strokeWidth="2" fill="none" />
                                <polyline points="21 15 16 10 5 21" strokeWidth="2" fill="none" />
                            </svg>
                            <span className="nav-label">Uploads</span>
                        </Link>
                    </li>
                    <li className={`nav-item ${isActive(ROUTES.DASHBOARD_YOUR_REPORTS) ? 'active' : ''}`}>
                        <Link
                            href={ROUTES.DASHBOARD_YOUR_REPORTS}
                            onClick={e => {
                                e.preventDefault();
                                handleNavClick(ROUTES.DASHBOARD_YOUR_REPORTS, DashboardTabs.YOUR_REPORTS);
                            }}
                        >
                            <svg viewBox="0 0 24 24">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2" fill="none" />
                                <polyline points="14 2 14 8 20 8" strokeWidth="2" fill="none" />
                                <line x1="16" y1="13" x2="8" y2="13" strokeWidth="2" />
                                <line x1="16" y1="17" x2="8" y2="17" strokeWidth="2" />
                                <polyline points="10 9 9 9 8 9" strokeWidth="2" fill="none" />
                            </svg>
                            <span className="nav-label">Reports</span>
                        </Link>
                    </li>
                    <li className="nav-item" style={{ opacity: 0.5, pointerEvents: 'none' }}>
                        <a href="#">
                            <svg viewBox="0 0 24 24">
                                <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span className="nav-label">Lab Orders</span>
                            <span className="nav-badge">SOON</span>
                        </a>
                    </li>
                </ul>
                <ul className="nav-menu nav-menu-footer">
                    <li className="nav-item">
                        <a href="#">
                            <svg viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="3" strokeWidth="2" fill="none" />
                                <path
                                    d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
                                    strokeWidth="2"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            <span className="nav-label">Settings</span>
                        </a>
                    </li>
                    <li className="nav-item nav-item-logout">
                        <a
                            href="#"
                            onClick={e => {
                                e.preventDefault();
                                handleLogout();
                            }}
                            role="button"
                        >
                            <svg viewBox="0 0 24 24">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeWidth="2" fill="none" />
                                <polyline points="16 17 21 12 16 7" strokeWidth="2" fill="none" />
                                <line x1="21" y1="12" x2="9" y2="12" strokeWidth="2" />
                            </svg>
                            <span className="nav-label">Logout</span>
                        </a>
                    </li>
                </ul>
            </nav>
        </>
    );
};
