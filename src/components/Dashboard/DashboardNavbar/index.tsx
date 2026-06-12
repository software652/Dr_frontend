'use client';

import React, { useEffect, useRef } from 'react';
import { useDashboardSettings } from '@hooks/contexts/dashboardContext';
import { useProfile } from '@hooks/useProfile';
import { FallbackLine } from '@library/FallbackLine';
import Image from 'next/image';

export const DashboardNavbar = () => {
    const { profile, isLoading } = useProfile();
    const { searchExpanded, setSearchExpanded } = useDashboardSettings();
    const searchInputRef = useRef<HTMLInputElement>(null);
    const initials = (profile?.username || profile?.email || '?').slice(0, 2).toUpperCase();

    useEffect(() => {
        if (searchExpanded && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [searchExpanded]);

    if (searchExpanded) {
        return (
            <header className="topbar topbar-search-only glass-panel float-animation float-delay-1" style={{ animationDuration: '10s' }}>
                <div className="topbar-search-wrap topbar-search-wrap-expanded">
                    <div className="search-container">
                        <svg viewBox="0 0 24 24" style={{ width: 20, height: 20 }}>
                            <circle cx="11" cy="11" r="8" strokeWidth="2" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <input ref={searchInputRef} type="text" className="search-input" placeholder="Search patients, reports, or ask Dr. E..." />
                    </div>
                </div>
            </header>
        );
    }

    return (
        <header className="topbar glass-panel float-animation float-delay-1" style={{ animationDuration: '10s' }}>
            <div className="topbar-search-wrap">
                <div className="search-container">
                    <svg viewBox="0 0 24 24" style={{ width: 20, height: 20 }}>
                        <circle cx="11" cy="11" r="8" strokeWidth="2" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <input type="text" className="search-input" placeholder="Search patients, reports, or ask Dr. E..." />
                </div>
            </div>
            <div className="topbar-actions">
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
                        <Image src={profile.profileUrl} alt="Profile" width={50} height={50} style={{ borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                        initials
                    )}
                </div>
            </div>
        </header>
    );
};
