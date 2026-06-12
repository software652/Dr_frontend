'use client';
import React from 'react';
import { InteractiveAvatarContext } from '@hooks/interactive-avatar/interactiveAvatarContext';

export const InteractiveAvatarProvider = ({ children }: { children: React.ReactNode }) => {
    const [isTranscriptionOpen, setIsTranscriptionOpen] = React.useState(false);
    const [isStreamed, setIsStreamed] = React.useState(false);
    const [isUploadDialogBoxopen, setisUploadDialogBoxopen] = React.useState(false);
    const [showTranscriptionIcon, setShowTranscriptionIcon] = React.useState(true);
    const [report, setReport] = React.useState<{
        diagnosis: string;
        treatment?: string;
        reportType: string;
        image?: {
            url: string;
            filename: string;
            originalFilename: string;
            size: number;
        };
        selectedTooth: string;
        numberingSystem: string;
    } | null>(null);

    const cleanUpCommonContext = () => {
        setIsTranscriptionOpen(false);
        setIsStreamed(false);
        setisUploadDialogBoxopen(false);
        setReport(null);
    };

    React.useEffect(() => {
        return () => {
            cleanUpCommonContext();
        };
    }, []);

    return (
        <InteractiveAvatarContext.Provider
            value={{
                isUploadDialogBoxopen,
                cleanUpCommonContext,
                report,
                setReport,
                setIsUploadDialogBoxopen: setisUploadDialogBoxopen,
                isStreamed,
                setStreamed: setIsStreamed,
                isTranscriptionOpen,
                setIsTranscriptionOpen,
                showTranscriptionIcon,
                setShowTranscriptionIcon,
            }}
        >
            {children}
        </InteractiveAvatarContext.Provider>
    );
};
