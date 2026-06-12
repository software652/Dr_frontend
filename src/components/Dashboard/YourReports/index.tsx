import './yourReports.scss';

import React, { useMemo, useTransition } from 'react';
import Close from '@assets/icons/close.svg';
import { useProfile } from '@hooks/useProfile';
import { FallbackLine } from '@library/FallbackLine';
import Typography from '@library/Typography';
import { downloadReportPdf } from '@services/api/generateReportPdf';
import { getPaginatedReports, updateReportMetadata } from '@services/api/reports';
import { useInfiniteQuery } from '@tanstack/react-query';

import { EditReportCard } from './EditReportCard';
import { ReportCard } from './ReportCard';

export const YourReports = () => {
    const { profile } = useProfile();
    const [selectedEditReport, setSelectedEditReport] = React.useState<string | null>(null);
    const [downloadedReport, setDownloadedReport] = React.useState<string | null>(null);
    const [isDownloading, startDownloading] = useTransition();

    const { data, isLoading, fetchNextPage, refetch } = useInfiniteQuery({
        queryKey: ['your-reports'],
        queryFn: async ({ pageParam = 1 }) =>
            getPaginatedReports({
                userId: profile?.id!,
                limit: 10,
                offset: (pageParam - 1) * 10,
                sortBy: 'desc',
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            const totalLoaded = allPages.reduce((sum, page) => sum + page?.reports?.length, 0);
            return totalLoaded < lastPage.total ? allPages.length + 1 : undefined;
        },
        enabled: !!profile?.id,
        staleTime: 5 * 60 * 1000,
    });

    const editedField = data?.pages.find(page => page.reports.find(report => report.id === selectedEditReport))?.reports.find(report => report.id === selectedEditReport);

    const passingProps = useMemo(() => {
        if (editedField) {
            return {
                name: editedField?.reportMetadata?.name,
                age: editedField?.reportMetadata?.age,
                diagnosis: editedField?.reportMetadata?.diagnosis,
                treatment: editedField?.reportMetadata?.treatment,
                reportType: editedField?.reportMetadata?.reportType,
                image: editedField?.reportMetadata?.image,
                selectedTooth: editedField?.reportMetadata?.selectedTooth,
                numberingSystem: editedField?.reportMetadata?.numberingSystem,
            };
        }
        return null;
    }, [editedField]);

    const apiTotal = data?.pages?.[0]?.total ?? 0;
    const hasMore = apiTotal > 10;

    return (
        <div className="overall-reports">
            <div className="report-list">
                {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                        <FallbackLine
                            key={i}
                            lineStyle={{ width: '100%', height: '80px' }}
                            containerStyle={{ width: '100%', height: '80px', borderRadius: '10px' }}
                            className="your-reports-fallback"
                        />
                    ))
                ) : Array.isArray(data?.pages) && data.pages.length > 0 ? (
                    data.pages.map((page, i) => (
                        <React.Fragment key={i}>
                            {Array.isArray(page.reports) &&
                                page.reports.length > 0 &&
                                page.reports.map((report, j) => (
                                    <ReportCard
                                        key={`${report.id}-${j}`}
                                        report={report}
                                        onEdit={() => setSelectedEditReport(report.id)}
                                        onDownload={() => {
                                            setDownloadedReport(report.id);
                                            startDownloading(async () => {
                                                await downloadReportPdf({ reportId: report.id });
                                            });
                                        }}
                                        isDownloading={downloadedReport === report.id && isDownloading}
                                    />
                                ))}
                        </React.Fragment>
                    ))
                ) : (
                    <Typography className="no-your-reports" type="caption" color={'gray'} weight={'light'} text={'No Reports found'} />
                )}
                {hasMore && <Typography className="view-old-reports" type="caption" color={'gray'} weight={'light'} text={'View old reports >>'} onClick={() => fetchNextPage()} />}
            </div>

            <div className={`edit-report-panel ${selectedEditReport && passingProps ? 'open' : ''}`}>
                {selectedEditReport && passingProps && (
                    <>
                        <div className="edit-report-panel-banner">
                            <Typography type="p1" weight="regular" text="Edit Your Report" color="rgba(15, 23, 42, 0.9)" as="h3" />
                            <Close onClick={() => setSelectedEditReport(null)} aria-label="Close" />
                        </div>
                        <div className="edit-report-panel-content">
                            <EditReportCard
                                fields={passingProps}
                                onSave={async data => {
                                    await updateReportMetadata({
                                        reportId: selectedEditReport,
                                        metadata: {
                                            ...data,
                                            selectedTooth: data.selectedTooths.join(','),
                                            numberingSystem: data.numberingSystem === 'FDI' ? 'FDI' : 'Universal',
                                        },
                                        ...(data.image && { image: data.image }),
                                    });
                                    await refetch();
                                    setSelectedEditReport(null);
                                }}
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
