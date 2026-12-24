import type { IconType } from 'react-icons';

/** The picture above the text of an empty list. */
export const EmptyStateIcon = ({ icon: Icon }: { readonly icon: IconType }) => (
  <div aria-hidden="true" className="w-16 h-16 mb-4 rounded-2xl bg-accent/10 text-accent text-2xl flex items-center justify-center">
    <Icon />
  </div>
);
