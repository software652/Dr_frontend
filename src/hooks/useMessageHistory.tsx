'use client';

import { getPaginatedConversations } from '@services/api/conversations';
import { useInfiniteQuery } from '@tanstack/react-query';

import { useProfile } from './useProfile';

export function useConversationHistory() {
    const { profile } = useProfile();

    const {
        data: conversation,
        error: convoError,
        isLoading: convoLoading,
        fetchNextPage,
    } = useInfiniteQuery({
        queryKey: ['conversations'],
        queryFn: async ({ pageParam = 1 }) =>
            getPaginatedConversations({
                limit: 10,
                offset: (pageParam - 1) * 10,
                sortBy: 'desc',
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage, allPages) => {
            const totalLoaded = allPages.reduce((sum, page) => sum + page.conversations?.length, 0);
            return totalLoaded < lastPage.total ? allPages.length + 1 : undefined;
        },
        enabled: !!profile?.id,
        staleTime: 5 * 60 * 1000,
    });

    return {
        conversation,
        convoError,
        convoLoading,
        fetchNextPage,
    };
}
