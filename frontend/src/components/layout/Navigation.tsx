export interface NavItem {
  id: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore-world', label: 'Explore World' },
  { id: 'latest-news', label: 'Latest News' },
  { id: 'defence-tech', label: 'Defence Tech' },
  { id: 'research-innovation', label: 'Research' },
  { id: 'theatre-briefings', label: 'Conflicts & Geopolitics' },
  { id: 'country-intelligence', label: 'Country Intel' },
  { id: 'newsroom-admin', label: 'Newsroom Admin' },
];

interface NavigationProps {
  activeNav: string;
  onSelectNav: (navId: string) => void;
}

export function Navigation({ activeNav, onSelectNav }: NavigationProps) {
  return (
    <nav className="hidden lg:flex items-center gap-space-xs" aria-label="Primary Navigation">
      {NAV_ITEMS.map((item) => {
        const isActive = item.id === activeNav;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectNav(item.id)}
            className={
              isActive
                ? 'px-space-sm py-1.5 font-label-md text-label-md uppercase tracking-wider bg-primary-container text-on-primary-container font-semibold transition-colors'
                : 'px-space-sm py-1.5 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors'
            }
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
