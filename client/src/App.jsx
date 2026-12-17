import { useReducer, useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import RoomDrawer from './components/RoomDrawer.jsx';
import ChatRoom from './components/ChatRoom.jsx';
import { auth, googleProvider } from './lib/firebase.js';

const initialState = {
  user: null,
  activeRoom: 'appeal-hub',
  rooms: {
    'appeal-hub': [],
    'hen-ho-khong-yeu': [],
  },
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_ROOM':
      return { ...state, activeRoom: action.payload };
    case 'ADD_MESSAGE':
      return {
        ...state,
        rooms: {
          ...state.rooms,
          [action.payload.roomId]: [
            ...(state.rooms[action.payload.roomId] || []),
            action.payload,
          ],
        },
      };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [demoSignedIn, setDemoSignedIn] = useState(false);

  const handleDemoSignIn = () => {
    dispatch({ type: 'SET_USER', payload: { name: 'Demo User', uid: 'demo-123' } });
    setDemoSignedIn(true);
  };

  const handleGoogleSignIn = async () => {
    if (!auth) {
      alert('Firebase not initialized — demo mode only');
      return;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      dispatch({
        type: 'SET_USER',
        payload: { name: result.user.displayName, uid: result.user.uid },
      });
    } catch (err) {
      console.error('Google sign-in failed:', err.message);
    }
  };

  const handleSelectRoom = (roomId) => {
    dispatch({ type: 'SET_ROOM', payload: roomId });
  };

  const roomMessages = state.rooms[state.activeRoom] || [];

  return (
    <div className="chat-layout">
      <header className="app-header">
        <span className="app-icon">⚖️</span>
        <h1 className="app-title">#JusticeForHimassTanVuu — Multi-Room Chat</h1>
      </header>

      {/* Auth controls */}
      <div className="auth-controls">
        {!demoSignedIn ? (
          <>
            <button
              className="sign-in-button"
              onClick={handleDemoSignIn}
            >
              Demo Sign-In
            </button>
            <button
              className="sign-in-button"
              onClick={handleGoogleSignIn}
            >
              Modular Google OAuth
            </button>
          </>
        ) : (
          <span className="user-info">
            Signed in as {state.user?.name}
          </span>
        )}
      </div>

      {/* Room drawer */}
      <RoomDrawer
        activeRoom={state.activeRoom}
        onSelectRoom={handleSelectRoom}
      />

      {/* Chat room */}
      <main className="chat-main">
        <ChatRoom roomId={state.activeRoom} dispatch={dispatch} />
      </main>
    </div>
  );
}