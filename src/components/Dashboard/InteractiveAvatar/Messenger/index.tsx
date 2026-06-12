'use client';
import './messenger.scss';

import React, { useEffect } from 'react';
import AttachmentIcon from '@assets/icons/attachment.svg';
import Send from '@assets/icons/send.svg';
import { MessageAttachments } from '@hooks/interactive-avatar/context';
import { useInteractiveAvatarContext } from '@hooks/interactive-avatar/interactiveAvatarContext';
import { Button } from '@library/Button';
import Typography from '@library/Typography';

export const Messenger = React.memo(({ onMessage, onContextualUpdate }: { onContextualUpdate: (message: string) => void; onMessage: (message: string, attachments?: MessageAttachments) => void }) => {
    const [inputMessage, setInputMessage] = React.useState('');
    const [images, setImages] = React.useState<File[]>([]);
    const [isLoading, startTransaction] = React.useTransition();
    const { setIsUploadDialogBoxopen, setIsTranscriptionOpen, setShowTranscriptionIcon } = useInteractiveAvatarContext();

    useEffect(() => {
        return () => {
            setImages([]);
            setInputMessage('');
        };
    }, []);

    const handleSendmessage = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!inputMessage.length || !inputMessage.trim().length) {
            return;
        }
        startTransaction(() => {
            onMessage(inputMessage);
            setInputMessage('');
        });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputMessage(e.target.value);
    };

    const handleImageAttachment = (file: File[]) => {
        setIsUploadDialogBoxopen(true);
        setIsTranscriptionOpen(false);
        setShowTranscriptionIcon(false);
    };

    return (
        <>
            {/* <AttachedImages images={images} removeImage={removeImage} /> */}
            {isLoading && images.length > 0 && <Typography type="caption" weight="light" text="Processing..." as="strong" id="thinking" />}
            <form className="messenger" onSubmit={handleSendmessage}>
                <input type="text" placeholder="Type your message here" id="message-input" value={inputMessage} onChange={handleInputChange} />
                <AttachmentIcon onClick={handleImageAttachment} />
                <Button
                    label=""
                    backgroundColor={'#658192'}
                    leftIcon={Send}
                    backgroundColorOnHover={'#254156'}
                    id="send-btn"
                    type="submit"
                    isLoading={isLoading}
                    disable={isLoading}
                    disabled={isLoading}
                />
            </form>
        </>
    );
});

Messenger.displayName = 'Messenger';
