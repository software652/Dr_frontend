import React from 'react';
import { SignUp } from '@components/SignUp';

export default function SignUpPage() {
    return (
        <main className="sign-up-page auth-page-glass">
            <div className="auth-bg-blobs" aria-hidden>
                <div className="auth-blob auth-blob-1" />
                <div className="auth-blob auth-blob-2" />
                <div className="auth-blob auth-blob-3" />
                <div className="auth-blob auth-blob-4" />
            </div>
            <SignUp />
        </main>
    );
}
