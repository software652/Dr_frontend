import CustomAxios from '@helpers/customAxiox';

import { API_SERVICE_URL } from '@/config';

export interface Reports {
    id: string;
    reportType: string;
    reportUrl: string;
    dataPath: string;
    fileName: string;
    comments?: string | null;
    reportMetadata: {
        name: string;
        age: number;
        treatment: string | undefined;
        diagnosis: string;
        selectedTooth: string;
        numberingSystem: string;
        image: {
            url: string;
            filename: string;
            originalFilename: string;
            size: number;
        };
        reportType: string;
        patientId: string;
        date: string;
        downloadedCount: number;
    };
    metadata: Record<string, any> | null;
    isEdited: boolean;
    userId: string;
    createdAt: Date;
    updatedAt?: Date | null;
    deletedAt?: Date | null;
}

export const getPaginatedReports = async ({
    userId,
    limit,
    offset,
    sortBy = 'asc',
}: {
    userId: string;
    limit: number;
    offset: number;
    sortBy?: 'asc' | 'desc';
}): Promise<{ reports: Reports[]; total: number }> => {
    return new Promise((resolve, reject) => {
        CustomAxios.get(API_SERVICE_URL + `/reports/user/${userId}?limit=${limit}&offset=${offset}&sortBy=${sortBy}`, { withCredentials: true })
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};

export const updateReportMetadata = async ({ reportId, metadata }: { reportId: string; metadata: Record<string, any>; image?: Base64URLString }): Promise<any> => {
    return new Promise((resolve, reject) => {
        CustomAxios.put(API_SERVICE_URL + `/reports/${reportId}`, { metadata }, { withCredentials: true })
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};
