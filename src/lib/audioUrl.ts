/** Ses dosyası adresi; GitHub Pages alt yolu (VITE_BASE) için BASE_URL, önbellek için içerik sürümü kullanılır. */
declare const __CONTENT_VERSION__: string;

const version = typeof __CONTENT_VERSION__ === 'string' ? __CONTENT_VERSION__ : '0';

export const audioUrl = (path: string): string => `${import.meta.env.BASE_URL}${path}?v=${version}`;
