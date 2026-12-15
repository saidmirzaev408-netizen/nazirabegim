import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Menu from '../components/Menu';
import Rooms from '../components/Rooms';
import Gallery from '../components/Gallery';
import Reviews from '../components/Reviews';
import ReservationForm from '../components/ReservationForm';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/ui/MobileBottomNav';
import { INITIAL_ROOMS } from '../data/roomsData';

const ROOMS_KEY = 'nazirabegim_rooms';

function readRooms() {
  try {
    const raw = localStorage.getItem(ROOMS_KEY);
    return raw ? JSON.parse(raw) : INITIAL_ROOMS;
  } catch {
    return INITIAL_ROOMS;
  }
}

export default function HomePage() {
  const [rooms, setRooms] = useState(readRooms);
  const [selectedRoom, setSelectedRoom] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
    } catch {
      // ignore
    }
  }, [rooms]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === ROOMS_KEY) setRooms(readRooms());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // When a guest completes booking a room, mark it as booked ("Band") live
  const handleRoomBooked = (roomId, time) => {
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, status: 'booked', bookedUntil: time || '22:00' } : r)),
    );
    setSelectedRoom(null);
  };

  return (
    <>
      {/* Skip link for keyboard / screen-reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-gold focus:px-5 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        <Hero />
        <About />
        <Menu />
        <Rooms rooms={rooms} onSelectRoom={setSelectedRoom} />
        <Gallery />
        <Reviews />
        <ReservationForm
          selectedRoom={selectedRoom}
          onClearRoom={() => setSelectedRoom(null)}
          onRoomBooked={handleRoomBooked}
        />
        <Contact />
      </main>

      <div className="pb-16 md:pb-0">
        <Footer />
      </div>
      <MobileBottomNav />
    </>
  );
}
