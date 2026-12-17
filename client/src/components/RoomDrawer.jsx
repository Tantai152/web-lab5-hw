import { useState } from 'react';

const ROOMS = [
  { id: 'appeal-hub', label: '#JusticeForHimassTanVuu' },
  { id: 'hen-ho-khong-yeu', label: 'Hen Ho Nhung Khong Yeu' },
];

export default function RoomDrawer({ activeRoom, onSelectRoom }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside className="room-drawer" data-open={isOpen}>
      <button
        className="drawer-toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '✕ Close Rooms' : '☰ Open Rooms'}
      </button>
      {isOpen && (
        <nav aria-label="Select chat room">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              className={`room-switch ${activeRoom === room.id ? 'active' : ''}`}
              onClick={() => onSelectRoom(room.id)}
              aria-pressed={activeRoom === room.id}
            >
              {room.label}
            </button>
          ))}
        </nav>
      )}
    </aside>
  );
}