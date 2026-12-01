import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarCheck, Plus } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import MenuCard from './MenuCard';
import AddDishModal from './ui/AddDishModal';
import { categories, menuItems } from '../data/menuData';
import { useLanguage } from '../context/LanguageContext';

const CUSTOM_DISHES_KEY = 'nazirabegim_custom_dishes';
const ADD_DISH_BTN = { uz: 'Taom qoʻshish', ru: 'Добавить блюдо', en: 'Add Dish' };

function readCustomDishes() {
  try {
    const raw = localStorage.getItem(CUSTOM_DISHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function Menu() {
  const { lang, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('all');
  const [customDishes, setCustomDishes] = useState(readCustomDishes);
  const [addOpen, setAddOpen] = useState(false);
  const tabRefs = useRef([]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_DISHES_KEY, JSON.stringify(customDishes));
    } catch {
      // ignore
    }
  }, [customDishes]);

  const allDishes = useMemo(() => [...customDishes, ...menuItems], [customDishes]);

  // Filter logic: recompute only when the selected category or custom dishes change
  const filteredItems = useMemo(
    () => (activeCategory === 'all' ? allDishes : allDishes.filter((item) => item.category === activeCategory)),
    [activeCategory, allDishes],
  );

  const handleAddDish = (dish) => {
    setCustomDishes((prev) => [dish, ...prev]);
    setActiveCategory(dish.category);
  };

  const handleDeleteDish = (id) => {
    setCustomDishes((prev) => prev.filter((d) => d.id !== id));
  };

  /**
   * Keyboard support for the tab list (WAI-ARIA tabs pattern):
   * ←/→ move between tabs, Home/End jump to first/last.
   */
  const handleTabKeyDown = (e, index) => {
    const last = categories.length - 1;
    let next = null;
    if (e.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    if (e.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = last;
    if (next === null) return;

    e.preventDefault();
    setActiveCategory(categories[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="menu" aria-labelledby="menu-title" className="relative scroll-mt-20 bg-brand-cream py-20 lg:py-28">
      <div aria-hidden="true" className="absolute inset-0 bg-suzani opacity-50" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="menu-title"
          eyebrow={t.menu.eyebrow}
          title={t.menu.title}
          subtitle={t.menu.subtitle}
        />

        {/* Category tabs + Add Dish button */}
        <div className="mb-10 flex flex-col items-center justify-center gap-4 lg:flex-row">
          <div className="-mx-4 max-w-full overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Menu categories"
              className="mx-auto flex w-max gap-2 rounded-full border border-brand-gold/20 bg-white/80 p-1.5 shadow-sm backdrop-blur"
            >
              {categories.map((cat, index) => {
                const selected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    ref={(el) => (tabRefs.current[index] = el)}
                    type="button"
                    role="tab"
                    id={`tab-${cat.id}`}
                    aria-selected={selected}
                    aria-controls="menu-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveCategory(cat.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${selected
                        ? 'bg-brand-green text-brand-cream shadow-md'
                        : 'text-brand-brown/70 hover:bg-brand-cream hover:text-brand-green'
                      }`}
                  >
                    {t.menu.categories[cat.id] ?? cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="button" onClick={() => setAddOpen(true)} className="btn-gold shrink-0 px-5 py-3 text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {ADD_DISH_BTN[lang] ?? ADD_DISH_BTN.en}
          </button>
        </div>

        {/* Dish grid. `key` on the panel re-triggers the fade animation on category change */}
        <div
          id="menu-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeCategory}`}
          key={activeCategory}
          className="grid animate-fade-in gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredItems.map((dish) => (
            <MenuCard key={dish.id} dish={dish} onDelete={dish.isCustom ? () => handleDeleteDish(dish.id) : undefined} />
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {filteredItems.length} dishes
        </p>

        <Reveal className="mt-14 text-center">
          <p className="mb-5 text-stone-600">{t.menu.ctaText}</p>
          <a href="#reservation" className="btn-green px-8 py-4 text-base">
            <CalendarCheck className="h-5 w-5" aria-hidden="true" />
            {t.menu.ctaBtn}
          </a>
        </Reveal>
      </div>

      <AddDishModal isOpen={addOpen} onClose={() => setAddOpen(false)} onAdd={handleAddDish} />
    </section>
  );
}
