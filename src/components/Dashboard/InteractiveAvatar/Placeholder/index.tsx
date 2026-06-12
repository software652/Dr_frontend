import './placeholder.scss';

import React from 'react';
import DrE from '@assets/icons/drE.webp';
import { Button } from '@library/Button';
import { Typography } from '@library/Typography';
import Image from 'next/image';

type Props = {
    status: string;
    connectionEstablished: boolean;
    isLoading: boolean;
    isSpeaking: boolean;
    handleStart: () => void;
};

export const Placeholder: React.FC<Props> = ({ status, connectionEstablished, isLoading, isSpeaking, handleStart }) => {
    return (
        <div className="initial-placeholder">
            <Image className="circular-placeholder" src={DrE} alt="Circular Placeholder" />
            <div className="circular-placeholder-overlay">
                {status === 'disconnected' ? (
                    <Button
                        label={<Typography type="p3" text={connectionEstablished || isLoading ? 'Connecting…' : 'Connect'} as="span" weight="light" />}
                        backgroundColor="white"
                        onClick={handleStart}
                        backgroundColorOnHover="whitesmoke"
                        id={connectionEstablished || isLoading ? 'starting' : 'start'}
                        disable={connectionEstablished || isLoading}
                    />
                ) : (
                    <Button label={<Typography type="p3" text={isSpeaking ? 'Talk to Interrupt' : 'Listening…'} as="span" weight="light" />} backgroundColor="white" disabled id="control" />
                )}
            </div>
        </div>
    );
};
