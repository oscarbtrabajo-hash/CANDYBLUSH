import { ASSETS } from '../data/assets';
import { SafeImage } from './SafeImage';

export function CandyIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <SafeImage
      src={ASSETS.candy}
      alt=""
      aria-hidden="true"
      className={`object-contain select-none ${className}`}
    />
  );
}

export function CandyBlushWordmark({ className = '' }: { className?: string }) {
  return (
    <SafeImage
      src={ASSETS.logo}
      alt="Candy Blush"
      className={`h-12 w-auto object-contain select-none ${className}`}
    />
  );
}
