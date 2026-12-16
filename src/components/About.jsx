import { useEffect, useState } from 'react';
import { Flame, Leaf, HeartHandshake, Award, ChefHat, Users } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import SmartImage from './ui/SmartImage';
import useInView from '../hooks/useInView';
import { unsplash, wikimedia } from '../data/images';
import { useLanguage } from '../context/LanguageContext';

const FEATURES = [
  { icon: Flame, title: 'Kazan & Tandoor', text: 'Cooked over open fire in cast-iron kazans and clay tandoors.' },
  { icon: Leaf, title: 'Fresh & Local', text: 'Vegetables, rice and lamb from trusted Uzbek farmers.' },
  { icon: HeartHandshake, title: 'Family Recipes', text: 'Passed down through three generations of our family.' },
];

const STATS = [
  { icon: Award, value: 17, suffix: '+', label: 'Years of experience' },
  { icon: ChefHat, value: 80, suffix: '+', label: 'Traditional dishes' },
  { icon: Users, value: 50000, suffix: '+', label: 'Happy guests' },
];

/** Animated number that counts up once it becomes visible */
function Counter({ end, suffix = '', duration = 1800 }) {
  const [ref, inView] = useInView({ threshold: 0.5 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(Math.round(end * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, end, duration]);

  return (
    <span ref={ref}>
      {/* Screen readers read the final value, not the animation */}
      <span aria-hidden="true">
        {value.toLocaleString('en-US')}
        {suffix}
      </span>
      <span className="sr-only">
        {end.toLocaleString('en-US')}
        {suffix}
      </span>
    </span>
  );
}

export default function About() {
  const { t } = useLanguage();

  const features = [
    { icon: Flame, title: t.about.f1Title, text: t.about.f1Text },
    { icon: Leaf, title: t.about.f2Title, text: t.about.f2Text },
    { icon: HeartHandshake, title: t.about.f3Title, text: t.about.f3Text },
  ];

  const stats = [
    { icon: Award, value: 6, suffix: '+', label: t.about.statYears },
    { icon: ChefHat, value: 80, suffix: '+', label: t.about.statDishes },
    { icon: Users, value: 50000, suffix: '+', label: t.about.statGuests },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="relative scroll-mt-20 overflow-hidden bg-brand-cream-light py-14 sm:py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-14 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        {/* Image composition */}
        <Reveal className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div aria-hidden="true" className="absolute -left-4 -top-4 h-32 w-32 rounded-3xl bg-suzani opacity-80 sm:-left-6 sm:-top-6 sm:h-40 sm:w-40" />
          <SmartImage
            src={unsplash('photo-1414235077428-338989a2e8c0', 1000)}
            alt="Elegant table setting in the Nazirabegim dining room"
            className="relative aspect-square w-full rounded-3xl object-cover shadow-card sm:aspect-[4/5] sm:rounded-[2rem]"
          />
          <SmartImage
            src={wikimedia('Plov Tashkent.jpg', 600)}
            alt="Traditional Uzbek plov served in a ceramic lyagan dish"
            className="absolute bottom-3 right-3 aspect-square w-28 rounded-2xl border-4 border-brand-cream-light object-cover shadow-card sm:-bottom-8 sm:-right-4 sm:w-56 sm:rounded-3xl sm:border-8"
          />
          {/* Floating badge */}
          <div className="absolute left-3 top-3 flex h-20 w-20 flex-col items-center justify-center rounded-full bg-brand-gold text-center text-white shadow-xl ring-4 ring-brand-cream-light sm:bottom-10 sm:left-6 sm:top-auto sm:h-28 sm:w-28 sm:ring-8">
            <span className="font-serif text-xl font-bold leading-none sm:text-3xl">2020</span>
            <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-widest sm:mt-1 sm:text-[10px]">{t.about.since}</span>
          </div>
        </Reveal>

        {/* Story text */}
        <div>
          <SectionHeading id="about-title" eyebrow={t.about.eyebrow} title={t.about.title} align="left" />

          <Reveal className="space-y-5 text-base leading-relaxed text-stone-600 sm:text-lg">
            <p>
              {t.about.p1a}
              <strong className="font-semibold text-brand-green">Nazirabegim</strong>
              {t.about.p1b}
            </p>
            <p>{t.about.p2}</p>
          </Reveal>

          <ul className="mt-8 grid gap-5 sm:grid-cols-3">
            {features.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 120} className="group">
                <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-green text-brand-gold-light transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold text-brand-green">{title}</h3>
                <p className="mt-1 text-sm text-stone-600">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>

      {/* Key stats */}
      <div className="mx-auto mt-12 max-w-7xl px-4 sm:mt-20 sm:px-6 lg:px-8">
        <dl className="grid gap-4 rounded-3xl bg-brand-green bg-suzani-light p-6 shadow-card sm:grid-cols-3 sm:gap-5 sm:rounded-[2rem] sm:p-10">
          {stats.map(({ icon: Icon, value, suffix, label }, i) => (
            <Reveal key={label} delay={i * 150} className="flex items-center gap-3.5 sm:flex-col sm:gap-4 sm:text-center">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-gold/20 text-brand-gold-light sm:h-14 sm:w-14">
                <Icon className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
              </span>
              <div className="flex flex-col-reverse">
                <dt className="text-xs uppercase tracking-wider text-brand-cream/75 sm:text-sm">{label}</dt>
                <dd className="font-serif text-3xl font-bold text-brand-cream sm:text-4xl lg:text-5xl">
                  <Counter end={value} suffix={suffix} />
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

