'use client';
import './editReportCard.scss';
import colors from '@theme/colors.module.scss';

import React, { useCallback, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { ToothPositioning } from '@components/Dashboard/InteractiveAvatar/DynamicUpload/ToothPositioning';
import { AttachedImages } from '@components/Dashboard/InteractiveAvatar/Messenger/AttachedImages';
import { Attachment } from '@components/Dashboard/InteractiveAvatar/Messenger/Attachment';
import { isAPIError } from '@helpers/isApiError';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from '@library/Button';
import { CustomCheckBox } from '@library/CustomCheckBox';
import CustomInput from '@library/CustomInput';
import Typography from '@library/Typography';
import { uploadAssets } from '@services/api/data';
import { updateReportSchema, uploadFieldSchema } from '@utils/schema';
import { Infer } from 'next/dist/compiled/superstruct';

import { MAX_UPLOAD_SIZE } from '@/config';

export const EditReportCard = ({
    fields,
    onSave,
}: {
    fields: {
        diagnosis: string;
        reportType: string;
        image?: {
            url: string;
            filename: string;
            originalFilename: string;
            size: number;
        };
        selectedTooth: string;
        age?: number;
        treatment?: string;
        name?: string;
        numberingSystem: string;
    };
    onSave: (data: Infer<typeof updateReportSchema> & { images?: string[] }) => Promise<void>;
}) => {
    const { diagnosis, reportType, image, selectedTooth, age, name, numberingSystem, treatment } = fields;

    const [isLoading, startTransaction] = useTransition();
    const maxUploadSizeMB = Math.floor(MAX_UPLOAD_SIZE / (1024 * 1024));
    const [images, setImages] = React.useState<Array<{ url: string; filename: string; originalFilename: string; size: number }> | undefined>(image && [image]);
    const [isUploading, startUploading] = useTransition();

    const {
        resetField,
        register,
        setError,
        handleSubmit,
        reset,
        watch,
        clearErrors,
        formState: { errors, touchedFields, isValid, isDirty, dirtyFields },
    } = useForm({
        resolver: yupResolver(updateReportSchema),
        mode: 'onChange',
        shouldFocusError: false,
        defaultValues: {
            name,
            age: age?.toString(),
            numberingSystem: numberingSystem as any,
            reportType: reportType as any,
            diagnosis,
            treatment,
            selectedTooths: selectedTooth.split(',').map(tooth => tooth.trim()),
        },
    });
    const uploadField = watch();
    const handleSingleImageAttachment = useCallback(
        (file: (File | string)[]) => {
            clearErrors('root');
            startUploading(async () => {
                try {
                    const uploadableFiles = file.filter((item): item is File => item instanceof File);
                    if (uploadableFiles.length <= 0) {
                        setError('root', { message: 'No valid files selected', type: 'file' });
                        return;
                    }
                    const isFileSizeExceeded = uploadableFiles.some(image => image.size > MAX_UPLOAD_SIZE);
                    if (isFileSizeExceeded) {
                        setError('root', {
                            type: 'file',
                            message: `File size should not exceed ${maxUploadSizeMB}MB`,
                        });
                        return;
                    }
                    const response = await uploadAssets({ files: uploadableFiles });
                    setImages(response.data);
                } catch (error: any) {
                    if (isAPIError(error)) {
                        setError('root', { message: error.response.data.error_message });
                    }
                }
            });
        },
        [setError, clearErrors, maxUploadSizeMB],
    );

    const removeImage = useCallback(
        (index: number) => {
            setError('root', { message: 'Missing Report image', type: 'file' });
            setImages([]);
        },
        [setError],
    );
    const handleSendmessage = handleSubmit(data => {
        if (image && Array.isArray(images) && !images[0].url) {
            setError('root', { message: 'Missing Report image', type: 'file' });
            return;
        }
        let isImageAltered = false;
        if (Array.isArray(images) && images.length > 0 && images[0].url !== image?.url) {
            isImageAltered = true;
        }

        if (Object.keys(touchedFields).length <= 0 && !isImageAltered) {
            setError('root', { message: 'No Changes' });
            setTimeout(() => {
                setError('root', { message: '' });
            }, 2000);
            return;
        }
        startTransaction(async () => {
            await onSave({
                ...data,
                ...(isImageAltered && Array.isArray(images) && images[0] && { image: images[0] }),
            });
            reset();
        });
    });
    return (
        <div className="edit-report-card">
            <form onSubmit={handleSendmessage} className="edit-form">
                {image && (
                    <div className="report">
                        {<Typography type="p3" weight="regular" text="Image" color={colors.Gray3} as="p" />}
                        {(Array.isArray(images) && images.length > 0) || isUploading ? (
                            <AttachedImages images={images} removeImage={removeImage} isLoading={isUploading} />
                        ) : (
                            <Attachment handleAttachment={handleSingleImageAttachment} />
                        )}
                        {errors.root?.message && errors.root.type === 'file' && <Typography type="caption" weight="regular" text={errors.root.message} color={'red'} as="p" />}
                    </div>
                )}
                <div className="outer">
                    <div className="left">
                        <div className="info">
                            {name && (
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
                            )}
                            {!!age && (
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
                            )}
                        </div>
                        {reportType && (
                            <div className="type">
                                <CustomCheckBox
                                    isRequired
                                    options={[
                                        { label: 'Photo', value: 'Image' },
                                        { label: 'X-Ray', value: 'XRay' },
                                    ]}
                                    {...register('reportType', {
                                        onChange: () => {
                                            resetField('numberingSystem');
                                            resetField('selectedTooths', { defaultValue: [] });
                                        },
                                    })}
                                    style={{
                                        minWidth: '66px',
                                    }}
                                    label="type"
                                    labelElement={<Typography type="p3" weight="regular" text="Type" color={colors.Gray3} as="p" />}
                                    checkedValues={
                                        Array.isArray(uploadField.reportType) && uploadField.reportType.length > 0 ? uploadField.reportType.filter(Boolean) : [uploadField.reportType].filter(Boolean)
                                    }
                                    allowOne
                                    error={errors.reportType?.message}
                                />
                            </div>
                        )}

                        {['FDI', 'Universal'].includes(fields.numberingSystem) && (
                            <div className="numberingSystem">
                                <CustomCheckBox
                                    isRequired
                                    options={[
                                        { label: 'FDI', value: 'FDI' },
                                        { label: 'Universal (UTN)', value: 'Universal' },
                                    ]}
                                    {...register('numberingSystem', {
                                        onChange: () => {
                                            resetField('selectedTooths', { defaultValue: [] });
                                        },
                                    })}
                                    label="numberingSystem"
                                    labelElement={<Typography type="p3" weight="regular" text="Notation" color={colors.Gray3} as="p" />}
                                    style={{
                                        minWidth: '66px',
                                    }}
                                    checkedValues={
                                        Array.isArray(uploadField.numberingSystem) && uploadField.numberingSystem.length > 0 ? uploadField.numberingSystem : [uploadField.numberingSystem || '']
                                    }
                                    allowOne
                                    error={errors.numberingSystem?.message}
                                />
                            </div>
                        )}

                        {uploadField.numberingSystem && selectedTooth && (
                            <div className={`selection `}>
                                <Typography type="p3" weight="regular" text="Select Teeth" color={colors.Gray3} as="p" />
                                <ToothPositioning
                                    error={errors.selectedTooths?.message}
                                    {...register('selectedTooths')}
                                    selectedTooths={(Array.isArray(uploadField.selectedTooths) && (uploadField.selectedTooths?.filter(Boolean) as string[])) || []}
                                    notation={uploadField.numberingSystem || 'Universal'}
                                />
                            </div>
                        )}
                        {diagnosis && (
                            <div className="diagnosis">
                                <CustomInput
                                    type="text"
                                    as="textarea"
                                    placeholder="Enter the patient's diagnosis"
                                    label="Diagnosis"
                                    inputMode="text"
                                    labelStyle={{ color: colors.Gray3 }}
                                    isRequired
                                    {...register('diagnosis')}
                                    error={errors?.diagnosis?.message}
                                    groupClass={errors?.diagnosis?.message ? 'error' : ''}
                                />
                            </div>
                        )}
                        {treatment && (
                            <div className="diagnosis">
                                <CustomInput
                                    type="text"
                                    as="textarea"
                                    placeholder="Enter the patient's treatment plan"
                                    label="Treatment Plan"
                                    inputMode="text"
                                    labelStyle={{ color: colors.Gray3 }}
                                    isRequired
                                    {...register('treatment')}
                                    error={errors?.treatment?.message}
                                    groupClass={errors?.treatment?.message ? 'error' : ''}
                                />
                            </div>
                        )}
                    </div>
                </div>
                {errors.root?.message && errors.root.type !== 'file' && <Typography type={'caption'} weight={'light'} text={errors.root.message} color="red" id="error-message" />}

                <Button
                    label={<Typography type="p3" weight="regular" text={isLoading ? 'Updating...' : 'Update'} color="white" />}
                    buttonType="primary"
                    id="upload-btn"
                    type="submit"
                    backgroundColor={colors.Gray2}
                    backgroundColorOnHover={colors.Gray3}
                    disabled={isLoading || !!errors.root?.message}
                    disable={!!errors.root?.message}
                />
            </form>
        </div>
    );
};
