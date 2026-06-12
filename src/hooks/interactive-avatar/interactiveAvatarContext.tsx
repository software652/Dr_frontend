'use client';
import React, { Dispatch, SetStateAction } from 'react';

export const InteractiveAvatarContext = React.createContext<{
    isTranscriptionOpen: boolean;
    showTranscriptionIcon: boolean;
    setShowTranscriptionIcon: Dispatch<SetStateAction<boolean>>;
    setIsTranscriptionOpen: Dispatch<SetStateAction<boolean>>;
    isStreamed: boolean;
    setStreamed: Dispatch<SetStateAction<boolean>>;
    isUploadDialogBoxopen: boolean;
    setIsUploadDialogBoxopen: Dispatch<SetStateAction<boolean>>;
    report: {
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
        age?: number;
        name?: string;
        numberingSystem: string;
    } | null;
    setReport: Dispatch<
        SetStateAction<{
            treatment?: string;
            diagnosis: string;
            reportType: string;
            image?: {
                url: string;
                filename: string;
                originalFilename: string;
                size: number;
            };
            selectedTooth: string;
            age?: number;
            name?: string;
            numberingSystem: string;
        } | null>
    >;
    cleanUpCommonContext: () => void;
}>({
    showTranscriptionIcon: false,
    setShowTranscriptionIcon: () => {},
    isTranscriptionOpen: false,
    setIsTranscriptionOpen: () => {},
    isStreamed: false,
    setStreamed: () => {},
    isUploadDialogBoxopen: false,
    setIsUploadDialogBoxopen: () => {},
    report: null,
    setReport: () => {},
    cleanUpCommonContext: () => {},
});

export const useInteractiveAvatarContext = () => {
    return React.useContext(InteractiveAvatarContext);
};
