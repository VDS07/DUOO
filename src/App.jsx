import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import LobbyView from './views/LobbyView.jsx';
import RoomView from './views/RoomView.jsx';
import VictoryView from './views/VictoryView.jsx';
import { getSessionId, getSavedName, savePlayerName } from './lib/session.js';
import { playSfx, isMuted, setMuted } from './lib/sfx.js';

export default function App() {
  const socketRef = useRef(null);
  const activeRoomCodeRef = useRef(null);
  const playerNameRef = useRef('');
  const [socketInstance, setSocketInstance] = useState(null);
  const [room, setRoom] = useState(null);
  const [playerName, setPlayerName] = useState(() => getSavedName());
  const [joinError, setJoinError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [muted, setMutedState] = useState(() => isMuted());
  const [emotes, setEmotes] = useState([]);

  useEffect(() => {
    activeRoomCodeRef.current = room?.code || null;
  }, [room?.code]);

  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);

  const handleToggleMute = () => {
    const next = setMuted(!muted);
    setMutedState(next);
  };

  const handleNameChange = (name) => {
    setPlayerName(name);
    savePlayerName(name);
  };

  // Initialize Socket.IO connection over WebSocket transport
  useEffect(() => {
    const socket = io(window.location.origin, {
      path: '/api/socket-io',
      addTrailingSlash: false,
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });
    socketRef.current = socket;
    setSocketInstance(socket);

    socket.on('connect', () => {
      setJoinError('');
      // Automatically rejoin active room after reconnect / max-duration rollover
      const code = activeRoomCodeRef.current;
      if (code) {
        socket.emit('join_room', {
          code,
          name: playerNameRef.current || undefined,
          sessionId: getSessionId(),
        });
      }
    });

    socket.on('connect_error', (err) => {
      setConnecting(false);
      setJoinError(`Connection issue: ${err?.message || 'Unable to reach live game server'}. Retrying...`);
    });

    socket.on('disconnect', () => {
      setConnecting(false);
    });

    socket.on('room_state', (snap) => {
      setRoom(snap);
      setJoinError('');
      setConnecting(false);
    });

    socket.on('sfx', ({ sound }) => {
      playSfx(sound);
    });

    socket.on('action_error', ({ error }) => {
      playSfx('error');
      setJoinError(error || 'Invalid move');
      setTimeout(() => setJoinError(''), 2500);
    });

    socket.on('room_emote', (em) => {
      playSfx('click');
      setEmotes((prev) => [...prev.slice(-4), em]);
      setTimeout(() => {
        setEmotes((prev) => prev.filter((x) => x.id !== em.id));
      }, 3000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleJoinRoom = useCallback(
    (code) => {
      const cleaned = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleaned.length !== 5) {
        playSfx('error');
        setJoinError('Enter a valid 5-character Room Code (e.g. K7P2M).');
        return;
      }
      const socket = socketRef.current;
      if (!socket || !socket.connected) {
        playSfx('error');
        setConnecting(false);
        socket?.connect();
        setJoinError('Still connecting to the live game server. Please try again in a moment.');
        return;
      }
      setJoinError('');
      setConnecting(true);
      socket.timeout(6000).emit(
        'join_room',
        {
          code: cleaned,
          name: playerName || undefined,
          sessionId: getSessionId(),
        },
        (err, res) => {
          setConnecting(false);
          if (err) {
            playSfx('error');
            setJoinError('Server timed out while joining the room. Please try again.');
            return;
          }
          if (!res?.ok) {
            playSfx('error');
            setJoinError(res?.error || 'Could not join room.');
          } else {
            playSfx('join');
            setRoom(res.room);
            const url = new URL(window.location.href);
            url.searchParams.set('join', res.room.code);
            window.history.replaceState({}, '', url.toString());
          }
        }
      );
    },
    [playerName]
  );

  // Auto-join from URL ?join=K7P2M
  useEffect(() => {
    if (!socketInstance) return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('join');
    if (code && code.trim().length === 5 && !room) {
      const tryJoin = () => handleJoinRoom(code);
      if (socketInstance.connected) {
        tryJoin();
      } else {
        socketInstance.once('connect', tryJoin);
        return () => socketInstance.off('connect', tryJoin);
      }
    }
  }, [socketInstance]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreateRoom = (gameId, preferredCode) => {
    playSfx('click');
    const socket = socketRef.current;
    if (!socket || !socket.connected) {
      playSfx('error');
      setConnecting(false);
      socket?.connect();
      setJoinError('Still connecting to the live game server. Please try again in a moment.');
      return;
    }
    setJoinError('');
    setConnecting(true);
    socket.timeout(6000).emit(
      'create_room',
      {
        gameId,
        code: preferredCode,
        name: playerName || undefined,
        sessionId: getSessionId(),
      },
      (err, res) => {
        setConnecting(false);
        if (err) {
          playSfx('error');
          setJoinError('Server timed out while creating the room. Please try again.');
          return;
        }
        if (res?.ok) {
          playSfx('join');
          setRoom(res.room);
          const url = new URL(window.location.href);
          url.searchParams.set('join', res.room.code);
          window.history.replaceState({}, '', url.toString());
        } else {
          playSfx('error');
          setJoinError('Could not create room. Please try again.');
        }
      }
    );
  };

  const handleLeave = () => {
    playSfx('click');
    socketRef.current?.emit('leave_room');
    setRoom(null);
    setEmotes([]);
    const url = new URL(window.location.href);
    url.searchParams.delete('join');
    window.history.replaceState({}, '', url.toString());
  };

  const handleAction = (action) => {
    socketRef.current?.emit('game_action', action);
  };

  const handleSwitchGame = (gameId) => {
    playSfx('click');
    socketRef.current?.emit('switch_game', { gameId });
  };

  const handleRematch = () => {
    playSfx('click');
    socketRef.current?.emit('rematch');
  };

  const handleEndMatch = () => {
    playSfx('win');
    socketRef.current?.emit('end_match');
  };

  const handleSendEmote = (text) => {
    socketRef.current?.emit('send_emote', { text });
  };

  if (!room) {
    return (
      <LobbyView
        playerName={playerName}
        onNameChange={handleNameChange}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        joinError={joinError}
        muted={muted}
        onToggleMute={handleToggleMute}
        connecting={connecting}
      />
    );
  }

  if (room.view === 'victory') {
    return (
      <VictoryView
        room={room}
        onLeave={handleLeave}
        onRematch={handleRematch}
        onSwitchGame={handleSwitchGame}
      />
    );
  }

  return (
    <RoomView
      room={room}
      socket={socketInstance}
      emotes={emotes}
      onLeave={handleLeave}
      onAction={handleAction}
      onSwitchGame={handleSwitchGame}
      onRematch={handleRematch}
      onEndMatch={handleEndMatch}
      onSendEmote={handleSendEmote}
      muted={muted}
      onToggleMute={handleToggleMute}
    />
  );
}
