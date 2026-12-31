const NAME_IMAGE_RULES = [
  {
    keywords: ['kopi', 'kapal api', 'luwak', 'abc'],
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80',
  },
  {
    keywords: ['indomie', 'mie', 'sedaap', 'sarimi'],
    url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=400&q=80',
  },
  {
    keywords: ['minyak', 'bimoli', 'filma', 'tropical'],
    url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80',
  },
  {
    keywords: ['gula', 'gulaku'],
    url: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=400&q=80',
  },
  {
    keywords: ['beras'],
    url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
  },
  {
    keywords: ['air', 'aqua', 'mineral', 'le minerale'],
    url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=400&q=80',
  },
  {
    keywords: ['keripik', 'snack', 'chitato', 'singkong'],
    url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80',
  },
  {
    keywords: ['rokok', 'surya', 'sampoerna', 'djarum', 'gudang garam'],
    url: null, // Uses clean neutral-toned illustration/icon card
  },
];

const CATEGORY_IMAGE_FALLBACK = {
  Sembako:
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
  Kopi: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80',
  Snack:
    'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80',
  Minuman:
    'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=400&q=80',
  Rokok: null,
};

/**
 * Returns a realistic product image URL by product name or category,
 * or null when a clean neutral icon fallback is preferred.
 */
export function getProductImage(name = '', category = '') {
  const lower = String(name).toLowerCase();
  for (const rule of NAME_IMAGE_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.url;
    }
  }
  return CATEGORY_IMAGE_FALLBACK[category] ?? null;
}
