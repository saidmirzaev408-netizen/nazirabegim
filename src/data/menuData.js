import { wikimedia } from './images';

/* ------------------------------------------------------------------ */
/*  Menu categories – the `id` is used by the filter logic in Menu.jsx */
/* ------------------------------------------------------------------ */
export const categories = [
  { id: 'all', label: 'All' },
  { id: 'starters', label: 'Starters' },
  { id: 'mains', label: 'Main Dishes' },
  { id: 'shashlik', label: 'Shashlik & Grill' },
  { id: 'soups', label: 'Soups' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'drinks', label: 'Drinks' },
];

/* Currency formatting – change here to switch e.g. to USD */
export const CURRENCY = "so'm";
export const formatPrice = (price) =>
  `${price.toLocaleString('en-US').replace(/,/g, ' ')} ${CURRENCY}`;

/* ------------------------------------------------------------------ */
/*  Dishes – every photo matches its exact Uzbek dish                  */
/* ------------------------------------------------------------------ */
export const menuItems = [
  // ---------- Starters ----------
  {
    id: 1,
    name: 'Samsa',
    category: 'starters',
    description:
      'Flaky puff pastry baked against the walls of our clay tandoor, filled with juicy lamb, onion and cumin.',
    price: 18000,
    image: wikimedia('Samsa.jpg'),
    badge: 'Bestseller',
    time: 15,
    rating: 4.9,
  },
  {
    id: 2,
    name: 'Norin',
    category: 'starters',
    description:
      'Festive cold dish of thin hand-cut noodles mixed with finely sliced boiled horse meat and onion.',
    price: 52000,
    image: wikimedia('Саксаул Ресторан, naryn soup with horse-meat qazı and noodles.jpg'),
    badge: 'Traditional',
    time: 10,
    rating: 4.7,
  },
  {
    id: 3,
    name: 'Achichuk Salad',
    category: 'starters',
    description:
      'Sun-ripened tomatoes, sweet onion and hot pepper with fresh basil – the perfect partner for Plov.',
    price: 22000,
    image: wikimedia("'Achchiq-chuchuk' - uzbek salad.jpg"),
    time: 5,
    rating: 4.6,
  },
  {
    id: 4,
    name: 'Tandoor Non',
    category: 'starters',
    description:
      'Golden round Uzbek bread stamped with a traditional chekich pattern and sprinkled with sesame.',
    price: 8000,
    image: wikimedia('Uzbek bread, obi non, lepyoshka in tandyr oven.jpg'),
    time: 10,
    rating: 4.8,
  },

  // ---------- Main dishes ----------
  {
    id: 5,
    name: 'Tashkent Plov',
    category: 'mains',
    description:
      'Our signature dish: devzira rice slow-cooked in a kazan with lamb, yellow carrots, chickpeas and quail eggs.',
    price: 65000,
    image: wikimedia('Plov Tashkent.jpg'),
    badge: "Chef's Pick",
    time: 20,
    rating: 5.0,
  },
  {
    id: 6,
    name: 'Manti',
    category: 'mains',
    description:
      'Large hand-pleated steamed dumplings with minced lamb, onion and pumpkin, served with suzma and herbs.',
    price: 48000,
    image: wikimedia('Uzbek Manti (bright).jpg'),
    badge: 'Popular',
    time: 25,
    rating: 4.9,
  },
  {
    id: 7,
    name: 'Lagman',
    category: 'mains',
    description:
      'Hand-pulled noodles topped with stir-fried beef, bell peppers, radish and a rich, garlicky sauce.',
    price: 45000,
    image: wikimedia('Lagman.jpg'),
    badge: 'Spicy',
    time: 18,
    rating: 4.8,
  },
  // ---------- Shashlik & Grill ----------
  {
    id: 8,
    name: 'Lamb Shashlik (Kuskovoy)',
    category: 'shashlik',
    description:
      'Marinated lamb skewers grilled over saxaul wood coals, served with pickled onion and fresh non.',
    price: 32000,
    image: wikimedia('Lamb Shashlik on Bread Roundal.jpg'),
    badge: 'Grill',
    time: 20,
    rating: 4.9,
  },
  {
    id: 21,
    name: 'Qiyma Shashlik (Lyulya)',
    category: 'shashlik',
    description:
      'Juicy hand-minced lamb and tail-fat kebab seasoned with cumin and coriander, grilled over glowing coals.',
    price: 28000,
    image: wikimedia('Azerbaijani lyulya kebab.jpg'),
    badge: 'Bestseller',
    time: 18,
    rating: 4.9,
  },
  {
    id: 22,
    name: 'Chicken Shashlik',
    category: 'shashlik',
    description:
      'Tender chicken thigh pieces marinated in yogurt, paprika and garlic, charred to golden perfection.',
    price: 26000,
    image: wikimedia('Chicken shashlik (Homemade).jpg'),
    badge: 'Popular',
    time: 18,
    rating: 4.8,
  },
  {
    id: 23,
    name: 'Jigar Shashlik (Liver)',
    category: 'shashlik',
    description:
      'Traditional Uzbek lamb liver and tail-fat skewers grilled on mangal, served with sumac onion.',
    price: 27000,
    image: wikimedia(
      'Jigar Uzbek Shashlik from Liver and Fat Tail Grilled on Skewers on Mangal over Charcoal Outdoor Barbecue Newton Massachusetts.jpg',
    ),
    badge: 'Traditional',
    time: 15,
    rating: 4.8,
  },
  {
    id: 24,
    name: 'Lamb Ribs Shashlik',
    category: 'shashlik',
    description:
      'Succulent marinated lamb rack chops roasted over saxaul embers for a smoky crust and tender center.',
    price: 46000,
    image: wikimedia('Rib Lamb Chops (8350596958).jpg'),
    badge: "Chef's Pick",
    time: 25,
    rating: 5.0,
  },
  {
    id: 25,
    name: 'Mangal Veggie Shashlik',
    category: 'shashlik',
    description:
      'Char-grilled eggplant, bell peppers, ripe tomatoes and mushrooms brushed with herb garlic oil.',
    price: 22000,
    image: wikimedia('Grilled vegetables.jpg'),
    badge: 'Grill',
    time: 15,
    rating: 4.7,
  },
  {
    id: 9,
    name: 'Kazan Kabob',
    category: 'mains',
    description:
      'Tender lamb ribs and crispy potatoes fried together in a cast-iron kazan with onion rings.',
    price: 72000,
    image: wikimedia('Qozon kabob (Uzbek national cuisine).jpg'),
    time: 30,
    rating: 4.7,
  },
  {
    id: 10,
    name: 'Dimlama',
    category: 'mains',
    description:
      'Slow-braised beef with cabbage, potatoes, carrots, peppers and tomatoes in their own juices.',
    price: 55000,
    image: wikimedia('Dimlama (3705612088).jpg'),
    time: 35,
    rating: 4.6,
  },

  // ---------- Soups ----------
  {
    id: 11,
    name: 'Shurpa',
    category: 'soups',
    description:
      'Clear, hearty lamb broth with large chunks of meat, potatoes, carrots and chickpeas, finished with dill.',
    price: 38000,
    image: wikimedia('Afghani Shorba with Kandahari Naan.JPG'),
    badge: "Chef's Pick",
    time: 15,
    rating: 4.9,
  },
  {
    id: 12,
    name: 'Mastava',
    category: 'soups',
    description:
      'Thick rice soup with beef, vegetables and tomato, served with a spoonful of cool suzma.',
    price: 34000,
    image: wikimedia('Mastava.jpg'),
    time: 15,
    rating: 4.7,
  },
  {
    id: 13,
    name: 'Chuchvara Soup',
    category: 'soups',
    description:
      'Tiny handmade dumplings in a fragrant broth with black pepper, fresh herbs and sour cream.',
    price: 36000,
    image: wikimedia('Chuchvara.jpg'),
    time: 20,
    rating: 4.8,
  },

  // ---------- Desserts ----------
  {
    id: 14,
    name: 'Chak-Chak',
    category: 'desserts',
    description:
      'Crispy fried dough pearls bound with warm honey and decorated with walnuts and dried apricots.',
    price: 24000,
    image: wikimedia('Chak-chak sweet.jpg'),
    badge: 'Sweet',
    time: 5,
    rating: 4.8,
  },
  {
    id: 15,
    name: 'Uzbek Halva',
    category: 'desserts',
    description:
      'Melt-in-the-mouth sesame and sugar halva with pistachios, served with a pot of green tea.',
    price: 20000,
    image: wikimedia('Halva.jpg'),
    time: 5,
    rating: 4.6,
  },
  {
    id: 16,
    name: 'Honey Medovik',
    category: 'desserts',
    description:
      "Grandmother Nazira's layered honey cake with soft sour-cream filling and caramel crumbs.",
    price: 28000,
    image: wikimedia('Medovik.jpg'),
    badge: 'New',
    time: 5,
    rating: 4.9,
  },

  // ---------- Drinks ----------
  {
    id: 17,
    name: "Ko'k Choy (Green Tea)",
    category: 'drinks',
    description:
      'Traditional Uzbek green tea served in a hand-painted choynak with pialas – the heart of every meal.',
    price: 12000,
    image: wikimedia('Cup of green tea and tea pot on table.jpg'),
    badge: 'Classic',
    time: 5,
    rating: 4.9,
  },
  {
    id: 18,
    name: 'Ayran',
    category: 'drinks',
    description: 'Chilled, lightly salted yogurt drink with fresh mint – refreshing after spicy food.',
    price: 14000,
    image: wikimedia('Fresh ayran.jpg'),
    time: 3,
    rating: 4.5,
  },
  {
    id: 19,
    name: 'Pomegranate Juice',
    category: 'drinks',
    description: 'Freshly pressed Fergana Valley pomegranates – deep ruby, sweet and tangy.',
    price: 26000,
    image: wikimedia('Pomegranate Juice (2019).jpg'),
    time: 5,
    rating: 4.8,
  },
  {
    id: 20,
    name: 'Homemade Kompot',
    category: 'drinks',
    description: 'Lightly sweet drink of simmered dried apricots, cherries and apples, served chilled.',
    price: 16000,
    image: wikimedia('Kompot.jpg'),
    time: 3,
    rating: 4.6,
  },
];
