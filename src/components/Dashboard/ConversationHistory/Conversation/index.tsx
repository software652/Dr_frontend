import './conversation.scss';
import colors from '@theme/colors.module.scss';

import React from 'react';
import Arrow from '@assets/icons/rightArrow.svg';
import { Conversation as ConversationType } from '@hooks/interactive-avatar/context';
import Typography from '@library/Typography';

export const Conversation = ({ convoId, dateTime, isSelected, onSelect }: { item: ConversationType[]; convoId: string; dateTime: string; isSelected: boolean; onSelect: () => void }) => {
    return (
        <div
            className={`conversation-outer-wrapper ${isSelected ? 'selected' : ''}`}
            onClick={e => {
                e.stopPropagation();
                onSelect();
            }}
        >
            <div className="conversation-header">
                <div className="conversation-info">
                    <Typography type="p3" weight="regular" text={convoId} color={isSelected ? colors.Gray3 : 'black'} as="p" />
                    <Typography type="caption" weight="light" text={dateTime} color="gray" as="span" />
                </div>
                <Arrow className={`arrow ${isSelected ? 'open' : ''}`} />
            </div>
        </div>
    );
};
