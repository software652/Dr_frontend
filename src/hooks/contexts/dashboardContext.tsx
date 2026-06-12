'use client';
import React, { Dispatch, SetStateAction, TransitionStartFunction } from 'react';
import { ROUTES } from '@constants/routes';

export enum DashboardTabs {
    HOME = 'Home',
    CHAT_WITH_DOCTOR = 'Chat with Doctor',
    CHAT_HISTORY = 'Chat History',
    UPLOADS = 'Uploads',
    YOUR_REPORTS = 'Your Reports',
    DENTAL_EDUCATION = 'Dental Education',
}

export const RouteDashboardTabMap = {
    [ROUTES.DASHBOARD]: DashboardTabs.HOME,
    [ROUTES.DASHBOARD_CHAT_WITH_DOCTOR]: DashboardTabs.CHAT_WITH_DOCTOR,
    [ROUTES.DASHBOARD_CHAT_HISTORY]: DashboardTabs.CHAT_HISTORY,
    [ROUTES.DASHBOARD_UPLOADS]: DashboardTabs.UPLOADS,
    [ROUTES.DASHBOARD_YOUR_REPORTS]: DashboardTabs.YOUR_REPORTS,
    [ROUTES.DASHBOARD_DENTAL_EDUCATION]: DashboardTabs.DENTAL_EDUCATION,
};

export const DashboardContext = React.createContext<{
    theme: string;
    setTheme: Dispatch<SetStateAction<'light' | 'dark'>>;
    currentTab: DashboardTabs | string;
    setCurrentTab: Dispatch<SetStateAction<DashboardTabs | string>>;
    activeSidebar: boolean;
    setActiveSidebar: Dispatch<SetStateAction<boolean>>;
    searchExpanded: boolean;
    setSearchExpanded: Dispatch<SetStateAction<boolean>>;
    isPageLoading: boolean;
    startPageTransition: TransitionStartFunction;
    clearSettings: () => void;
}>({
    theme: 'light',
    activeSidebar: false,
    setTheme: () => {},
    setActiveSidebar: () => {},
    currentTab: DashboardTabs.HOME,
    setCurrentTab: () => {},
    searchExpanded: false,
    setSearchExpanded: () => {},
    isPageLoading: false,
    startPageTransition: () => {},
    clearSettings: () => {},
});

export const useDashboardSettings = () => {
    return React.useContext(DashboardContext);
};
