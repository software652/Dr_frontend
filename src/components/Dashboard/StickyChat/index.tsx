'use client';
import './stickyChat.scss';

import React, { Fragment } from 'react';
import Chat from '@assets/icons/chat.svg';
import { useInteractiveAvatarContext } from '@hooks/interactive-avatar/interactiveAvatarContext';

export const StickyChat = () => {
    const { setIsTranscriptionOpen, isStreamed } = useInteractiveAvatarContext();

    return (
        <Fragment>
            {isStreamed && (
                <div
                    className="sticky-chat"
                    onClick={() => setIsTranscriptionOpen(true)}
                    role="button"
                    tabIndex={0}
                    aria-label="Open chat"
                    onKeyDown={e => e.key === 'Enter' && setIsTranscriptionOpen(true)}
                >
                    <Chat className="chat-icon" />
                </div>
            )}
        </Fragment>
    );
};
