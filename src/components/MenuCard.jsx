import { useState } from 'react';
import { Heart, Clock, Star, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import SmartImage from './ui/SmartImage';
import { formatPrice } from '../data/menuData';
import { BADGE_TRANSLATIONS, DISH_TRANSLATIONS } from '../data/contentTranslations';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';

/* Badge colours per label – falls back to deep green */
const BADGE_STYLES = {
  Spicy: 'bg-red-600 text-white',
  New: 'bg-brand-gold text-white',
  "Chef's Pick": 'bg-brand-green text-brand-cream',
  Bestseller: 'bg-brand-gold text-white',
};

const ADD_LABELS = {
  uz: 'Savatga qoʻshish',
  ru: 'В корзину',
  en: 'Add to Cart',
};

/**
 * Single dish card: image, badge, favourite toggle, name, description, price, time, rating & add-to-cart.
 */
export default function MenuCard({ dish, onDelete }) {
  const { lang, t } = useLanguage();
  const { items, addItem, updateQty } = useCart();
  const [isFavorite, setIsFavorite] = useState(false);

  const localized = DISH_TRANSLATIONS[lang]?.[dish.id];
  const name = localized?.name ?? dish.name;
  const description = localized?.description ?? dish.description;
  const badgeLabel = dish.badge ? (BADGE_TRANSLATIONS[lang]?.[dish.badge] ?? dish.badge) : null;
  const addLabel = ADD_LABELS[lang] ?? ADD_LABELS.en;
  const { price, image, badge, time, rating } = dish;

  const cartItem = items.find((i) => i.id === dish.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-cream bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover focus-within:ring-2 focus-within:ring-brand-gold sm:rounded-3xl">
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage
          src={image}
          alt={`${name} – ${description.split(' ').slice(0, 6).join(' ')}…`}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />

        {badgeLabel && (
          <span
            className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold shadow ${BADGE_STYLES[badge] ?? 'bg-brand-green text-brand-cream'
              }`}
          >
            {badgeLabel}
          </span>
        )}

        {/* Favourite toggle + delete button for custom dishes */}
        <div className="absolute right-4 top-4 flex items-center gap-2">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete ${name}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-red-500 shadow transition-transform duration-200 hover:scale-110 hover:bg-red-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFavorite((fav) => !fav)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow transition-transform duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold active:scale-90"
          >
            <Heart
              aria-hidden="true"
              className={`h-5 w-5 transition-colors ${isFavorite ? 'fill-red-500 text-red-500' : 'text-stone-500'}`}
            />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <h3 className="text-base font-semibold leading-snug text-brand-brown sm:text-lg">{name}</h3>
          <p className="shrink-0 text-sm font-semibold text-brand-gold sm:text-base">{formatPrice(price)}</p>
        </div>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{description}</p>

        <div className="mt-4 flex items-center gap-4 border-t border-stone-100 pt-3.5 text-sm text-stone-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>
              {time} {t.menu.min}
              <span className="sr-only"> preparation time</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-gold">
            <Star className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>
              {rating.toFixed(1)}
              <span className="sr-only"> out of 5 stars</span>
            </span>
          </span>
        </div>

        {/* Add to Cart / Quantity stepper */}
        <div className="mt-4">
          {cartItem ? (
            <div className="flex h-11 items-center justify-between rounded-full bg-brand-green px-2 text-brand-cream shadow-sm">
              <button
                type="button"
                onClick={() => updateQty(dish.id, -1)}
                aria-label="Decrease quantity"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-brand-gold"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-sm font-bold">
                {cartItem.qty} · {formatPrice(cartItem.qty * price)}
              </span>
              <button
                type="button"
                onClick={() => updateQty(dish.id, 1)}
                aria-label="Increase quantity"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-gold text-white transition-colors hover:bg-brand-gold-light"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addItem({ id: dish.id, name: dish.name, price, image })}
              className="btn-green h-11 w-full text-sm"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              + {addLabel}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
