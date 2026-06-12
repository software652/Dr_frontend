import CustomAxios from '@helpers/customAxiox';

import { API_SERVICE_URL } from '@/config';

export interface UploadCompressionOptions {
    enabled: boolean;
    format?: 'webp' | 'jpeg' | 'png';
    targetSizeKB?: number;
    quality?: number;
    maxWidth?: number;
    maxHeight?: number;
    effort?: number;
}

export interface UploadAssetsResponse {
    data: {
        filename: string;
        originalFilename: string;
        url: string;
        size: number;
    }[];
}

export const uploadAssets = async ({ files, compression }: { files: File[]; compression?: UploadCompressionOptions }): Promise<UploadAssetsResponse> => {
    return new Promise((resolve, reject) => {
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        if (compression) {
            formData.append('compression', JSON.stringify(compression));
        }

        CustomAxios.post(API_SERVICE_URL + `/data/upload`, formData, {
            withCredentials: true,
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};
