import {LANGUAGE_MAP} from '../data/languages';
import {LanguageCode, OfflineTrainerPrompt, TrainerCategory} from '../types/language';

const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// --- POLISH NUMBER ENGINE (0-9999) ---
const PL_UNITS = [
  'zero',
  'jeden',
  'dwa',
  'trzy',
  'cztery',
  'pięć',
  'sześć',
  'siedem',
  'osiem',
  'dziewięć',
];
const PL_TEENS = [
  'dziesięć',
  'jedenaście',
  'dwanaście',
  'trzynaście',
  'czternaście',
  'piętnaście',
  'szesnaście',
  'siedemnaście',
  'osiemnaście',
  'dziewiętnaście',
];
const PL_TENS = [
  '',
  'dziesięć',
  'dwadzieścia',
  'trzydzieści',
  'czterdzieści',
  'pięćdziesiąt',
  'sześćdziesiąt',
  'siedemdziesiąt',
  'osiemdziesiąt',
  'dziewięćdziesiąt',
];
const PL_HUNDREDS = [
  '',
  'sto',
  'dwieście',
  'trzysta',
  'czterysta',
  'pięćset',
  'sześćset',
  'siedemset',
  'osiemset',
  'dziewięćset',
];

function polishPluralForm(n: number, [one, few, many]: [string, string, string]): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (n === 1) return one;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return few;
  return many;
}

function numberToPolish(n: number): string {
  if (n === 0) return 'zero';
  const parts: string[] = [];
  const thousands = Math.floor(n / 1000);
  const rem = n % 1000;
  if (thousands > 0) {
    if (thousands === 1) {
      parts.push('tysiąc');
    } else {
      parts.push(
        `${PL_UNITS[thousands]} ${polishPluralForm(thousands, ['tysiąc', 'tysiące', 'tysięcy'])}`
      );
    }
  }
  const h = Math.floor(rem / 100);
  const t = rem % 100;
  if (h > 0) parts.push(PL_HUNDREDS[h]);
  if (t >= 10 && t <= 19) {
    parts.push(PL_TEENS[t - 10]);
  } else {
    const tens = Math.floor(t / 10);
    const units = t % 10;
    if (tens > 0) parts.push(PL_TENS[tens]);
    if (units > 0) parts.push(PL_UNITS[units]);
  }
  return parts.join(' ').trim();
}

// --- ENGLISH (0-9999) ---
function numberToEnglish(n: number, british: boolean): string {
  const ones = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (n < 20) return ones[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? tens[t] : `${tens[t]}-${ones[u]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    if (r === 0) return `${ones[h]} hundred`;
    return `${ones[h]} hundred ${british ? 'and ' : ''}${numberToEnglish(r, british)}`;
  }
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  if (r === 0) return `${ones[th]} thousand`;
  const joiner = r < 100 && british ? ' and ' : ' ';
  return `${ones[th]} thousand${joiner}${numberToEnglish(r, british)}`;
}

// --- FRENCH (0-9999, incl. 70/80/90) ---
function numberToFrench(n: number): string {
  const base = [
    'zéro',
    'un',
    'deux',
    'trois',
    'quatre',
    'cinq',
    'six',
    'sept',
    'huit',
    'neuf',
    'dix',
    'onze',
    'douze',
    'treize',
    'quatorze',
    'quinze',
    'seize',
  ];
  const under100 = (x: number): string => {
    if (x < 17) return base[x];
    if (x < 20) return `dix-${base[x - 10]}`;
    if (x < 70) {
      const tensNames = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
      const t = Math.floor(x / 10);
      const u = x % 10;
      if (u === 0) return tensNames[t];
      if (u === 1) return `${tensNames[t]} et un`;
      return `${tensNames[t]}-${base[u]}`;
    }
    if (x < 80) {
      const r = x - 60;
      if (r === 11) return 'soixante et onze';
      return `soixante-${under100(r)}`;
    }
    const r = x - 80;
    if (r === 0) return 'quatre-vingts';
    return `quatre-vingt-${under100(r)}`;
  };
  if (n < 100) return under100(n);
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    const hPart = h === 1 ? 'cent' : `${base[h]} cent${r === 0 ? 's' : ''}`;
    return r === 0 ? hPart : `${hPart} ${under100(r)}`;
  }
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  const thPart = th === 1 ? 'mille' : `${base[th]} mille`;
  return r === 0 ? thPart : `${thPart} ${numberToFrench(r)}`;
}

// --- SPANISH (0-9999) ---
function numberToSpanish(n: number): string {
  const units = [
    'cero',
    'uno',
    'dos',
    'tres',
    'cuatro',
    'cinco',
    'seis',
    'siete',
    'ocho',
    'nueve',
    'diez',
    'once',
    'doce',
    'trece',
    'catorce',
    'quince',
    'dieciséis',
    'diecisiete',
    'dieciocho',
    'diecinueve',
    'veinte',
    'veintiuno',
    'veintidós',
    'veintitrés',
    'veinticuatro',
    'veinticinco',
    'veintiséis',
    'veintisiete',
    'veintiocho',
    'veintinueve',
  ];
  const tens = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const hundreds = [
    '',
    'ciento',
    'doscientos',
    'trescientos',
    'cuatrocientos',
    'quinientos',
    'seiscientos',
    'setecientos',
    'ochocientos',
    'novecientos',
  ];
  if (n <= 29) return units[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? tens[t] : `${tens[t]} y ${units[u]}`;
  }
  if (n === 100) return 'cien';
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return r === 0 ? hundreds[h] : `${hundreds[h]} ${numberToSpanish(r)}`;
  }
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  const thPart = th === 1 ? 'mil' : `${units[th]} mil`;
  return r === 0 ? thPart : `${thPart} ${numberToSpanish(r)}`;
}

// --- ITALIAN (0-9999) ---
function numberToItalian(n: number): string {
  const units = [
    'zero',
    'uno',
    'due',
    'tre',
    'quattro',
    'cinque',
    'sei',
    'sette',
    'otto',
    'nove',
    'dieci',
    'undici',
    'dodici',
    'tredici',
    'quattordici',
    'quindici',
    'sedici',
    'diciassette',
    'diciotto',
    'diciannove',
  ];
  const tens = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta'];
  if (n < 20) return units[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (u === 0) return tens[t];
    const baseTen = u === 1 || u === 8 ? tens[t].slice(0, -1) : tens[t];
    return `${baseTen}${units[u]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    const hPart = h === 1 ? 'cento' : `${units[h]}cento`;
    return r === 0 ? hPart : `${hPart}${numberToItalian(r)}`;
  }
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  const thPart = th === 1 ? 'mille' : `${units[th]}mila`;
  return r === 0 ? thPart : `${thPart}${numberToItalian(r)}`;
}

// --- PORTUGUESE PT-PT (0-9999) ---
function numberToPortuguese(n: number): string {
  const units = [
    'zero',
    'um',
    'dois',
    'três',
    'quatro',
    'cinco',
    'seis',
    'sete',
    'oito',
    'nove',
    'dez',
    'onze',
    'doze',
    'treze',
    'catorze',
    'quinze',
    'dezasseis',
    'dezassete',
    'dezoito',
    'dezanove',
  ];
  const tens = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const hundreds = [
    '',
    'cento',
    'duzentos',
    'trezentos',
    'quatrocentos',
    'quinhentos',
    'seiscentos',
    'setecentos',
    'oitocentos',
    'novecentos',
  ];
  if (n < 20) return units[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? tens[t] : `${tens[t]} e ${units[u]}`;
  }
  if (n === 100) return 'cem';
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return r === 0 ? hundreds[h] : `${hundreds[h]} e ${numberToPortuguese(r)}`;
  }
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  const thPart = th === 1 ? 'mil' : `${units[th]} mil`;
  if (r === 0) return thPart;
  const sep = r <= 100 || r % 100 === 0 ? ' e ' : ' ';
  return `${thPart}${sep}${numberToPortuguese(r)}`;
}

// --- ROMANIAN (0-9999) ---
function numberToRomanian(n: number): string {
  const units = ['zero', 'unu', 'doi', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă'];
  const teens = [
    'zece',
    'unsprezece',
    'doisprezece',
    'treisprezece',
    'paisprezece',
    'cincisprezece',
    'șaisprezece',
    'șaptesprezece',
    'optsprezece',
    'nouăsprezece',
  ];
  const tens = [
    '',
    'zece',
    'douăzeci',
    'treizeci',
    'patruzeci',
    'cincizeci',
    'șaizeci',
    'șaptezeci',
    'optzeci',
    'nouăzeci',
  ];
  if (n < 10) return units[n];
  if (n < 20) return teens[n - 10];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? tens[t] : `${tens[t]} și ${units[u]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    const hWord = h === 1 ? 'o sută' : h === 2 ? 'două sute' : `${units[h]} sute`;
    return r === 0 ? hWord : `${hWord} ${numberToRomanian(r)}`;
  }
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  const thWord = th === 1 ? 'o mie' : th === 2 ? 'două mii' : `${units[th]} mii`;
  return r === 0 ? thWord : `${thWord} ${numberToRomanian(r)}`;
}

// --- TURKISH (0-9999) ---
function numberToTurkish(n: number): string {
  const units = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const tens = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  if (n === 0) return 'sıfır';
  const parts: string[] = [];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  if (th > 0) parts.push(th === 1 ? 'bin' : `${units[th]} bin`);
  if (h > 0) parts.push(h === 1 ? 'yüz' : `${units[h]} yüz`);
  if (t > 0) parts.push(tens[t]);
  if (u > 0) parts.push(units[u]);
  return parts.join(' ');
}

// --- SWAHILI (0-9999) ---
function numberToSwahili(n: number): string {
  const units = ['sifuri', 'moja', 'mbili', 'tatu', 'nne', 'tano', 'sita', 'saba', 'nane', 'tisa'];
  const tens = ['', 'kumi', 'ishirini', 'thelathini', 'arobaini', 'hamsini', 'sitini', 'sabini', 'themanini', 'tisini'];
  if (n < 10) return units[n];
  const parts: string[] = [];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  if (th > 0) parts.push(`elfu ${units[th]}`);
  if (h > 0) parts.push(`mia ${units[h]}`);
  if (t > 0 && u > 0) parts.push(`${tens[t]} na ${units[u]}`);
  else if (t > 0) parts.push(tens[t]);
  else if (u > 0) parts.push(`${parts.length > 0 ? 'na ' : ''}${units[u]}`);
  return parts.join(' ');
}

// --- CHINESE (0-9999) ---
function numberToChinese(n: number): string {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n === 0) return '零';
  if (n < 10) return digits[n];
  if (n < 20) return n === 10 ? '十' : `十${digits[n % 10]}`;
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    return `${digits[t]}十${u === 0 ? '' : digits[u]}`;
  }
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  let res = '';
  if (th > 0) res += `${digits[th]}千`;
  if (h > 0) res += `${digits[h]}百`;
  else if (th > 0 && (t > 0 || u > 0)) res += '零';
  if (t > 0) res += `${digits[t]}十`;
  else if ((th > 0 || h > 0) && u > 0 && !res.endsWith('零')) res += '零';
  if (u > 0) res += digits[u];
  return res;
}

// --- ARABIC (0-9999 spoken standard) ---
function numberToArabic(n: number): string {
  const ones = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const teens = [
    'عشرة',
    'أحد عشر',
    'اثنا عشر',
    'ثلاثة عشر',
    'أربعة عشر',
    'خمسة عشر',
    'ستة عشر',
    'سبعة عشر',
    'ثمانية عشر',
    'تسعة عشر',
  ];
  const tens = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const hundreds = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];
  const thousands = ['', 'ألف', 'ألفان', 'ثلاثة آلاف', 'أربعة آلاف', 'خمسة آلاف', 'ستة آلاف', 'سبعة آلاف', 'ثمانية آلاف', 'تسعة آلاف'];
  if (n < 10) return ones[n];
  if (n < 20) return teens[n - 10];
  const parts: string[] = [];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const rem = n % 100;
  if (th > 0) parts.push(thousands[th]);
  if (h > 0) parts.push(hundreds[h]);
  if (rem > 0) {
    if (rem < 10) parts.push(ones[rem]);
    else if (rem < 20) parts.push(teens[rem - 10]);
    else {
      const u = rem % 10;
      const t = Math.floor(rem / 10);
      parts.push(u > 0 ? `${ones[u]} و${tens[t]}` : tens[t]);
    }
  }
  return parts.join(' و');
}

export function ntNumToWords(n: number, lang: LanguageCode): string {
  switch (lang) {
    case 'pl-PL':
      return numberToPolish(n);
    case 'en-GB':
      return numberToEnglish(n, true);
    case 'en-US':
      return numberToEnglish(n, false);
    case 'fr-FR':
      return numberToFrench(n);
    case 'es-ES':
      return numberToSpanish(n);
    case 'it-IT':
      return numberToItalian(n);
    case 'pt-PT':
      return numberToPortuguese(n);
    case 'ro-RO':
      return numberToRomanian(n);
    case 'tr-TR':
      return numberToTurkish(n);
    case 'sw-TZ':
      return numberToSwahili(n);
    case 'zh-CN':
      return numberToChinese(n);
    case 'ar-SA':
      return numberToArabic(n);
  }
}

// --- COLLOQUIAL & FORMAL TIME FORMATTER ---
const PL_HOUR_ORDINAL_GEN = [
  'dwunastej',
  'pierwszej',
  'drugiej',
  'trzeciej',
  'czwartej',
  'piątej',
  'szóstej',
  'siódmej',
  'ósmej',
  'dziewiątej',
  'dziesiątej',
  'jedenastej',
  'dwunastej',
];
const PL_HOUR_ORDINAL_NOM = [
  'dwunasta',
  'pierwsza',
  'druga',
  'trzecia',
  'czwarta',
  'piąta',
  'szósta',
  'siódma',
  'ósma',
  'dziewiąta',
  'dziesiąta',
  'jedenasta',
  'dwunasta',
];

export function ntFormatTime(hour24: number, minute: number, lang: LanguageCode): {
  spoken: string;
  note: string;
} {
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const nextH12 = (h12 % 12) + 1;

  if (lang === 'pl-PL') {
    if (minute === 0) {
      return {
        spoken: `Jest godzina ${PL_HOUR_ORDINAL_NOM[h12]}.`,
        note: 'Volle Stunde (Ordinale im Nominativ Feminin).',
      };
    }
    if (minute === 30) {
      return {
        spoken: `Jest wpół do ${PL_HOUR_ORDINAL_GEN[nextH12]}.`,
        note: 'Umgangssprachlich: „wpół do“ + nächste Stunde im Genitiv.',
      };
    }
    if (minute === 15) {
      return {
        spoken: `Jest kwadrans po ${PL_HOUR_ORDINAL_GEN[h12]}.`,
        note: 'Viertel nach: „kwadrans po“ + Lokativ/Genitiv-Form der Stunde.',
      };
    }
    if (minute === 45) {
      return {
        spoken: `Za kwadrans ${PL_HOUR_ORDINAL_NOM[nextH12]}.`,
        note: 'Viertel vor: „za kwadrans“ + nächste Stunde im Nominativ.',
      };
    }
    if (minute > 30) {
      const diff = 60 - minute;
      return {
        spoken: `Za ${numberToPolish(diff)} ${PL_HOUR_ORDINAL_NOM[nextH12]}.`,
        note: `Umgangssprachlich: ${diff} Minuten vor ${nextH12} Uhr.`,
      };
    }
    return {
      spoken: `${PL_HOUR_ORDINAL_NOM[h12]} ${numberToPolish(minute)}`,
      note: 'Stunde (Ordinale) + Minuten (Kardinalzahl).',
    };
  }

  if (lang === 'en-GB' || lang === 'en-US') {
    const brit = lang === 'en-GB';
    if (minute === 0) return {spoken: `It's ${numberToEnglish(h12, brit)} o'clock.`, note: 'Volle Stunde.'};
    if (minute === 30) return {spoken: `It's half past ${numberToEnglish(h12, brit)}.`, note: 'Halb nach (half past).'};
    if (minute === 15) return {spoken: `It's quarter past ${numberToEnglish(h12, brit)}.`, note: 'Viertel nach.'};
    if (minute === 45) return {spoken: `It's quarter to ${numberToEnglish(nextH12, brit)}.`, note: 'Viertel vor.'};
    if (minute < 30) {
      return {spoken: `It's ${numberToEnglish(minute, brit)} past ${numberToEnglish(h12, brit)}.`, note: 'Minuten nach der Stunde.'};
    }
    return {
      spoken: `It's ${numberToEnglish(60 - minute, brit)} to ${numberToEnglish(nextH12, brit)}.`,
      note: 'Minuten vor der nächsten Stunde.',
    };
  }

  if (lang === 'fr-FR') {
    const hWord = h12 === 1 ? 'une heure' : `${numberToFrench(h12)} heures`;
    const nextWord = nextH12 === 1 ? 'une heure' : `${numberToFrench(nextH12)} heures`;
    if (minute === 0) return {spoken: `Il est ${hWord}.`, note: 'Volle Stunde.'};
    if (minute === 30) return {spoken: `Il est ${hWord} et demie.`, note: 'Halb („et demie“).'};
    if (minute === 15) return {spoken: `Il est ${hWord} et quart.`, note: 'Viertel nach („et quart“).'};
    if (minute === 45) return {spoken: `Il est ${nextWord} moins le quart.`, note: 'Viertel vor („moins le quart“).'};
    if (minute > 35) return {spoken: `Il est ${nextWord} moins ${numberToFrench(60 - minute)}.`, note: 'Minuten vor der nächsten Stunde.'};
    return {spoken: `Il est ${hWord} ${numberToFrench(minute)}.`, note: 'Stunde + Minuten.'};
  }

  if (lang === 'es-ES') {
    const art = h12 === 1 ? 'Es la una' : `Son las ${numberToSpanish(h12)}`;
    const nextArt = nextH12 === 1 ? 'Es la una' : `Son las ${numberToSpanish(nextH12)}`;
    if (minute === 0) return {spoken: `${art} en punto.`, note: 'Punkt volle Stunde.'};
    if (minute === 30) return {spoken: `${art} y media.`, note: '„y media“ = nach der vollen Stunde + 30 Min.'};
    if (minute === 15) return {spoken: `${art} y cuarto.`, note: 'Viertel nach.'};
    if (minute === 45) return {spoken: `${nextArt} menos cuarto.`, note: 'Viertel vor.'};
    if (minute > 35) return {spoken: `${nextArt} menos ${numberToSpanish(60 - minute)}.`, note: 'Minuten vor der nächsten Stunde.'};
    return {spoken: `${art} y ${numberToSpanish(minute)}.`, note: 'Stunde + „y“ + Minuten.'};
  }

  if (lang === 'it-IT') {
    const art = h12 === 1 ? "È l'una" : `Sono le ${numberToItalian(h12)}`;
    const nextArt = nextH12 === 1 ? "È l'una" : `Sono le ${numberToItalian(nextH12)}`;
    if (minute === 0) return {spoken: `${art} in punto.`, note: 'Volle Stunde.'};
    if (minute === 30) return {spoken: `${art} e mezza.`, note: 'Halb nach.'};
    if (minute === 15) return {spoken: `${art} e un quarto.`, note: 'Viertel nach.'};
    if (minute === 45) return {spoken: `${nextArt} meno un quarto.`, note: 'Viertel vor.'};
    return {spoken: `${art} e ${numberToItalian(minute)}.`, note: 'Stunde + Minuten.'};
  }

  if (lang === 'pt-PT') {
    const art = h12 === 1 ? 'É uma hora' : `São ${numberToPortuguese(h12)} horas`;
    const nextArt = nextH12 === 1 ? 'É uma' : `São ${numberToPortuguese(nextH12)}`;
    if (minute === 0) return {spoken: `${art} em ponto.`, note: 'Volle Stunde (pt-PT).'};
    if (minute === 30) return {spoken: `${h12 === 1 ? 'É uma' : `São ${numberToPortuguese(h12)}`} e meia.`, note: 'Halb nach.'};
    if (minute === 15) return {spoken: `${h12 === 1 ? 'É uma' : `São ${numberToPortuguese(h12)}`} e um quarto.`, note: 'Viertel nach.'};
    if (minute === 45) return {spoken: `${nextArt} menos um quarto.`, note: 'Viertel vor.'};
    return {spoken: `${h12 === 1 ? 'É uma' : `São ${numberToPortuguese(h12)}`} e ${numberToPortuguese(minute)}.`, note: 'Stunde + e + Minuten.'};
  }

  if (lang === 'ro-RO') {
    return {
      spoken: `Este ora ${numberToRomanian(hour24)} și ${numberToRomanian(minute)} minute.`,
      note: 'Rumänisches 24h-Alltagsformat.',
    };
  }

  if (lang === 'tr-TR') {
    return {
      spoken: `Saat ${numberToTurkish(hour24)} ${minute === 0 ? '' : numberToTurkish(minute)}`.trim(),
      note: 'Türkische Uhrzeitangabe (Stunde + Minute).',
    };
  }

  if (lang === 'sw-TZ') {
    // Swahili clock shifts by 6 hours from daylight (7:00 = saa moja asubuhi)
    const swHour = ((hour24 + 6) % 12) || 12;
    const period = hour24 >= 6 && hour24 < 12 ? 'asubuhi' : hour24 < 18 ? 'mchana' : 'usiku';
    if (minute === 0) return {spoken: `Saa ${numberToSwahili(swHour)} ${period}.`, note: 'Ostafrikanische Zeitrechnung (6 Uhr = saa kumi na mbili).'};
    if (minute === 30) return {spoken: `Saa ${numberToSwahili(swHour)} na nusu ${period}.`, note: '„na nusu“ = und halb.'};
    return {spoken: `Saa ${numberToSwahili(swHour)} na dakika ${numberToSwahili(minute)} ${period}.`, note: 'Ostafrikanische Uhrzeit mit Minuten.'};
  }

  if (lang === 'zh-CN') {
    if (minute === 0) return {spoken: `现在${numberToChinese(hour24)}点整。`, note: 'Volle Stunde (点整).'};
    if (minute === 30) return {spoken: `现在${numberToChinese(hour24)}点半。`, note: 'Halb nach (点半).'};
    return {spoken: `现在${numberToChinese(hour24)}点${numberToChinese(minute)}分。`, note: 'Stunde (点) + Minute (分).'};
  }

  // ar-SA
  return {
    spoken: `الساعة ${hour24}:${String(minute).padStart(2, '0')}`,
    note: 'Digitale und gesprochene Uhrzeit auf Arabisch.',
  };
}

// --- GENITIVE / LOCALIZED DATE FORMATTER ---
const PL_DAYS_GEN = [
  '',
  'pierwszego',
  'drugiego',
  'trzeciego',
  'czwartego',
  'piątego',
  'szóstego',
  'siódmego',
  'ósmego',
  'dziewiątego',
  'dziesiątego',
  'jedenastego',
  'dwunastego',
  'trzynastego',
  'czternastego',
  'piętnastego',
  'szesnastego',
  'siedemnastego',
  'osiemnastego',
  'dziewiętnastego',
  'dwudziestego',
  'dwudziestego pierwszego',
  'dwudziestego drugiego',
  'dwudziestego trzeciego',
  'dwudziestego czwartego',
  'dwudziestego piątego',
  'dwudziestego szóstego',
  'dwudziestego siódmego',
  'dwudziestego ósmego',
  'dwudziestego dziewiątego',
  'trzydziestego',
  'trzydziestego pierwszego',
];

const PL_MONTHS_GEN = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

export function ntFormatDate(day: number, monthIndex: number, year: number, lang: LanguageCode): {
  display: string;
  spoken: string;
  note: string;
} {
  const dateObj = new Date(year, monthIndex, day);
  const display = `${String(day).padStart(2, '0')}.${String(monthIndex + 1).padStart(2, '0')}.${year}`;

  if (lang === 'pl-PL') {
    return {
      display,
      spoken: `${PL_DAYS_GEN[day]} ${PL_MONTHS_GEN[monthIndex]}`,
      note: 'Datumsangabe („wann?“) steht im Polnischen komplett im Genitiv (Dopełniacz)!',
    };
  }

  const formatted = new Intl.DateTimeFormat(lang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);

  return {
    display,
    spoken: formatted,
    note: `Vollständige Datumsangabe in ${LANGUAGE_MAP[lang].label}.`,
  };
}

// --- PRICE & CURRENCY FORMATTER ---
export function ntFormatPrice(major: number, minor: number, lang: LanguageCode): {
  display: string;
  spoken: string;
  note: string;
} {
  const meta = LANGUAGE_MAP[lang];
  const display = `${major},${String(minor).padStart(2, '0')} ${meta.currencySymbol}`;

  if (lang === 'pl-PL') {
    const majUnit = polishPluralForm(major, meta.currencyMajor);
    const minUnit = polishPluralForm(minor, meta.currencyMinor);
    const spoken =
      minor > 0
        ? `${numberToPolish(major)} ${majUnit} ${numberToPolish(minor)} ${minUnit}`
        : `${numberToPolish(major)} ${majUnit}`;
    return {
      display,
      spoken,
      note: 'Polnische Währung unterscheidet złoty / złote / złotych (1 / 2-4 / 5+).',
    };
  }

  const majWord = major === 1 ? meta.currencyMajor[0] : meta.currencyMajor[1];
  const minWord = minor === 1 ? meta.currencyMinor[0] : meta.currencyMinor[1];
  const spoken =
    minor > 0
      ? `${ntNumToWords(major, lang)} ${majWord} ${ntNumToWords(minor, lang)} ${minWord}`
      : `${ntNumToWords(major, lang)} ${majWord}`;

  return {
    display,
    spoken,
    note: `Preisangabe in ${meta.currencyCode} (${meta.currencySymbol}).`,
  };
}

export function generateOfflinePrompt(
  category: TrainerCategory,
  lang: LanguageCode
): OfflineTrainerPrompt {
  const id = `${category}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (category === 'numbers') {
    const n = randInt(0, 9999);
    const words = ntNumToWords(n, lang);
    return {
      id,
      category,
      displayPrompt: n.toLocaleString('de-DE'),
      spokenText: words,
      germanMeaning: `Zahl ${n.toLocaleString('de-DE')}`,
      grammarNote: `Bereich 0–9.999 in ${LANGUAGE_MAP[lang].label}.`,
    };
  }

  if (category === 'time') {
    const minuteChoices = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const hour = randInt(1, 22);
    const minute = minuteChoices[randInt(0, minuteChoices.length - 1)];
    const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} Uhr`;
    const formatted = ntFormatTime(hour, minute, lang);
    return {
      id,
      category,
      displayPrompt: timeStr,
      spokenText: formatted.spoken,
      germanMeaning: `Uhrzeit ${timeStr}`,
      grammarNote: formatted.note,
    };
  }

  if (category === 'dates') {
    const month = randInt(0, 11);
    const maxDay = month === 1 ? 28 : [3, 5, 8, 10].includes(month) ? 30 : 31;
    const day = randInt(1, maxDay);
    const year = randInt(2024, 2027);
    const formatted = ntFormatDate(day, month, year, lang);
    return {
      id,
      category,
      displayPrompt: formatted.display,
      spokenText: formatted.spoken,
      germanMeaning: `Datum ${formatted.display}`,
      grammarNote: formatted.note,
    };
  }

  // prices
  const major = randInt(1, 240);
  const minorChoices = [0, 10, 20, 50, 75, 90, 99];
  const minor = minorChoices[randInt(0, minorChoices.length - 1)];
  const formatted = ntFormatPrice(major, minor, lang);
  return {
    id,
    category,
    displayPrompt: formatted.display,
    spokenText: formatted.spoken,
    germanMeaning: `Preis ${formatted.display}`,
    grammarNote: formatted.note,
  };
}
