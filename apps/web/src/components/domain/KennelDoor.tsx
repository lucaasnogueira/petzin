import './KennelDoor.css';

interface KennelDoorProps {
  number: number;
  size?: 'md' | 'lg';
  status?: 'default' | 'occupied' | 'free' | 'inactive';
}

/** Número do canil em formato de portinha. */
export function KennelDoor({ number, size = 'md', status = 'default' }: KennelDoorProps) {
  return (
    <span className={`kennel-door kennel-door--${size} kennel-door--${status}`}>{number}</span>
  );
}
