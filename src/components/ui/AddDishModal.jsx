import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Sparkles, Upload, UtensilsCrossed, X } from 'lucide-react';
import useLockBodyScroll from '../../hooks/useLockBodyScroll';
import { useLanguage } from '../../context/LanguageContext';
import { wikimedia } from '../../data/images';

const MODAL_UI = {
  uz: {
    badge: 'Menyuni boshqarish',
    title: 'Yangi taom qoʻshish',
    nameLabel: 'Taom nomi',
    namePh: 'masalan, Samarqand oshi, Qiyma somsa…',
    catLabel: 'Kategoriya',
    priceLabel: 'Narxi (so\'m)',
    timeLabel: 'Vaqti (daq)',
    descLabel: 'Tavsif',
    descPh: 'Taom haqida qisqacha maʼlumot…',
    autoPhoto: 'Avtomatik rasm (nomiga qarab tanlanadi)',
    changePhoto: 'Boshqa rasm',
    uploadPhoto: 'Oʻz rasmimni yuklash',
    submit: 'Menyuga qoʻshish',
    errReq: 'Iltimos, taom nomi va narxini kiriting.',
  },
  ru: {
    badge: 'Управление меню',
    title: 'Добавить новое блюдо',
    nameLabel: 'Название блюда',
    namePh: 'например, Самаркандский плов, Самса…',
    catLabel: 'Категория',
    priceLabel: 'Цена (so\'m)',
    timeLabel: 'Время (мин)',
    descLabel: 'Описание',
    descPh: 'Краткое описание блюда…',
    autoPhoto: 'Авто-фото (подбирается по названию)',
    changePhoto: 'Другое фото',
    uploadPhoto: 'Загрузить своё',
    submit: 'Добавить в меню',
    errReq: 'Пожалуйста, укажите название и цену блюда.',
  },
  en: {
    badge: 'Menu Manager',
    title: 'Add New Dish',
    nameLabel: 'Dish name',
    namePh: 'e.g. Samarkand Plov, Lamb Samsa…',
    catLabel: 'Category',
    priceLabel: 'Price (so\'m)',
    timeLabel: 'Prep time (min)',
    descLabel: 'Description',
    descPh: 'Short description of the dish…',
    autoPhoto: 'Auto-matched photo (based on dish name)',
    changePhoto: 'Another photo',
    uploadPhoto: 'Upload own photo',
    submit: 'Add to Menu',
    errReq: 'Please enter the dish name and price.',
  },
};

/* Smart keyword → authentic photo mapping */
const KEYWORD_PHOTOS = [
  { keys: ['osh', 'plov', 'palov', 'плов'], file: 'Plov Tashkent.jpg' },
  { keys: ['somsa', 'samsa', 'самса'], file: 'Samsa.jpg' },
  { keys: ['manti', 'манты', 'манти'], file: 'Uzbek Manti (bright).jpg' },
  { keys: ['lagmon', 'lagman', 'лагман', 'лағмон'], file: 'Lagman.jpg' },
  { keys: ['jigar', 'жигар', 'печен', 'liver'], file: 'Jigar Uzbek Shashlik from Liver and Fat Tail Grilled on Skewers on Mangal over Charcoal Outdoor Barbecue Newton Massachusetts.jpg' },
  { keys: ['qiyma', 'lyulya', 'люля', 'кийма', 'qiymali'], file: 'Azerbaijani lyulya kebab.jpg' },
  { keys: ['tovuq', 'куриц', 'курин', 'chicken'], file: 'Chicken shashlik (Homemade).jpg' },
  { keys: ['qovurga', 'qovurg', 'ребр', 'рёбр', 'rib', 'chop'], file: 'Rib Lamb Chops (8350596958).jpg' },
  { keys: ['shashlik', 'шашлык', 'kebab', 'kabob', 'кабоб'], file: 'Lamb Shashlik on Bread Roundal.jpg' },
  { keys: ['qozon', 'kazan', 'казан'], file: 'Qozon kabob (Uzbek national cuisine).jpg' },
  { keys: ['dimlama', 'димлама'], file: 'Dimlama (3705612088).jpg' },
  { keys: ['shorva', 'shurpa', 'шурпа', 'шўрва', 'soup'], file: 'Afghani Shorba with Kandahari Naan.JPG' },
  { keys: ['mastava', 'мастава'], file: 'Mastava.jpg' },
  { keys: ['chuchvara', 'чучвара', 'пельмен'], file: 'Chuchvara.jpg' },
  { keys: ['norin', 'naryn', 'нарын', 'норин'], file: 'Саксаул Ресторан, naryn soup with horse-meat qazı and noodles.jpg' },
  { keys: ['non', 'лепёш', 'лепеш', 'bread', 'patir'], file: 'Uzbek bread, obi non, lepyoshka in tandyr oven.jpg' },
  { keys: ['salat', 'achichuk', 'салат', 'salad', 'sabzavot'], file: "'Achchiq-chuchuk' - uzbek salad.jpg" },
  { keys: ['chak', 'чак'], file: 'Chak-chak sweet.jpg' },
  { keys: ['halva', 'holva', 'халва'], file: 'Halva.jpg' },
  { keys: ['medovik', 'tort', 'торт', 'cake', 'pishiriq'], file: 'Medovik.jpg' },
  { keys: ['choy', 'чай', 'tea'], file: 'Cup of green tea and tea pot on table.jpg' },
  { keys: ['ayron', 'ayran', 'айран'], file: 'Fresh ayran.jpg' },
  { keys: ['anor', 'гранат', 'pomegranate', 'sharbat', 'сок', 'juice'], file: 'Pomegranate Juice (2019).jpg' },
  { keys: ['kompot', 'компот'], file: 'Kompot.jpg' },
];

const CATEGORY_FALLBACKS = {
  starters: ['Samsa.jpg', "'Achchiq-chuchuk' - uzbek salad.jpg", 'Uzbek bread, obi non, lepyoshka in tandyr oven.jpg'],
  mains: ['Plov Tashkent.jpg', 'Uzbek Manti (bright).jpg', 'Lagman.jpg', 'Qozon kabob (Uzbek national cuisine).jpg', 'Dimlama (3705612088).jpg'],
  shashlik: ['Lamb Shashlik on Bread Roundal.jpg', 'Azerbaijani lyulya kebab.jpg', 'Chicken shashlik (Homemade).jpg', 'Rib Lamb Chops (8350596958).jpg', 'Grilled vegetables.jpg'],
  soups: ['Afghani Shorba with Kandahari Naan.JPG', 'Mastava.jpg', 'Chuchvara.jpg'],
  desserts: ['Chak-chak sweet.jpg', 'Halva.jpg', 'Medovik.jpg'],
  drinks: ['Cup of green tea and tea pot on table.jpg', 'Fresh ayran.jpg', 'Pomegranate Juice (2019).jpg', 'Kompot.jpg'],
};

function pickAutoPhoto(name, category, altIndex = 0) {
  const lower = name.trim().toLowerCase();
  if (lower) {
    const match = KEYWORD_PHOTOS.find((entry) => entry.keys.some((k) => lower.includes(k)));
    if (match && altIndex === 0) return wikimedia(match.file);
  }
  const pool = CATEGORY_FALLBACKS[category] ?? CATEGORY_FALLBACKS.mains;
  return wikimedia(pool[altIndex % pool.length]);
}

export default function AddDishModal({ isOpen, onClose, onAdd }) {
  const { lang, t } = useLanguage();
  const ui = MODAL_UI[lang] ?? MODAL_UI.en;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('mains');
  const [price, setPrice] = useState('');
  const [time, setTime] = useState('20');
  const [description, setDescription] = useState('');
  const [altIndex, setAltIndex] = useState(0);
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [error, setError] = useState('');

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const previewImage = uploadedPhoto || pickAutoPhoto(name, category, altIndex);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setUploadedPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const priceNum = Number(String(price).replace(/\D/g, ''));
    if (!name.trim() || !priceNum) {
      setError(ui.errReq);
      return;
    }

    onAdd({
      id: Date.now(),
      name: name.trim(),
      category,
      description: description.trim() || `${name.trim()} — Nazirabegim`,
      price: priceNum,
      image: previewImage,
      badge: 'New',
      time: Number(time) || 20,
      rating: 5.0,
      isCustom: true,
    });

    // Reset & close
    setName('');
    setPrice('');
    setDescription('');
    setUploadedPhoto(null);
    setAltIndex(0);
    setError('');
    onClose();
  };

  const categoryOptions = ['starters', 'mains', 'shashlik', 'soups', 'desserts', 'drinks'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[80] flex animate-fade-in items-center justify-center overflow-y-auto bg-brand-brown/80 p-4 backdrop-blur-sm"
    >
      <div className="relative my-auto w-full max-w-lg animate-zoom-in overflow-hidden rounded-[2rem] border border-white/30 bg-[#0f3d21]/95 bg-gradient-to-br from-[#14532d]/95 via-[#0e3c20]/90 to-[#092815]/95 p-6 text-brand-cream shadow-2xl backdrop-blur-2xl sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-40" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-brand-cream transition-colors hover:bg-brand-gold hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-brand-gold-light">
            <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
            {ui.badge}
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">{ui.title}</h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Live Auto-Photo Preview */}
            <div className="overflow-hidden rounded-2xl border border-white/25 bg-black/25">
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <img src={previewImage} alt={name || 'Dish preview'} className="h-full w-full object-cover" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold text-brand-gold-light backdrop-blur">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {ui.autoPhoto}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setUploadedPhoto(null);
                    setAltIndex((i) => i + 1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-cream hover:bg-white/20"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {ui.changePhoto}
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/20 px-3 py-1.5 text-xs font-semibold text-brand-gold-light hover:bg-brand-gold/30">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {ui.uploadPhoto}
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs text-red-100">
                {error}
              </p>
            )}

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="dish-name" className="mb-1 block text-xs font-semibold text-brand-gold-light">
                  {ui.nameLabel} *
                </label>
                <input
                  id="dish-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setAltIndex(0);
                    setError('');
                  }}
                  placeholder={ui.namePh}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-brand-cream/50 focus:border-brand-gold-light focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="dish-cat" className="mb-1 block text-xs font-semibold text-brand-gold-light">
                  {ui.catLabel}
                </label>
                <select
                  id="dish-cat"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setAltIndex(0);
                  }}
                  className="w-full rounded-xl border border-white/20 bg-[#0d351d] px-3.5 py-2.5 text-sm text-white focus:border-brand-gold-light focus:outline-none"
                >
                  {categoryOptions.map((catId) => (
                    <option key={catId} value={catId}>
                      {t.menu.categories[catId] ?? catId}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="dish-price" className="mb-1 block text-xs font-semibold text-brand-gold-light">
                  {ui.priceLabel} *
                </label>
                <input
                  id="dish-price"
                  type="number"
                  min="1000"
                  step="1000"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setError('');
                  }}
                  placeholder="45000"
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-brand-cream/50 focus:border-brand-gold-light focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="dish-desc" className="mb-1 block text-xs font-semibold text-brand-gold-light">
                  {ui.descLabel}
                </label>
                <textarea
                  id="dish-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={ui.descPh}
                  className="w-full resize-none rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-brand-cream/50 focus:border-brand-gold-light focus:outline-none"
                />
              </div>
            </div>

            <button type="submit" className="btn-gold w-full py-3.5 text-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {ui.submit}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

