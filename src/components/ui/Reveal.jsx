import useInView from '../../hooks/useInView';

/**
 * Wrapper that fades + slides its children in when they scroll into view.
 *
 * @param {string}  as     – HTML tag to render (div, li, article…)
 * @param {number}  delay  – transition delay in ms (for staggered lists)
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, inView] = useInView();

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
        inView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

