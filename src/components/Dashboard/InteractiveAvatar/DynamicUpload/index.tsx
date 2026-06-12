'use client';
import './dynamicUpload.scss';
import colors from '@theme/colors.module.scss';

import React, { Fragment, useCallback, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import toast, { Toaster } from 'react-hot-toast';
import { AttachedImages } from '@components/Dashboard/InteractiveAvatar/Messenger/AttachedImages';
import { Attachment } from '@components/Dashboard/InteractiveAvatar/Messenger/Attachment';
import { isAPIError } from '@helpers/isApiError';
import { yupResolver } from '@hookform/resolvers/yup';
import { MessageAttachments } from '@hooks/interactive-avatar/context';
import { useInteractiveAvatarContext } from '@hooks/interactive-avatar/interactiveAvatarContext';
import { Button } from '@library/Button';
import { CustomCheckBox } from '@library/CustomCheckBox';
import CustomInput from '@library/CustomInput';
import { Modal } from '@library/Modal';
import Typography from '@library/Typography';
import { uploadAssets } from '@services/api/data';
import { getAnalysisResult } from '@services/api/results';
import { uploadFieldSchema } from '@utils/schema';

import { MAX_UPLOAD_SIZE } from '@/config';

import { ToothPositioning } from './ToothPositioning';

type DynamicUploadProps = {
    onMessage: (message: string, attachments?: MessageAttachments) => void;
};

export const DynamicUpload: React.FC<DynamicUploadProps> = ({ onMessage }) => {
    const { isUploadDialogBoxopen, setIsUploadDialogBoxopen, setReport, setShowTranscriptionIcon } = useInteractiveAvatarContext();
    const [isLoading, startTransaction] = useTransition();
    const [isUploading, startUploading] = useTransition();
    const maxUploadSizeMB = Math.floor(MAX_UPLOAD_SIZE / (1024 * 1024));
    const [uploadedUrls, setUploadedUrls] = React.useState<
        {
            url: string;
            filename: string;
            originalFilename: string;
            size: number;
        }[]
    >([]);

    const {
        resetField,
        register,
        setError,
        clearErrors,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(uploadFieldSchema),
        mode: 'onChange',
        shouldFocusError: false,
        defaultValues: {},
    });

    const handleImageAttachment = useCallback(
        (file: File[]) => {
            startUploading(async () => {
                try {
                    const isFileSizeExceeded = file.some((image: File) => image.size > MAX_UPLOAD_SIZE);
                    if (isFileSizeExceeded) {
                        setError('root', {
                            type: 'file',
                            message: `File size should not exceed ${maxUploadSizeMB}MB`,
                        });
                        setTimeout(() => {
                            clearErrors('root');
                        }, 3000);
                        return;
                    }
                    const response = await uploadAssets({ files: file });
                    setUploadedUrls(response.data);
                    clearErrors('root');
                } catch (error: any) {
                    if (isAPIError(error)) {
                        setError('root', {
                            type: 'file',
                            message: error.response.data.error_message,
                        });
                        setTimeout(() => {
                            clearErrors('root');
                        }, 3000);
                    }
                }
            });
        },
        [clearErrors, maxUploadSizeMB, setError],
    );

    const removeImage = useCallback((index: number) => {
        setUploadedUrls(prevImages => prevImages.filter((_, i) => i !== index));
    }, []);
    const uploadField = watch();

    const handleSendmessage = handleSubmit(data => {
        startTransaction(async () => {
            if (uploadedUrls.length > 0) {
                try {
                    const response = await getAnalysisResult({
                        images: uploadedUrls.map(image => image.url),
                        resultType: data.variant,
                        resultVariant: data.model === 'Advance' ? 'advanced' : 'basic',
                        metadata: {
                            name: data.name,
                            age: Number(data.age),
                            imageType: data.type === 'XRay' ? 'xray' : 'image',
                            notation: data.notation === 'FDI' ? 'FDI' : 'UTN',
                            selectedTooth: data.selectedTooths ? data.selectedTooths?.sort().join(', ') : '',
                        },
                    });

                    console.log('response', response);
                    const diagnosis = response?.diagnosis;
                    const treatment = response?.treatment;
                    const err = response?.error;

                    if (err) {
                        toast.error(err);
                    } else {
                        console.log('message', diagnosis);
                        toast.success(`Analysis completed in ${response.analysisTime} seconds`);

                        onMessage(
                            `User Uploaded Response: ${data.variant === 'diagnosis' ? diagnosis : data.variant === 'treatment' ? treatment : 'Diagnosis: ' + diagnosis + ' Treatment: ' + treatment}`,
                            {
                                files: uploadedUrls.map(image => image.url),
                                type: 'image',
                                count: uploadedUrls.length,
                                prompt: '',
                            },
                        );
                        setReport({
                            age: Number(data.age),
                            name: data.name,
                            diagnosis: diagnosis || '',
                            treatment: treatment || '',
                            reportType: data.type,
                            image: uploadedUrls[0],
                            numberingSystem: data.notation || '',
                            selectedTooth: data.selectedTooths ? data.selectedTooths?.sort().join(', ') : '',
                        });
                    }

                    console.log('response', response);
                } catch (err: any) {
                    if (isAPIError(err)) {
                        setError('root', { message: err.response.data.error_message, type: 'file' });
                    }
                } finally {
                    if (uploadedUrls.length > 0) {
                        setUploadedUrls([]);
                    }
                    reset();
                    setIsUploadDialogBoxopen(false);
                    setShowTranscriptionIcon(true);
                }
            } else {
                setError('root', { message: 'Please attach a report', type: 'file' });
                return;
            }
            return;
        });
    });
    return (
        <Fragment>
            <Toaster position="top-right" reverseOrder={false} />
            {isUploadDialogBoxopen && (
                <Modal
                    handleModal={() => {
                        setIsUploadDialogBoxopen(false);
                        setShowTranscriptionIcon(true);
                        reset();
                        setUploadedUrls([]);
                    }}
                    isCloseIcon={!isUploading}
                    className="dynamic-upload-modal"
                >
                    <form onSubmit={handleSendmessage} className="dynamic-upload-container">
                        <Typography type="p1" weight="regular" text="Generate a new report" color={colors.Gray3} as="h3" />

                        <div className="report">
                            <Typography type="p3" weight="regular" text="Attach a report" color={colors.Gray3} as="p" />
                            {(Array.isArray(uploadedUrls) && uploadedUrls.length > 0) || isUploading ? (
                                <AttachedImages images={uploadedUrls} removeImage={removeImage} isLoading={isUploading} />
                            ) : (
                                <Attachment handleAttachment={handleImageAttachment as any} />
                            )}
                            {errors.root?.message && errors.root.type === 'file' && <Typography type="caption" weight="regular" text={errors.root.message} color={'red'} as="p" />}
                        </div>
                        <div className="outer">
                            <div className="left">
                                <div className="info">
                                    <CustomInput
                                        type="text"
                                        placeholder="Enter the patient's name"
                                        label="Name"
                                        inputMode="text"
                                        labelStyle={{ color: colors.Gray3 }}
                                        isRequired
                                        {...register('name')}
                                        error={errors?.name?.message}
                                        groupClass={errors?.name?.message ? 'error' : ''}
                                    />
                                    <CustomInput
                                        type="tel"
                                        inputMode="numeric"
                                        placeholder="Enter the patient's age"
                                        label="Age"
                                        isRequired
                                        labelStyle={{ color: colors.Gray3 }}
                                        min={1}
                                        max={99}
                                        maxLength={2}
                                        {...register('age')}
                                        error={errors?.age?.message}
                                        groupClass={errors?.age?.message ? 'error' : ''}
                                    />
                                </div>
                                <div className="type">
                                    <CustomCheckBox
                                        isRequired
                                        options={[
                                            { label: 'Photo', value: 'Image' },
                                            { label: 'X-Ray', value: 'XRay' },
                                            // { label: 'CBCT', value: 'CBCT' },
                                        ]}
                                        {...register('type', {
                                            onChange: () => {
                                                resetField('xray');
                                                resetField('notation');
                                                resetField('selectedTooths');
                                                resetField('cbct');
                                            },
                                        })}
                                        style={{
                                            minWidth: '66px',
                                        }}
                                        label="type"
                                        labelElement={<Typography type="p3" weight="regular" text="Type" color={colors.Gray3} as="p" />}
                                        checkedValues={Array.isArray(uploadField.type) && uploadField.type.length > 0 ? uploadField.type : [uploadField.type]}
                                        allowOne
                                        error={errors.type?.message}
                                    />
                                </div>

                                {uploadField.type === 'XRay' && (
                                    <div className="xray">
                                        <CustomCheckBox
                                            isRequired
                                            options={[
                                                { label: 'Periapical', value: 'Periapical' },
                                                { label: 'Bitewing', value: 'Bitewing' },
                                                { label: 'Panoramic', value: 'Panoramic' },
                                            ]}
                                            {...register('xray')}
                                            label="xray"
                                            labelElement={<Typography type="p3" weight="regular" text="X-Ray" color={colors.Gray3} as="p" />}
                                            style={{
                                                minWidth: '66px',
                                            }}
                                            checkedValues={Array.isArray(uploadField.xray) && uploadField.xray.length > 0 ? uploadField.xray : [uploadField.xray || '']}
                                            allowOne
                                            error={errors.xray?.message}
                                        />
                                    </div>
                                )}

                                {uploadField.type === 'CBCT' && (
                                    <div className="xray">
                                        <CustomCheckBox
                                            isRequired
                                            options={[
                                                { label: 'Upper', value: 'Upper' },
                                                { label: 'Lower', value: 'Lower' },
                                                { label: 'Both', value: 'Both' },
                                            ]}
                                            {...register('cbct', {})}
                                            label="cbct"
                                            labelElement={<Typography type="p3" weight="regular" text="CBCT" color={colors.Gray3} as="p" />}
                                            style={{
                                                minWidth: '66px',
                                            }}
                                            checkedValues={Array.isArray(uploadField.cbct) && uploadField.cbct.length > 0 ? uploadField.cbct : [uploadField.cbct || '']}
                                            allowOne
                                            error={errors.xray?.message}
                                        />
                                    </div>
                                )}
                                {uploadField.type === 'XRay' && (
                                    <div className="notation">
                                        <CustomCheckBox
                                            isRequired
                                            options={[
                                                { label: 'FDI', value: 'FDI' },
                                                { label: 'Universal (UTN)', value: 'Universal' },
                                            ]}
                                            {...register('notation', {
                                                onChange: () => {
                                                    resetField('selectedTooths');
                                                },
                                            })}
                                            label="notation"
                                            labelElement={<Typography type="p3" weight="regular" text="Notation" color={colors.Gray3} as="p" />}
                                            style={{
                                                minWidth: '66px',
                                            }}
                                            checkedValues={Array.isArray(uploadField.notation) && uploadField.notation.length > 0 ? uploadField.notation : [uploadField.notation || '']}
                                            allowOne
                                            error={errors.notation?.message}
                                        />
                                    </div>
                                )}
                                {uploadField.type === 'XRay' && uploadField.notation && (
                                    <div className={`selection `}>
                                        <Typography type="p3" weight="regular" text="Select Teeth" color={colors.Gray3} as="p" />
                                        <ToothPositioning
                                            error={errors.selectedTooths?.message}
                                            {...register('selectedTooths')}
                                            selectedTooths={(Array.isArray(uploadField.selectedTooths) && (uploadField.selectedTooths?.filter(Boolean) as string[])) || []}
                                            notation={uploadField.notation || 'Universal'}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="report-variant">
                            <CustomCheckBox
                                options={[
                                    { label: 'Diagnosis', value: 'diagnosis' },
                                    { label: 'Treatment', value: 'treatment' },
                                    { label: 'Both', value: 'both' },
                                ]}
                                isRequired
                                style={{
                                    minWidth: '66px',
                                }}
                                {...register('variant')}
                                label="Report Preference"
                                labelElement={<Typography type="p3" weight="regular" text=" Diagnosis Preference" color={colors.Gray3} as="p" />}
                                checkedValues={Array.isArray(uploadField.variant) && uploadField.variant.length > 0 ? uploadField.variant : [uploadField.variant || '']}
                                allowOne
                                error={errors.variant?.message}
                            />
                        </div>

                        <div className="report-type">
                            <CustomCheckBox
                                options={[
                                    { label: 'Basic', value: 'Basic' },
                                    { label: 'Detailed', value: 'Advance' },
                                ]}
                                isRequired
                                style={{
                                    minWidth: '66px',
                                }}
                                {...register('model')}
                                label="Preference"
                                labelElement={<Typography type="p3" weight="regular" text=" Diagnosis Preference" color={colors.Gray3} as="p" />}
                                checkedValues={Array.isArray(uploadField.model) && uploadField.model.length > 0 ? uploadField.model : [uploadField.model || '']}
                                allowOne
                                error={errors.model?.message}
                            />
                        </div>

                        <Button
                            label={<Typography type="p3" weight="regular" text={isLoading ? 'Analyzing...' : 'Analyze'} color="white" />}
                            buttonType="primary"
                            id="upload-btn"
                            type="submit"
                            backgroundColor={colors.Gray2}
                            backgroundColorOnHover={colors.Gray3}
                            disabled={isLoading}
                        />
                        {errors?.root?.message && errors.root.type !== 'file' && <Typography type="caption" weight="light" text={errors?.root?.message} color="red" id="error-message" />}
                    </form>
                </Modal>
            )}
        </Fragment>
    );
};
