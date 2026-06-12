'use client';
import './signin.scss';
import colors from '@theme/colors.module.scss';

import React from 'react';
import { useForm } from 'react-hook-form';
import Google from '@assets/icons/google.svg';
import { TransparentLoaderModal } from '@components/Dashboard/Global/TransparentLoaderModal';
import { OneTapGoogleLogin } from '@components/Dashboard/OneTapGoogleLogin';
import { ROUTES } from '@constants/routes';
import { stylize } from '@functions/stylize';
import { LocalStorage, setStorageKey } from '@helpers/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigation } from '@hooks/useNavigation';
import { Button } from '@library/Button';
import CustomInput from '@library/CustomInput';
import Typography from '@library/Typography';
import { View } from '@library/View';
import { useGoogleLogin } from '@react-oauth/google';
import { basicAuthLogin, loginWithGoogle } from '@services/api/auth';
import { loginSchema } from '@utils/schema';
import Image from 'next/image';
import Link from 'next/link';
import * as yup from 'yup';

type SignInProps = {
    children?: React.ReactNode;
};

export const SignIn: React.FC<SignInProps> = () => {
    const router = useNavigation();
    const [isGoogleSignInLoading, startGoogleSignInTrxn] = React.useTransition();
    const login = useGoogleLogin({
        flow: 'auth-code',
        ux_mode: 'popup',
        onSuccess: tokenResponse => {
            startGoogleSignInTrxn(async () => {
                try {
                    const code = tokenResponse.code;
                    if (code) {
                        const { accessToken } = await loginWithGoogle({ code });
                        setStorageKey(LocalStorage.ACCESS_TOKEN, accessToken);
                        router.push(ROUTES.DASHBOARD);
                    }
                } catch (error) {
                    console.error(error);
                } finally {
                }
            });
        },
    });
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setError,
    } = useForm<yup.InferType<typeof loginSchema>>({
        resolver: yupResolver(loginSchema),
        mode: 'onChange',
    });
    const [isLoading, startTransition] = React.useTransition();

    const onSubmit = handleSubmit(data => {
        startTransition(async () => {
            try {
                const { email, password } = data;
                console.log(email, password);

                const response = await basicAuthLogin(data);

                if (response.accessToken) {
                    setStorageKey(LocalStorage.ACCESS_TOKEN, response.accessToken);
                    reset();
                    router.push(ROUTES.DASHBOARD);
                } else {
                    setError('root', { message: 'Invalid credentials' });
                }
            } catch (error: any) {
                setError('root', { message: error?.response?.data?.error_message || error?.message || 'something went wrong' });
            } finally {
                setTimeout(() => {
                    setError('root', { message: '' });
                }, 3000);
            }
        });
        return;
    });
    return (
        <>
            {isGoogleSignInLoading && <TransparentLoaderModal />}
            <View className="signin-container" as={'section'}>
                <OneTapGoogleLogin startGoogleSignInTrxn={startGoogleSignInTrxn} />
                <div className="signin-wrapper">
                    <div className="signin-logo">
                        <Image src="/icons/mainLogo.png" alt="dr. E" width={100} height={100} className="signin-logo-img" />
                    </div>
                    <div className="title-container">
                        <Typography type="h3" weight="semibold" text="Welcome back" color="black" as="h1" />
                    </div>

                    <div className="oauth-options">
                        <Button
                            label={<Typography type="p2" weight="regular" text="Sign in with Google" color="black" />}
                            buttonType="primary"
                            id="login-with-btn"
                            type="button"
                            backgroundColor={'white'}
                            backgroundColorOnHover={colors.B0}
                            style={{ border: `1px solid ${colors.B3}` }}
                            leftIcon={Google}
                            onClick={() => login()}
                        />
                    </div>
                    <div className="line-breaker">
                        <Typography type="caption" weight="light" text={<span>Continue with email</span>} color="gray" as="strong" />
                    </div>
                    <form method="POST" onSubmit={onSubmit} id="signin-form">
                        <CustomInput
                            type="email"
                            placeholder="Enter your email"
                            label="Email"
                            {...register('email')}
                            error={errors?.email?.message}
                            groupClass={errors?.email?.message ? 'error' : ''}
                        />
                        <div className="password-field-wrapper">
                            <div className="password-label-row">
                                <Typography type="p3" weight="regular" text="Password" as="strong" color="black" />
                                <Link href="#" className="forgot-password-link">
                                    Forgot your password?
                                </Link>
                            </div>
                            <CustomInput
                                label={''}
                                type="password"
                                placeholder="Enter your password"
                                {...register('password')}
                                error={errors?.password?.message}
                                groupClass={errors?.password?.message ? 'error' : ''}
                                hasEye
                            />
                        </div>
                        <Button
                            label={<Typography type="p2" weight="regular" text="Sign in" color="white" />}
                            buttonType="primary"
                            id="signin-btn"
                            type="submit"
                            isLoading={isLoading}
                            className="signin-btn auth-btn-primary"
                        />
                        {errors?.root?.message && <Typography type="caption" weight="light" text={errors?.root?.message} color="red" as="small" />}
                    </form>
                    <div className="navigation">
                        <Typography type="p3" weight="regular" text={stylize(`Don't have an account?{link-1}Sign up{/link-1}`, [ROUTES.SIGN_UP])} color="black" as="strong" />
                    </div>
                </div>
            </View>
        </>
    );
};
