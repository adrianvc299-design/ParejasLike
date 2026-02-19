import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { supabase, useSupabase } from '../lib/supabase';

/**
 * Servidores STUN de Google para NAT traversal (ICE).
 * Múltiples URLs mejoran la probabilidad de conexión entre peers.
 */
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
];

/**
 * Señalización vía Supabase Realtime (Broadcast):
 * - call-invite: invitación a videollamada (canal user:{userId})
 * - joined: el destinatario entró al canal de la llamada (call:{callId})
 * - offer: SDP offer (creador → destinatario)
 * - answer: SDP answer (destinatario → creador)
 * - ice: ICE candidate (ambos sentidos)
 * - end-call: fin de llamada
 */
const CallContext = createContext(null);

function generateCallId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return 'call_' + crypto.randomUUID();
  }
  return 'call_' + Date.now() + '_' + Math.random().toString(36).slice(2);
}

function sdpToPayload(description) {
  if (!description) return null;
  return { type: description.type, sdp: description.sdp };
}

function iceToPayload(candidate) {
  if (!candidate) return null;
  if (typeof candidate.toJSON === 'function') return candidate.toJSON();
  return {
    candidate: candidate.candidate,
    sdpMid: candidate.sdpMid ?? null,
    sdpMLineIndex: candidate.sdpMLineIndex ?? null,
  };
}

export function CallProvider({ children }) {
  const { user } = useAuth();
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callError, setCallError] = useState(null);

  const peerRef = useRef(null);
  const callChannelRef = useRef(null);
  const userChannelRef = useRef(null);

  const cleanup = useCallback(() => {
    if (peerRef.current) {
      peerRef.current.close();
      peerRef.current = null;
    }
    if (localStream) {
      localStream.getTracks().forEach(t => t.stop());
      setLocalStream(null);
    }
    setRemoteStream(null);
    callChannelRef.current?.unsubscribe?.();
    callChannelRef.current = null;
    setActiveCall(null);
    setIncomingCall(null);
    setCallError(null);
  }, [localStream]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const dailyCreateRoomUrl = import.meta.env.VITE_DAILY_CREATE_ROOM_URL;

  useEffect(() => {
    if (!useSupabase || !supabase || !user?.id) return;
    const channel = supabase.channel(`user:${user.id}`)
      .on('broadcast', { event: 'call-invite' }, ({ payload }) => {
        setIncomingCall({
          callId: payload.callId,
          fromId: payload.fromId,
          fromName: payload.fromName || 'Alguien',
          dailyRoomUrl: payload.dailyRoomUrl || null,
        });
      })
      .subscribe();
    userChannelRef.current = channel;
    return () => {
      userChannelRef.current?.unsubscribe?.();
      userChannelRef.current = null;
    };
  }, [user?.id]);

  const startCall = useCallback(async (otherId, otherName) => {
    if (!useSupabase || !supabase || !user?.id) {
      setCallError('Videollamada requiere Supabase.');
      return;
    }
    setCallError(null);
    const callId = generateCallId();

    if (dailyCreateRoomUrl) {
      try {
        const res = await fetch(dailyCreateRoomUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `call-${callId}` }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.url) {
          setCallError(data.error || 'No se pudo crear la sala de videollamada.');
          return;
        }
        const dailyRoomUrl = data.url;
        const channel = supabase.channel(`call:${callId}`)
          .on('broadcast', { event: 'end-call' }, () => cleanup())
          .subscribe((status) => {
            if (status !== 'SUBSCRIBED') return;
            callChannelRef.current = channel;
            setActiveCall({ callId, otherId, otherName: otherName || 'Usuario', dailyRoomUrl });
            const inviteChannel = supabase.channel(`user:${otherId}`);
            inviteChannel.subscribe((inviteStatus) => {
              if (inviteStatus === 'SUBSCRIBED') {
                inviteChannel.send({
                  type: 'broadcast',
                  event: 'call-invite',
                  payload: { callId, fromId: user.id, fromName: user.name || 'Alguien', dailyRoomUrl },
                });
                setTimeout(() => inviteChannel.unsubscribe(), 500);
              }
            });
          });
      } catch (err) {
        setCallError('Error al conectar con el servidor de videollamadas.');
      }
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    } catch (e) {
      setCallError('No se pudo acceder a cámara o micrófono.');
      return;
    }
    setLocalStream(stream);
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    peerRef.current = pc;

    pc.ontrack = (e) => setRemoteStream(e.streams[0] || null);
    pc.onicecandidate = (e) => {
      if (e.candidate && callChannelRef.current) {
        const payload = iceToPayload(e.candidate);
        if (payload) {
          callChannelRef.current.send({
            type: 'broadcast',
            event: 'ice',
            payload: { candidate: payload },
          });
        }
      }
    };

    const channel = supabase.channel(`call:${callId}`)
      .on('broadcast', { event: 'joined' }, async () => {
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          const sdpPayload = sdpToPayload(pc.localDescription);
          if (sdpPayload) {
            channel.send({
              type: 'broadcast',
              event: 'offer',
              payload: { sdp: sdpPayload },
            });
          }
        } catch (err) {
          setCallError('Error al crear la oferta.');
          cleanup();
        }
      })
      .on('broadcast', { event: 'answer' }, async ({ payload }) => {
        if (!payload?.sdp) return;
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        } catch (err) {
          setCallError('Error al establecer conexión.');
        }
      })
      .on('broadcast', { event: 'ice' }, async ({ payload }) => {
        if (payload?.candidate) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
          } catch (_) {}
        }
      })
      .on('broadcast', { event: 'end-call' }, () => {
        cleanup();
      })
      .subscribe((status) => {
        if (status !== 'SUBSCRIBED') return;
        callChannelRef.current = channel;
        setActiveCall({ callId, otherId, otherName: otherName || 'Usuario' });
        const inviteChannel = supabase.channel(`user:${otherId}`);
        inviteChannel.subscribe((inviteStatus) => {
          if (inviteStatus === 'SUBSCRIBED') {
            inviteChannel.send({
              type: 'broadcast',
              event: 'call-invite',
              payload: { callId, fromId: user.id, fromName: user.name || 'Alguien' },
            });
            setTimeout(() => inviteChannel.unsubscribe(), 500);
          }
        });
      });
  }, [user?.id, user?.name, dailyCreateRoomUrl, cleanup]);

  const acceptCall = useCallback(async () => {
    const { callId, fromId, fromName, dailyRoomUrl } = incomingCall || {};
    if (!callId || !useSupabase || !supabase || !user?.id) return;
    setIncomingCall(null);
    setCallError(null);

    if (dailyRoomUrl) {
      const channel = supabase.channel(`call:${callId}`)
        .on('broadcast', { event: 'end-call' }, () => cleanup())
        .subscribe(() => {
          callChannelRef.current = channel;
          setActiveCall({ callId, otherId: fromId, otherName: fromName || 'Usuario', dailyRoomUrl });
        });
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    } catch (e) {
      setCallError('No se pudo acceder a cámara o micrófono.');
      return;
    }
    setLocalStream(stream);
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    peerRef.current = pc;

    pc.ontrack = (e) => setRemoteStream(e.streams[0] || null);
    pc.onicecandidate = (e) => {
      if (e.candidate && callChannelRef.current) {
        const payload = iceToPayload(e.candidate);
        if (payload) {
          callChannelRef.current.send({
            type: 'broadcast',
            event: 'ice',
            payload: { candidate: payload },
          });
        }
      }
    };

    const channel = supabase.channel(`call:${callId}`)
      .on('broadcast', { event: 'offer' }, async ({ payload }) => {
        if (!payload?.sdp) return;
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          const sdpPayload = sdpToPayload(pc.localDescription);
          if (sdpPayload) {
            channel.send({
              type: 'broadcast',
              event: 'answer',
              payload: { sdp: sdpPayload },
            });
          }
        } catch (err) {
          setCallError('Error al conectar.');
          cleanup();
        }
      })
      .on('broadcast', { event: 'ice' }, async ({ payload }) => {
        if (payload?.candidate) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
          } catch (_) {}
        }
      })
      .on('broadcast', { event: 'end-call' }, () => {
        cleanup();
      })
      .subscribe(() => {
        callChannelRef.current = channel;
        channel.send({
          type: 'broadcast',
          event: 'joined',
          payload: {},
        });
        setActiveCall({ callId, otherId: fromId, otherName: fromName || 'Usuario' });
      });
  }, [incomingCall, user?.id, cleanup]);

  const declineCall = useCallback(() => {
    setIncomingCall(null);
  }, []);

  const endCall = useCallback(() => {
    if (callChannelRef.current) {
      callChannelRef.current.send({
        type: 'broadcast',
        event: 'end-call',
        payload: {},
      });
    }
    cleanup();
  }, [cleanup]);

  useEffect(() => {
    if (!localStream) return;
    localStream.getAudioTracks().forEach(t => { t.enabled = !isMuted; });
  }, [localStream, isMuted]);

  useEffect(() => {
    if (!localStream) return;
    localStream.getVideoTracks().forEach(t => { t.enabled = !isVideoOff; });
  }, [localStream, isVideoOff]);

  const value = {
    incomingCall,
    activeCall,
    localStream,
    remoteStream,
    isMuted,
    setIsMuted,
    isVideoOff,
    setIsVideoOff,
    callError,
    setCallError,
    startCall,
    acceptCall,
    declineCall,
    endCall,
    canVideoCall: !!useSupabase && !!supabase && !!user?.id,
  };

  return (
    <CallContext.Provider value={value}>
      {children}
    </CallContext.Provider>
  );
}

export function useCall() {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error('useCall must be used within CallProvider');
  return ctx;
}
