import { Instagram, Facebook, Youtube, Send } from 'lucide-react';
import { unsplash, wikimedia } from './images';

/* Navigation links – `id` must match the section id on the page */
export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'about', label: 'About' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export const CONTACT_INFO = {
  address: '12 Amir Temur Avenue, Yunusabad district, Tashkent, Uzbekistan',
  phone: '+998 71 200 00 00',
  phoneHref: 'tel:+998712000000',
  email: 'hello@nazirabegim.uz',
  mapQuery: 'Amir Temur Square, Tashkent',
};

export const WORKING_HOURS = [
  { days: 'Monday – Friday', hours: '10:00 – 23:00' },
  { days: 'Saturday – Sunday', hours: '09:00 – 00:00' },
];

/* Telegram has no brand icon in lucide, so the "Send" (paper plane) icon is used */
export const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com/', icon: Instagram },
  { label: 'Facebook', href: 'https://facebook.com/', icon: Facebook },
  { label: 'Telegram', href: 'https://t.me/', icon: Send },
  { label: 'YouTube', href: 'https://youtube.com/', icon: Youtube },
];

/* Gallery images. `span` controls the bento-style grid layout on large screens */
export const GALLERY_IMAGES = [
  {
    id: 1,
    src: unsplash('photo-1517248135467-4c7edcad34c4', 1400),
    alt: 'Main dining hall with warm lights and wooden tables',
    span: 'sm:col-span-2 sm:row-span-2',
  },
  {
    id: 2,
    src: wikimedia('Plov Tashkent.jpg', 1200),
    alt: 'Freshly cooked Tashkent plov served on a ceramic plate',
    span: '',
  },
  {
    id: 3,
    src: wikimedia('Shashlik.jpg', 1200),
    alt: 'Lamb shashlik skewers grilling over hot coals',
    span: '',
  },
  {
    id: 4,
    src: unsplash('photo-1414235077428-338989a2e8c0', 1200),
    alt: 'Elegantly set table ready for an evening dinner',
    span: 'sm:row-span-2',
  },
  {
    id: 5,
    src: wikimedia('Uzbek Manti (bright).jpg', 1200),
    alt: 'Hand-made steamed manti dumplings',
    span: '',
  },
  {
    id: 6,
    src: unsplash('photo-1466978913421-dad2ebd01d17', 1200),
    alt: 'Our chefs preparing dishes in the open kitchen',
    span: 'sm:col-span-2',
  },
  {
    id: 7,
    src: wikimedia("Teapot with glass 'piala'.jpg", 1200),
    alt: 'Green tea poured into a traditional piala cup',
    span: '',
  },
  {
    id: 8,
    src: unsplash('photo-1555396273-367ea4eb4db5', 1200),
    alt: 'Cozy terrace seating area in the evening',
    span: '',
  },
];

export const REVIEWS = [
  {
    id: 1,
    name: 'Dilnoza Karimova',
    location: 'Tashkent',
    rating: 5,
    date: 'October 2026',
    text: 'The plov tastes exactly like my grandmother used to make. Warm atmosphere, attentive staff and the tea is always hot. Our family’s favourite place!',
  },
  {
    id: 2,
    name: 'James Whitaker',
    location: 'London, UK',
    rating: 5,
    date: 'September 2026',
    text: 'Best meal of our Uzbekistan trip. The manti and shashlik were incredible, and the interior with suzani embroidery is simply beautiful.',
  },
  {
    id: 3,
    name: 'Aziz Rahimov',
    location: 'Samarkand',
    rating: 4,
    date: 'September 2026',
    text: 'Lagman with real hand-pulled noodles – you can taste the difference. Generous portions and fair prices. Will definitely come back.',
  },
  {
    id: 4,
    name: 'Elena Petrova',
    location: 'Almaty',
    rating: 5,
    date: 'August 2026',
    text: 'We celebrated our anniversary here. The staff prepared a lovely table and the honey medovik was the perfect ending. Highly recommended!',
  },
  {
    id: 5,
    name: 'Kenji Watanabe',
    location: 'Tokyo, Japan',
    rating: 5,
    date: 'July 2026',
    text: 'Samsa straight from the tandoor – crispy, juicy, unforgettable. The waiters kindly explained every dish to us. A true taste of Uzbek hospitality.',
  },
  {
    id: 6,
    name: 'Malika Usmonova',
    location: 'Bukhara',
    rating: 5,
    date: 'June 2026',
    text: 'Shurpa on a cold evening is pure comfort. Clean, cozy and welcoming – it feels like visiting relatives.',
  },
];

