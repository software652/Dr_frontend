import './attachedImages.scss';
import colors from '@theme/colors.module.scss';

import React from 'react';
import Close from '@assets/icons/close.svg';
import { formatSize } from '@helpers/formatSize';
import { Loader } from '@library/Loader';
import Typography from '@library/Typography';
import Image from 'next/image';

export const AttachedImages = React.memo(
    ({
        images,
        removeImage,
        style,
        isLoading,
    }: {
        images?: Array<{
            filename: string;
            originalFilename: string;
            url: string;
            size: number;
        }>;
        removeImage: (index: number) => void;
        isLoading?: boolean;
        style?: React.CSSProperties;
    }) => {
        return (
            <div className="attached-images" style={style}>
                {(isLoading || (Array.isArray(images) && images?.length <= 0)) && <Loader borderTopColor={colors.Gray2} borderSize="2px" width="12px" height="12px" padding="8px" />}
                {Array.isArray(images) &&
                    !isLoading &&
                    images.map((image, index) => {
                        return (
                            <div className="image" key={index}>
                                {image.url && <Image key={index} src={image.url} alt={`Attached Image ${index}`} width={60} height={60} />}
                                <div className="description">
                                    <>
                                        {image?.filename && <Typography type="caption" weight="regular" text={image.filename} color={'#254156'} as="p" />}
                                        {image?.size && <Typography type="caption" weight="light" text={formatSize(image.size)} color={'#254156'} as="span" />}
                                    </>
                                </div>
                                <Close
                                    onClick={() => {
                                        removeImage(index);
                                    }}
                                />
                            </div>
                        );
                    })}
            </div>
        );
    },
);
AttachedImages.displayName = 'AttachedImages';
