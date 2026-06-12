import CustomAxios from '@helpers/customAxiox';

import { API_SERVICE_URL } from '@/config';

export const getAnalysisResult = async ({
    images,
    resultType,
    resultVariant,
    metadata,
}: {
    images: string[];
    resultType: 'diagnosis' | 'treatment' | 'both';
    resultVariant: 'basic' | 'advanced';
    metadata: {
        name: string;
        age: number;
        imageType: string;
        notation: 'FDI' | 'UTN';
        selectedTooth: string;
    };
}): Promise<{
    diagnosis: string;
    treatment?: string;
    error: string;
    analysisTime: number;
}> => {
    const data = { images, resultType, resultVariant, metadata };
    return new Promise((resolve, reject) => {
        CustomAxios.post(API_SERVICE_URL + `/results`, { ...data }, { withCredentials: true })
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};
