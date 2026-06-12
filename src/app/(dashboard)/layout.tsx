'use client';
import './layout.scss';

import GlobalAuthHandler from '@components/Auth';
import { DashboardNavbar } from '@components/Dashboard/DashboardNavbar';
import { Sidebar } from '@components/Dashboard/Sidebar';
import { ROUTES } from '@constants/routes';
import { useDashboardSettings } from '@hooks/contexts/dashboardContext';
import { SettingsProvider } from '@provider/dashboardProvider';
import { InteractiveAvatarProvider } from '@provider/interactiveAvatarProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { usePathname } from 'next/navigation';

import { APP_ENV } from '@/config';
import AuthLayout from '@/layout/authLayout';

import Template from './template';

const queryClient = new QueryClient();

function DashboardLayoutInner({ children, isNewSessionPage }: { children: React.ReactNode; isNewSessionPage: boolean }) {
    const { searchExpanded } = useDashboardSettings();
    return (
        <div className={`dr-e ${searchExpanded ? 'search-expanded' : ''}`}>
            <div className="bg-blobs">
                <div className="blob blob-1" />
                <div className="blob blob-2" />
                <div className="blob blob-3" />
                <div className="blob blob-4" />
            </div>
            <div className="app-layout">
                <Sidebar />
                <AuthLayout>
                    <main className="main-area">
                        {!isNewSessionPage && <DashboardNavbar />}
                        <div className="dashboard-content">
                            <Template>
                                <div className="root-layout">{children}</div>
                            </Template>
                        </div>
                    </main>
                </AuthLayout>
            </div>
        </div>
    );
}

export default function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const pathname = usePathname();
    const isNewSessionPage = pathname === ROUTES.DASHBOARD_CHAT_WITH_DOCTOR;

    return (
        <QueryClientProvider client={queryClient}>
            {APP_ENV && <ReactQueryDevtools initialIsOpen={true} />}
            <GlobalAuthHandler />
            <SettingsProvider>
                <InteractiveAvatarProvider>
                    <DashboardLayoutInner isNewSessionPage={isNewSessionPage}>{children}</DashboardLayoutInner>
                </InteractiveAvatarProvider>
            </SettingsProvider>
        </QueryClientProvider>
    );
}
