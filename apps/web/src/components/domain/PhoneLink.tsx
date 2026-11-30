import { formatPhone } from '@/lib/format';

/** Toque para ligar. */
export function PhoneLink({ phone }: { phone: string }) {
  return <a href={`tel:+${phone.length > 11 ? phone : `55${phone}`}`}>{formatPhone(phone)}</a>;
}
