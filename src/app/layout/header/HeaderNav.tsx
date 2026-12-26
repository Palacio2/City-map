import { Link } from 'react-router-dom';
import type { HeaderNavProps } from './types';
import { useHeaderLinks } from './hooks/useHeaderLinks';

/** The row of pages on wide screens; phones have HeaderMobile. */
export default function HeaderNav({ user }: HeaderNavProps) {
  const links = useHeaderLinks(user);

  return (
    <nav className="flex items-center mx-auto gap-1 xl:gap-8">
      {links.map(({ path, label, isActive }) => (
        <Link
          key={path}
          to={path}
          aria-current={isActive ? 'page' : undefined}
          className={`group py-2 px-1 xl:px-2 transition-colors ${isActive ? 'text-textMain' : 'text-textSecondary hover:text-textMain'}`}
        >
          <span className="relative block pb-1 font-heading font-bold text-sm">
            {label}
            {/* Animated line exactly like in footer */}
            <span className={`absolute bottom-0 left-0 h-[2px] rounded-full bg-primary transition-all duration-300 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
          </span>
        </Link>
      ))}
    </nav>
  );
}
