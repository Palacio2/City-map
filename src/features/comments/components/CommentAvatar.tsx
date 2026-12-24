interface CommentAvatarProps {
  readonly url?: string | null;
  readonly name?: string | null;
}

/** The first letter of the name stays when there is no picture or it does not load. */
export const CommentAvatar = ({ url, name }: CommentAvatarProps) => (
  <div aria-hidden="true" className="relative w-10 h-10 shrink-0 overflow-hidden rounded-full bg-accent/10 text-accent font-bold flex items-center justify-center">
    {name?.trim().charAt(0).toUpperCase()}
    {url && (
      <img key={url} src={url} alt="" className="absolute inset-0 w-full h-full object-cover bg-surface" onError={(e) => { e.currentTarget.style.display = 'none' }} />
    )}
  </div>
);
