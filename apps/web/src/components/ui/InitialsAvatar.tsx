import { initials } from '@/lib/format';
import './InitialsAvatar.css';

interface InitialsAvatarProps {
  name: string;
  size?: 'md' | 'lg';
}

/** Decorativo: o nome completo sempre aparece ao lado. */
export function InitialsAvatar({ name, size = 'md' }: InitialsAvatarProps) {
  return (
    <span className={`initials initials--${size}`} aria-hidden>
      {initials(name)}
    </span>
  );
}
