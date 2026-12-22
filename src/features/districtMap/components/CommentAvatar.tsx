import { FaUserCircle } from 'react-icons/fa';

interface CommentAvatarProps {
  readonly url?: string | null;
  readonly className: string;
}

export const CommentAvatar = ({ url, className }: CommentAvatarProps) => (
  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 relative overflow-hidden border ${className}`}>
    <FaUserCircle className="text-2xl absolute opacity-50" />
    {url && (
      <img key={url} src={url} alt="" className="w-full h-full object-cover relative z-10 bg-surface" onError={(e) => { e.currentTarget.style.display = 'none' }} />
    )}
  </div>
);
