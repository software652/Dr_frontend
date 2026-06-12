import CustomAxios from '@helpers/customAxiox';

import { API_SERVICE_URL } from '@/config';

type GeneratePdfRequestPayload = {
    diagnosis: string;
    treatment?: string;
    selectedTooth: string;
    numberingSystem: string;
    image?: {
        url: string;
        filename: string;
        originalFilename: string;
        size: number;
    };
    reportType: string;
    name: string;
    age: number;
    userId?: string;
    patientId?: string;
};
export const generateReportPdf = async (data: GeneratePdfRequestPayload): Promise<any> => {
    return new Promise((resolve, reject) => {
        CustomAxios.post(API_SERVICE_URL + '/pdf/reports', data, {
            responseType: 'blob',
            withCredentials: true,
        })
            .then(response => {
                console.log('x-filename', response.headers['x-filename']);
                const filename = response.headers['x-filename'] || `report-${Date.now()}.pdf`;
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', filename);
                document.body.appendChild(link);
                link.click();
                link.remove();
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};
export const downloadReportPdf = async ({ reportId }: { reportId: string }): Promise<any> => {
    return new Promise((resolve, reject) => {
        CustomAxios.post(
            API_SERVICE_URL + `/pdf/reports/${reportId}/download`,
            { reportId },
            {
                responseType: 'blob',
                withCredentials: true,
            },
        )
            .then(response => {
                const filename = response.headers['x-filename'] || `report-${Date.now()}.pdf`;
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', filename);
                document.body.appendChild(link);
                link.click();
                link.remove();
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};
