import { useRef, useEffect } from 'react';
import Daily from '@daily-co/daily-js';
import { useCall } from '../context/CallContext';
import './CallUI.css';

export default function CallUI() {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const dailyContainerRef = useRef(null);
  const dailyCallRef = useRef(null);
  const {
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
    acceptCall,
    declineCall,
    endCall,
  } = useCall();

  const dailyRoomUrl = activeCall?.dailyRoomUrl;

  useEffect(() => {
    if (!dailyRoomUrl || !dailyContainerRef.current) return;
    const container = dailyContainerRef.current;
    const callFrame = Daily.createFrame(container, { showLeaveButton: true });
    dailyCallRef.current = callFrame;
    callFrame.join({ url: dailyRoomUrl }).catch((err) => {
      console.error('Daily join error:', err);
      setCallError?.('No se pudo unir a la videollamada.');
    });
    callFrame.on('left-meeting', () => {
      endCall?.();
    });
    return () => {
      callFrame.leave();
      callFrame.destroy();
      dailyCallRef.current = null;
    };
  }, [dailyRoomUrl, endCall, setCallError]);

  useEffect(() => {
    if (localVideoRef.current && localStream) localVideoRef.current.srcObject = localStream;
  }, [localStream]);
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) remoteVideoRef.current.srcObject = remoteStream;
  }, [remoteStream]);

  if (incomingCall) {
    return (
      <div className="call-ui-overlay">
        <div className="call-ui-modal call-ui-incoming">
          <div className="call-ui-incoming-avatar">{incomingCall.fromName?.charAt(0) || '?'}</div>
          <h3>{incomingCall.fromName} te está llamando</h3>
          <p className="call-ui-incoming-sub">Videollamada entrante</p>
          <div className="call-ui-incoming-actions">
            <button type="button" className="call-ui-btn call-ui-btn-decline" onClick={declineCall} aria-label="Rechazar">
              Rechazar
            </button>
            <button type="button" className="call-ui-btn call-ui-btn-accept" onClick={acceptCall} aria-label="Aceptar">
              Aceptar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeCall) {
    if (activeCall.dailyRoomUrl) {
      return (
        <div className="call-ui-overlay">
          <div className="call-ui-active call-ui-daily">
            <div ref={dailyContainerRef} className="call-ui-daily-container" />
            {callError && (
              <div className="call-ui-error">
                {callError}
                <button type="button" onClick={() => setCallError?.(null)}>Cerrar</button>
              </div>
            )}
          </div>
        </div>
      );
    }
    return (
      <div className="call-ui-overlay">
        <div className="call-ui-active">
          <div className="call-ui-videos">
            <div className="call-ui-video-wrap call-ui-remote">
              {remoteStream ? (
                <video ref={remoteVideoRef} autoPlay playsInline />
              ) : (
                <div className="call-ui-video-placeholder">
                  <span>Conectando con {activeCall.otherName}…</span>
                </div>
              )}
            </div>
            <div className="call-ui-video-wrap call-ui-local">
              {localStream ? (
                <video ref={localVideoRef} autoPlay playsInline muted />
              ) : null}
            </div>
          </div>
          {callError && (
            <div className="call-ui-error">
              {callError}
              <button type="button" onClick={() => setCallError(null)}>Cerrar</button>
            </div>
          )}
          <div className="call-ui-controls">
            <button
              type="button"
              className={`call-ui-control ${isMuted ? 'call-ui-control-on' : ''}`}
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted ? 'Activar micrófono' : 'Silenciar'}
              aria-label={isMuted ? 'Activar micrófono' : 'Silenciar'}
            >
              {isMuted ? '🔇' : '🎤'}
            </button>
            <button
              type="button"
              className={`call-ui-control ${isVideoOff ? 'call-ui-control-on' : ''}`}
              onClick={() => setIsVideoOff((v) => !v)}
              title={isVideoOff ? 'Encender cámara' : 'Apagar cámara'}
              aria-label={isVideoOff ? 'Encender cámara' : 'Apagar cámara'}
            >
              {isVideoOff ? '📷' : '📹'}
            </button>
            <button
              type="button"
              className="call-ui-control call-ui-end"
              onClick={endCall}
              title="Colgar"
              aria-label="Colgar"
            >
              Colgar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
