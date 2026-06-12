import './reportCard.scss';
import colors from '@theme/colors.module.scss';

import React from 'react';
import Download from '@assets/icons/download.svg';
import Edit from '@assets/icons/edit.svg';
import Pdf from '@assets/icons/pdf.svg';
import { Loader } from '@library/Loader';
import Typography from '@library/Typography';
import { Reports } from '@services/api/reports';
import moment from 'moment';
import { useRouter } from 'next/navigation';

type Props = {};

export const ReportCard = ({ report, onEdit, onDownload, isDownloading }: { report: Reports; isEditorMode?: boolean; onEdit?: () => void; onDownload?: () => void; isDownloading?: boolean }) => {
    const router = useRouter();
    return (
        <div className="report-card">
            <Pdf />
            <div className="info">
                <Typography type="p3" weight="regular" text={report.fileName} color="black" as="p" />
                <Typography type="caption" weight="light" text={moment(report.createdAt).format('MM/DD/YYYY')} color="gray" as="span" />
            </div>
            <div className="options">
                <Edit onClick={onEdit} />
                {!isDownloading ? (
                    <Download
                        onClick={() => {
                            onDownload ? onDownload() : router.push(report.reportUrl);
                        }}
                    />
                ) : (
                    <Loader borderTopColor={colors.Gray2} borderSize="2px" width="12px" height="12px" padding="8px" />
                )}
            </div>
        </div>
    );
};
