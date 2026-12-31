import { Coffee, Cookie, Flame, Package } from 'lucide-react';
import { useState } from 'react';
import { getProductImage } from '../utils/productImages';

const CATEGORY_VISUAL = {
  Sembako: { bg: 'bg-[#E6F4EC]', fg: 'text-[#145A41]', icon: Package },
  Kopi: { bg: 'bg-[#FDECE4]', fg: 'text-[#9C4A1A]', icon: Coffee },
  Snack: { bg: 'bg-[#FDF3DC]', fg: 'text-[#8A5A12]', icon: Cookie },
  Rokok: { bg: 'bg-[#F1F3F5]', fg: 'text-[#495057]', icon: Flame },
};

/**
 * Renders a product image with automatic onError fallback to a sharp category icon.
 */
export default function ProductThumbnail({
  name,
  category,
  isOutOfStock = false,
  className = 'w-full h-full object-cover',
  iconSize = 'w-8 h-8',
}) {
  const [hasError, setHasError] = useState(false);
  const imageUrl = getProductImage(name, category);
  const visual = CATEGORY_VISUAL[category] || CATEGORY_VISUAL.Sembako;
  const Icon = visual.icon;

  if (!imageUrl || hasError) {
    return (
      <div
        className={`w-full h-full ${visual.bg} ${visual.fg} flex items-center justify-center ${
          isOutOfStock ? 'grayscale opacity-75' : ''
        }`}
      >
        <Icon className={iconSize} strokeWidth={2} />
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={name}
      loading="lazy"
      onError={() => setHasError(true)}
      className={`${className} ${isOutOfStock ? 'grayscale opacity-75' : ''}`}
    />
  );
}
