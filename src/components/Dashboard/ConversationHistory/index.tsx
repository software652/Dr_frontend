import './conversationHistory.scss';

import React from 'react';
import Close from '@assets/icons/close.svg';
import { AttachmentHeader } from '@components/Dashboard/InteractiveAvatar/Chatbox';
import { Conversation as ConversationType } from '@hooks/interactive-avatar/context';
import { useConversationHistory } from '@hooks/useMessageHistory';
import { FallbackLine } from '@library/FallbackLine';
import Typography from '@library/Typography';
import { getElevenLabsConversation } from '@services/api/conversations';

import { Conversation } from './Conversation';

type SelectedConvo = {
    convoId: string;
    dateTime: string;
};

export const ConversationHistory = () => {
    const { conversation, convoLoading, fetchNextPage } = useConversationHistory();
    const [selectedConvo, setSelectedConvo] = React.useState<SelectedConvo | null>(null);
    const [transcriptMessages, setTranscriptMessages] = React.useState<ConversationType[]>([]);
    const [transcriptLoading, setTranscriptLoading] = React.useState(false);

    const apiTotal = conversation?.pages?.[0]?.total ?? 0;
    const hasMore = apiTotal > 10;

    const handleSelectConvo = async (convoId: string, dateTime: string) => {
        setSelectedConvo({ convoId, dateTime });
        setTranscriptMessages([]);
        setTranscriptLoading(true);
        try {
            const data = await getElevenLabsConversation(convoId);
            setTranscriptMessages(data.messages);
        } catch {
            setTranscriptMessages([]);
        } finally {
            setTranscriptLoading(false);
        }
    };

    return (
        <div className={`conversation-history ${selectedConvo ? 'transcript-open' : ''}`}>
            <div className="conversation-list">
                {convoLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                        <FallbackLine
                            key={i}
                            lineStyle={{ width: '100%', height: '80px' }}
                            containerStyle={{ width: '100%', height: '80px', borderRadius: '10px' }}
                            className="conversation-history-fallback"
                        />
                    ))
                ) : Array.isArray(conversation?.pages) ? (
                    conversation.pages.map((item, i) => (
                        <React.Fragment key={i}>
                            {Array.isArray(item.conversations) &&
                                item.conversations.length > 0 &&
                                item.conversations.map((convo, j) => (
                                    <Conversation
                                        key={`${convo.externalConversationId}-${j}`}
                                        item={[]}
                                        convoId={convo.externalConversationId}
                                        dateTime={convo.createdAt}
                                        isSelected={selectedConvo?.convoId === convo.externalConversationId}
                                        onSelect={() => handleSelectConvo(convo.externalConversationId, convo.createdAt)}
                                    />
                                ))}
                        </React.Fragment>
                    ))
                ) : (
                    <Typography className="no-chat-history" type="caption" color={'gray'} weight={'light'} text={'No chat history'} />
                )}
                {hasMore && <Typography className="view-old-chats" type="caption" color={'gray'} weight={'light'} text={'View old chats >>'} onClick={() => fetchNextPage()} />}
            </div>

            <div className={`conversation-transcript-panel ${selectedConvo ? 'open' : ''}`}>
                {selectedConvo && (
                    <>
                        <div className="conversation-transcript-panel-banner">
                            <span className="conversation-transcript-panel-id" title={selectedConvo.convoId}>
                                {selectedConvo.convoId}
                            </span>
                            <Close onClick={() => setSelectedConvo(null)} aria-label="Close transcript" />
                        </div>
                        <div className="conversation-transcript-panel-messages">
                            {transcriptLoading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <FallbackLine
                                        key={i}
                                        lineStyle={{ width: '100%', height: '50px' }}
                                        containerStyle={{ width: '100%', height: '50px', borderRadius: '8px', marginBottom: '8px' }}
                                        className="conversation-history-fallback"
                                    />
                                ))
                            ) : transcriptMessages.length === 0 ? (
                                <Typography type="caption" weight="light" text="No transcript available" color="gray" as="p" />
                            ) : (
                                transcriptMessages.map((msg, i) => (
                                    <div key={i} className={`message-wrapper ${msg.source}`}>
                                        {msg.attachments ? (
                                            <AttachmentHeader
                                                msg={{
                                                    attachments: msg.attachments,
                                                }}
                                            />
                                        ) : (
                                            <Typography type="caption" weight="light" text={msg.message} color={msg.source === 'ai' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.9)'} as="p" />
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
