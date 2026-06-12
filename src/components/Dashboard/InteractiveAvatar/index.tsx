'use client';
import './interactiveAvatar.scss';

import React, { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import Disconnect from '@assets/icons/disconnect.svg';
import Mic from '@assets/icons/mic.svg';
import MutedMic from '@assets/icons/mutedMic.svg';
import { DefaultPrompts } from '@components/Dashboard/InteractiveAvatar/DefaultPrompts';
import { DynamicUpload } from '@components/Dashboard/InteractiveAvatar/DynamicUpload';
import { EndCallNotification } from '@components/Dashboard/InteractiveAvatar/EndCallNotification';
import { useConversation } from '@elevenlabs/react';
import { getAudioStream } from '@helpers/getMediaStream';
import { AvatarQuality, StartAvatarRequest, VoiceChatTransport } from '@heygen/streaming-avatar';
import { useDashboardSettings } from '@hooks/contexts/dashboardContext';
import { StreamingAvatarSessionState, useInterrupt, useStreamingAvatarSession, useVoiceChat } from '@hooks/interactive-avatar';
import { useStreamingAvatarContext } from '@hooks/interactive-avatar/context';
import { useInteractiveAvatarContext } from '@hooks/interactive-avatar/interactiveAvatarContext';
import { useConversationMessages } from '@hooks/interactive-avatar/useConversationMessage';
import { useTextChat } from '@hooks/interactive-avatar/useTextChat';
import { useProfile } from '@hooks/useProfile';
import { Button } from '@library/Button';
import { Modal } from '@library/Modal';
import Typography from '@library/Typography';
import { createHeygenToken } from '@services/api/createHeygenToken';
import { generateReportPdf } from '@services/api/generateReportPdf';
import { closeSession, createSession } from '@services/api/sessions';
import { useQueryClient } from '@tanstack/react-query';

import { CONVO_AGENT_ID, HEYGEN_AVATAR_ID } from '@/config';

import { MemoizedChatBox } from './MemoizedChatbox';
import { Placeholder } from './Placeholder';

const DEFAULT_CONFIG: StartAvatarRequest = {
    quality: AvatarQuality.High,
    avatarName: HEYGEN_AVATAR_ID,
    language: 'en',
    voiceChatTransport: VoiceChatTransport.WEBSOCKET,
    voice: {
        voiceId: '88bd633b88bf4ea799a60c90f01c2d9e',
        elevenlabsSettings: {
            similarity_boost: 1,
            stability: 0.75,
        },
    },
};

export const InteractiveAvatar: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
    const [muteMic, setMuteMic] = useState(false);
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const hegenToken = useRef<string | null>(null);
    const sessionId = useRef<string | null>(null);
    const conversationId = useRef<string | null>(null);

    const [connectionEstablished, setConnectionEstablished] = useState(false);
    const { conversationMessages: messages, setConversationMessages: setMessages } = useConversationMessages();
    const [isLoading, startTrxn] = useTransition();
    const [isEndCallLoading, startEndCallTrxn] = useTransition();
    const queryClient = useQueryClient();

    const { avatarRef, stream, startAvatar, stopAvatar, sessionState, sessionId: videoSessionId } = useStreamingAvatarSession();
    const { interrupt } = useInterrupt();
    const { startVoiceChat, stopVoiceChat, muteInputAudio, unmuteInputAudio } = useVoiceChat();
    const { isAvatarTalking } = useStreamingAvatarContext();
    const { repeatMessageSync } = useTextChat();
    const { setStreamed, isUploadDialogBoxopen, cleanUpCommonContext, report, setReport, isTranscriptionOpen, setShowTranscriptionIcon } = useInteractiveAvatarContext();
    const [isThinking, setIsThinking] = useState(false);
    const [endCallAlert, setEndCallAlert] = useState(false);
    const [isDownloading, startDownloadTrxn] = useTransition();
    const { profile } = useProfile();
    const { setActiveSidebar, clearSettings } = useDashboardSettings();

    useEffect(() => {
        (async () => {
            try {
                if (!hegenToken.current) {
                    hegenToken.current = await createHeygenToken();
                }
            } catch (err: any) {
                console.error('Token prefetch failed', err);
            }
        })();
    }, []);

    const conversations = useConversation({
        dynamicVariables: {
            user_name: profile?.username || '',
        },
        micMuted: muteMic,
        onConnect: async id => {
            conversationId.current = id.conversationId;
        },
        onError: msg => console.error('[Error]', msg),
        onMessage: async msg => {
            if (msg.source === 'ai' && avatarRef.current) {
                try {
                    if (!isThinking) setIsThinking(true);
                    await repeatMessageSync(msg.message);
                    setIsThinking(false);
                } catch (e: any) {
                    toast.error(e?.message || 'Failed to connect');
                }
            } else {
                setIsThinking(true);
                interrupt();
            }
            setMessages(prev => [
                ...prev,
                {
                    datetime: new Date().toISOString(),
                    ...msg,
                },
            ]);
        },

        onDisconnect: async p => {
            try {
                console.log('Disconnecting');
                await stopAvatar();
                console.log('Disconnected');
            } catch {
            } finally {
                if (p.reason !== 'user') {
                    handleStop();
                }
            }
        },
        volume: 0,
        clientTools: {
            set_diagnosis_report: async response => {
                setReport({
                    name: response?.name || '',
                    age: response?.age || 0,
                    selectedTooth: '',
                    reportType: '',
                    diagnosis: response?.data,
                    image: undefined,
                    numberingSystem: 'FDI',
                });
            },
            set_treatment_report: async response => {
                setReport({
                    name: response?.name || '',
                    age: response?.age || 0,
                    selectedTooth: '',
                    reportType: '',
                    diagnosis: '',
                    treatment: response?.data,
                    image: undefined,
                    numberingSystem: 'FDI',
                });
            },
            set_combined_report: async response => {
                setReport({
                    name: response?.name || '',
                    age: response?.age || 0,
                    selectedTooth: '',
                    reportType: '',
                    diagnosis: response?.diagnosis,
                    treatment: response?.treatment,
                    image: undefined,
                    numberingSystem: 'FDI',
                });
            },
        },
    });

    const { status, isSpeaking, sendUserMessage, sendContextualUpdate, sendUserActivity } = conversations;

    const isVideoStreamed = useMemo(() => {
        return avatarRef.current && status === 'connected' && connectionEstablished;
    }, [avatarRef, status, connectionEstablished]);

    const handleEndCall = useCallback(() => {
        setEndCallAlert(true);
    }, []);

    const handleEndCancelCall = useCallback(() => {
        setEndCallAlert(false);
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages]);

    useEffect(() => {
        if (stream && videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(async () => {
                toast.error('Failed to play video');
                await handleStop();
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stream]);

    const handleStart = () => {
        startTrxn(async () => {
            setActiveSidebar(false);
            if (status === 'connected') {
                try {
                    await conversations.endSession();
                } catch {}
            }

            if (sessionState === StreamingAvatarSessionState.CONNECTED) {
                await stopAvatar();
            }

            try {
                if (!hegenToken.current) {
                    hegenToken.current = await createHeygenToken();
                }
                const { sessionId: newSessionId } = await startAvatar(DEFAULT_CONFIG, hegenToken.current);

                setConnectionEstablished(true);

                await getAudioStream();
                await startVoiceChat(!muteMic);

                const [_, session] = await Promise.all([conversations.startSession({ agentId: CONVO_AGENT_ID }), createSession({ externalSessionId: newSessionId || '' })]);
                sessionId.current = session.sessionId;
                setStreamed(true);
                toast.success('Connected');
            } catch (err: any) {
                toast.error(err?.message || 'Failed to start session');
                setConnectionEstablished(false);
                clearSettings();
                avatarRef.current = null;
                sessionId.current = null;
                await stopAvatar();
                hegenToken.current = null;
            } finally {
                document.body.classList.add('overflow-hidden');
                setActiveSidebar(false);
            }
        });
    };
    const handleStop = useCallback(() => {
        setConnectionEstablished(false);
        startEndCallTrxn(async () => {
            try {
                setMessages([]);
                await Promise.all([conversations.endSession(), stopAvatar()]);
            } catch (err) {
                toast.error('Failed to stop session');
            } finally {
                if (sessionId.current && conversationId.current) {
                    await closeSession({ sessionId: sessionId.current, externalConversationId: conversationId.current || '', message: messages.filter(m => !m.attachments) });
                    sessionId.current = null;
                    conversationId.current = null;
                }
                hegenToken.current = null;
                handleEndCancelCall();
                stopVoiceChat();
                document.body.classList.remove('overflow-hidden');
                setMuteMic(false);
                setIsThinking(false);
                cleanUpCommonContext();
                clearSettings();
                setShowTranscriptionIcon(true);
                queryClient.invalidateQueries({ queryKey: ['conversations'] });
                setTimeout(() => {
                    if (videoRef.current) {
                        videoRef.current.srcObject = null;
                    }
                    if (avatarRef.current) {
                        avatarRef.current = null;
                    }
                }, 10);
            }
        });
    }, [
        avatarRef,
        conversations,
        stopAvatar,
        stopVoiceChat,
        handleEndCancelCall,
        cleanUpCommonContext,
        clearSettings,
        setMessages,
        sessionId,
        conversationId,
        messages,
        startEndCallTrxn,
        setIsThinking,
        queryClient,
        setShowTranscriptionIcon,
    ]);

    const handleMute = useCallback(() => {
        setMuteMic(prev => {
            const nextMuteState = !prev;
            if (nextMuteState) {
                muteInputAudio();
            } else {
                unmuteInputAudio();
            }
            return nextMuteState;
        });
    }, [muteInputAudio, unmuteInputAudio]);

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        if (isUploadDialogBoxopen) {
            interval = setInterval(() => {
                sendContextualUpdate('User uploading image, please wait.');
                sendUserActivity();
            }, 5000);
        }
        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
    }, [isUploadDialogBoxopen, sendContextualUpdate, sendUserActivity]);

    useEffect(() => {
        if (sessionState === StreamingAvatarSessionState.INACTIVE && status === 'connected') {
            try {
                handleStop();
            } catch {}
        }
    }, [sessionState, status, handleStop]);

    const generateDiagnosisReport = useCallback(() => {
        startDownloadTrxn(async () => {
            try {
                if (!report) return;
                await generateReportPdf({
                    diagnosis: report?.diagnosis || '',
                    ...(report.treatment && { treatment: report?.treatment }),
                    image: report?.image,
                    reportType: report?.reportType,
                    selectedTooth: report?.selectedTooth,
                    age: Number(report?.age || 0),
                    name: report?.name || '',
                    numberingSystem: report.numberingSystem || '',
                });
                setReport(null);
                queryClient.invalidateQueries({ queryKey: ['your-reports'] });
            } catch (e: any) {
                toast.error(e?.message || 'Failed to generate PDF');
            }
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [report, setReport]);
    return (
        <>
            <Toaster position="top-right" reverseOrder={false} />
            <section className={`voice-chat-bot ${isTranscriptionOpen && isVideoStreamed ? 'open' : 'close'}`}>
                <div className="bot-left">
                    <Modal style={{ display: isVideoStreamed ? 'flex' : 'none' }} className="avatar-modal">
                        <div className="avatar-video-wrapper">
                            <video ref={videoRef} playsInline style={{ display: isVideoStreamed ? 'block' : 'none' }}>
                                <track kind="captions" />
                            </video>

                            {isVideoStreamed && (
                                <div className="status-wrapper">
                                    <div style={{ backgroundColor: isAvatarTalking ? 'green' : isThinking ? 'orange' : 'red' }} className="status-dot" />
                                    <Typography type={'caption'} weight={'regular'} text={isAvatarTalking ? 'Speaking...' : isThinking ? 'Thinking...' : 'Listening...'} as="p" color="black" />
                                </div>
                            )}
                            {isVideoStreamed && (
                                <div className="actions">
                                    <div className="action-icons">
                                        <Button label="" backgroundColor="#651C18" onClick={() => handleEndCall()} leftIcon={Disconnect} backgroundColorOnHover="red" id="disconnect-btn" />
                                    </div>
                                    <div className="action-icons">
                                        <Button label="" backgroundColor={'#333537'} onClick={handleMute} leftIcon={muteMic ? MutedMic : Mic} backgroundColorOnHover="gray" id="mute-btn" />
                                    </div>
                                </div>
                            )}
                        </div>
                        {isThinking && (
                            <Typography
                                type={'caption'}
                                weight={'light'}
                                text={`Responses may take a few seconds longer than usual. Please don't quit the app.`}
                                color="black"
                                className="response-delay-note"
                            />
                        )}
                        {isVideoStreamed && report && (
                            <DefaultPrompts
                                prompts={[
                                    {
                                        text: 'Download your PDF report',
                                        action: () => generateDiagnosisReport(),
                                        isLoading: isDownloading,
                                    },
                                ]}
                            />
                        )}
                    </Modal>

                    {!isVideoStreamed && <Placeholder status={status} connectionEstablished={connectionEstablished} isLoading={isLoading} isSpeaking={isSpeaking} handleStart={handleStart} />}
                </div>
            </section>
            <DynamicUpload
                onMessage={(m, attachments) => {
                    setIsThinking(true);
                    sendUserMessage(m);
                    setMessages(prev => [...prev, { message: m, attachments, source: 'user', datetime: new Date().toLocaleString() }]);
                }}
            />

            <MemoizedChatBox
                isWindowOpen={!!isVideoStreamed}
                onMessage={(m, attachments) => {
                    setIsThinking(true);
                    interrupt();
                    sendUserMessage(m);
                    setMessages(prev => [...prev, { message: m, attachments, source: 'user', datetime: new Date().toLocaleString() }]);
                }}
                onContextualUpdate={m => {
                    sendContextualUpdate(m);
                    sendUserActivity();
                }}
            />
            {endCallAlert && (
                <Modal handleModal={handleEndCancelCall} isCloseIcon className="end-call-modal">
                    <EndCallNotification onCancel={handleEndCancelCall} onEndCall={handleStop} isLoading={isEndCallLoading} />
                </Modal>
            )}
            {children}
        </>
    );
};
