import { SignIn } from '@components/SignIn';

export default function HomePage() {
    return (
        <main className="sign-in-page auth-page-glass">
            <div className="auth-bg-blobs" aria-hidden>
                <div className="auth-blob auth-blob-1" />
                <div className="auth-blob auth-blob-2" />
                <div className="auth-blob auth-blob-3" />
                <div className="auth-blob auth-blob-4" />
            </div>
            <SignIn />
        </main>
    );
}
