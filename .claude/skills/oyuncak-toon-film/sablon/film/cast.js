// OYUNCULAR: hazir ozgun kadrodan sec (juno, opal, gale, pip) ya da ayni bicimde yenisini yaz. Kartlar: referans/kadro.md, secenekler: referans/karakter.md
import { kadro } from 'kit/kadro.js';
export const cast = A => kadro(A, ['juno', 'gale']);
