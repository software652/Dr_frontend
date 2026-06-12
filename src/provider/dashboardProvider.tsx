'use client';
import React from 'react';
import { ROUTES } from '@constants/routes';
import { DashboardContext, DashboardTabs, RouteDashboardTabMap } from '@hooks/contexts/dashboardContext';
import { usePathname } from 'next/navigation';

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
    const [theme, setTheme] = React.useState<'light' | 'dark'>('light');
    const [isSideBarOpen, setIsSideBarOpen] = React.useState(false);
    const [searchExpanded, setSearchExpanded] = React.useState(false);
    const pathname = usePathname();
    const [currentTab, setCurrentTab] = React.useState<DashboardTabs | string>(
        pathname === '/dashboard' ? DashboardTabs.HOME : RouteDashboardTabMap[pathname as keyof typeof RouteDashboardTabMap] || DashboardTabs.HOME,
    );
    const [isPageLoading, startPageTransition] = React.useTransition();

    const clearSettings = () => {
        setIsSideBarOpen(false);
    };

    return (
        <DashboardContext.Provider
            value={{
                theme,
                setTheme,
                activeSidebar: isSideBarOpen,
                setActiveSidebar: setIsSideBarOpen,
                searchExpanded,
                setSearchExpanded,
                currentTab,
                setCurrentTab,
                isPageLoading,
                startPageTransition,
                clearSettings,
            }}
        >
            {children}
        </DashboardContext.Provider>
    );
};
