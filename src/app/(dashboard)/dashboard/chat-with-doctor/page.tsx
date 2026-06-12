'use client';
import { InteractiveAvatar } from '@components/Dashboard/InteractiveAvatar';
import { StickyChat } from '@components/Dashboard/StickyChat';
import { StreamingAvatarProvider } from '@hooks/interactive-avatar';
import { useInteractiveAvatarContext } from '@hooks/interactive-avatar/interactiveAvatarContext';

export default function ChatWithDoctorPage() {
    const { showTranscriptionIcon } = useInteractiveAvatarContext();
    return (
        <main className="doctor-screen-main">
            <StreamingAvatarProvider basePath={process.env.NEXT_PUBLIC_HEYGEN_URL}>
                <InteractiveAvatar />
                {showTranscriptionIcon && <StickyChat />}
            </StreamingAvatarProvider>
        </main>
    );
}
