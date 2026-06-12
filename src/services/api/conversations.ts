import CustomAxios from '@helpers/customAxiox';
import { Conversation } from '@hooks/interactive-avatar/context';

import { API_SERVICE_URL } from '@/config';

type ConversationRequest = {
    externalConversationId: string;
    userId: string;
    sessionId?: string;
    message: Conversation[];
};
type ConversationResponse = {
    id: string;
    conversation: {
        messages: Conversation[];
    };
    createdAt: string;
    externalConversationId: string;
};
export const exportConversation = async ({ externalConversationId, userId, sessionId, message }: ConversationRequest): Promise<ConversationResponse> => {
    return new Promise((resolve, reject) => {
        CustomAxios.post(API_SERVICE_URL + '/conversations', { externalConversationId, userId, sessionId, message }, { withCredentials: true })
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};
export const getPaginatedConversations = async ({
    limit,
    offset,
    sortBy = 'desc',
}: {
    limit: number;
    offset: number;
    sortBy?: 'asc' | 'desc';
}): Promise<{ conversations: ConversationResponse[]; total: number }> => {
    return new Promise((resolve, reject) => {
        CustomAxios.get(API_SERVICE_URL + `/conversations?limit=${limit}&offset=${offset}&sortBy=${sortBy}`, { withCredentials: true })
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};

export const getElevenLabsConversation = async (conversationId: string): Promise<{ messages: Conversation[] }> => {
    return new Promise((resolve, reject) => {
        CustomAxios.get(API_SERVICE_URL + `/conversations/elevenlabs/${conversationId}`, { withCredentials: true })
            .then(response => {
                resolve(response.data);
            })
            .catch(error => {
                reject(error);
            });
    });
};
