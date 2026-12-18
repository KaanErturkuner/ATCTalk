import { validateContent } from '../src/lib/contentValidation';
import { audioExists, loadContent } from './content-files';

const errors = validateContent(loadContent(), { audioExists });

if (errors.length > 0) {
  console.error(`İçerik doğrulaması başarısız (${errors.length} hata):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('İçerik doğrulaması geçti.');
