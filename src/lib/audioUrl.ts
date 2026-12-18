/** Ses dosyası adresi; GitHub Pages alt yolu (VITE_BASE) için BASE_URL kullanılır. */
export const audioUrl = (path: string): string => `${import.meta.env.BASE_URL}${path}`;
