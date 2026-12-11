import {LanguageCode, Lesson, WordToken} from '../types/language';

const t = (
  text: string,
  translation: string,
  lemma = text,
  reading?: string,
  pos?: string,
  polishCase?: WordToken['case']
): WordToken => ({
  text,
  lemma,
  translation,
  reading,
  pos,
  case: polishCase,
});

const p = (text: string): WordToken => ({
  text,
  lemma: text,
  translation: '',
  isPunctuation: true,
});

export const CURATED_LESSONS: Lesson[] = [
  {
    id: 'pl-kawiarnia',
    lang: 'pl-PL',
    level: 'A2',
    title: 'Poranek w krakowskiej kawiarni',
    subtitle: 'Alltagsgespräch mit Fokus auf Akkusativ, Genitiv und Lokativ',
    topic: 'Alltag & Café',
    sentences: [
      {
        id: 'pl-s1',
        translation: 'Am Morgen gehe ich oft in ein kleines Café am Marktplatz.',
        tokens: [
          t('Rano', 'am Morgen', 'rano', 'RA-no', 'Adverb'),
          t('często', 'oft', 'często', 'TSCHEN-sto', 'Adverb'),
          t('chodzę', 'ich gehe (regelmäßig)', 'chodzić', 'CHO-dse', 'Verb'),
          t('do', 'in / zu', 'do', 'do', 'Präposition', 'gen'),
          t('małej', 'kleinen', 'mały', 'MA-wej', 'Adjektiv', 'gen'),
          t('kawiarni', 'Café', 'kawiarnia', 'ka-WJAR-ni', 'Substantiv', 'gen'),
          t('na', 'auf / am', 'na', 'na', 'Präposition', 'lok'),
          t('rynku', 'Marktplatz', 'rynek', 'RYN-ku', 'Substantiv', 'lok'),
          p('.'),
        ],
      },
      {
        id: 'pl-s2',
        translation: 'Ich bestelle immer einen großen Kaffee ohne Zucker und ein frisches Hörnchen.',
        tokens: [
          t('Zawsze', 'immer', 'zawsze', 'SAF-sche', 'Adverb'),
          t('zamawiam', 'ich bestelle', 'zamawiać', 'sa-MA-wjam', 'Verb'),
          t('dużą', 'großen', 'duży', 'DU-schon', 'Adjektiv', 'akk'),
          t('kawę', 'Kaffee', 'kawa', 'KA-we', 'Substantiv', 'akk'),
          t('bez', 'ohne', 'bez', 'bes', 'Präposition', 'gen'),
          t('cukru', 'Zucker', 'cukier', 'TSU-kru', 'Substantiv', 'gen'),
          t('i', 'und', 'i', 'i', 'Konjunktion'),
          t('świeżego', 'frisches', 'świeży', 'schfje-SCHE-go', 'Adjektiv', 'akk'),
          t('rogalika', 'Hörnchen / Croissant', 'rogalik', 'ro-ga-LI-ka', 'Substantiv', 'akk'),
          p('.'),
        ],
      },
      {
        id: 'pl-s3',
        translation: 'Am Fenster sitzt mein Freund Piotr und liest eine interessante Zeitung.',
        tokens: [
          t('Przy', 'am / bei', 'przy', 'pschy', 'Präposition', 'lok'),
          t('oknie', 'Fenster', 'okno', 'OK-nje', 'Substantiv', 'lok'),
          t('siedzi', 'sitzt', 'siedzieć', 'SCHE-dsi', 'Verb'),
          t('mój', 'mein', 'mój', 'muj', 'Possessivpronomen', 'nom'),
          t('przyjaciel', 'Freund', 'przyjaciel', 'pschy-JA-tschel', 'Substantiv', 'nom'),
          t('Piotr', 'Piotr', 'Piotr', 'pjotr', 'Eigenname', 'nom'),
          t('i', 'und', 'i', 'i', 'Konjunktion'),
          t('czyta', 'liest', 'czytać', 'TSCHY-ta', 'Verb'),
          t('ciekawą', 'interessante', 'ciekawy', 'tsche-KA-won', 'Adjektiv', 'akk'),
          t('gazetę', 'Zeitung', 'gazeta', 'ga-SE-te', 'Substantiv', 'akk'),
          p('.'),
        ],
      },
      {
        id: 'pl-s4',
        translation: '„Hallo Piotr! Hast du heute Zeit für einen Spaziergang?“',
        tokens: [
          t('Cześć', 'Hallo', 'cześć', 'tscheschtsch', 'Gruß'),
          p(','),
          t('Piotrze', 'Piotr (Anrede)', 'Piotr', 'PJOT-sche', 'Eigenname', 'vok'),
          p('!'),
          t('Czy', 'ob (Fragepartikel)', 'czy', 'tschy', 'Partikel'),
          t('masz', 'du hast', 'mieć', 'masch', 'Verb'),
          t('dzisiaj', 'heute', 'dzisiaj', 'DSCHI-schaj', 'Adverb'),
          t('czas', 'Zeit', 'czas', 'tschas', 'Substantiv', 'akk'),
          t('na', 'für', 'na', 'na', 'Präposition', 'akk'),
          t('krótki', 'kurzen', 'krótki', 'KRUT-ki', 'Adjektiv', 'akk'),
          t('spacer', 'Spaziergang', 'spacer', 'SPA-tser', 'Substantiv', 'akk'),
          p('?'),
        ],
      },
    ],
    questions: [
      {
        id: 'pl-q1',
        question: 'Wie trinkt der Erzähler seinen Kaffee am liebsten?',
        options: ['Mit viel Milch', 'Ohne Zucker', 'Mit Honig'],
        correctIndex: 1,
        explanation: 'Im Text steht „dużą kawę bez cukru“ – einen großen Kaffee ohne Zucker (Genitiv nach bez).',
      },
      {
        id: 'pl-q2',
        question: 'Welcher Kasus steht in „Cześć, Piotrze!“?',
        options: ['Nominativ (Mianownik)', 'Lokativ (Miejscownik)', 'Vokativ (Wołacz)'],
        correctIndex: 2,
        explanation: 'Bei der direkten Anrede von Personen nutzt das Polnische den Vokativ: Piotrze!',
      },
    ],
  },
  {
    id: 'pl-podroz',
    lang: 'pl-PL',
    level: 'B1',
    title: 'Podróż pociągiem nad Bałtyk',
    subtitle: 'Reisen, Verkehrsmittel im Instrumental und Plural-Formen',
    topic: 'Reisen & Freizeit',
    sentences: [
      {
        id: 'pl2-s1',
        translation: 'Am Freitag fahren wir mit dem Schnellzug nach Danzig.',
        tokens: [
          t('W', 'am', 'w', 'w', 'Präposition', 'akk'),
          t('piątek', 'Freitag', 'piątek', 'PJON-tek', 'Substantiv', 'akk'),
          t('jedziemy', 'wir fahren', 'jechać', 'je-DSE-my', 'Verb'),
          t('szybkim', 'schnellen', 'szybki', 'SCHYB-kim', 'Adjektiv', 'ins'),
          t('pociągiem', 'mit dem Zug', 'pociąg', 'po-TSCHON-gjem', 'Substantiv', 'ins'),
          t('do', 'nach', 'do', 'do', 'Präposition', 'gen'),
          t('Gdańska', 'Danzig', 'Gdańsk', 'GDAN-ska', 'Eigenname', 'gen'),
          p('.'),
        ],
      },
      {
        id: 'pl2-s2',
        translation: 'Die polnischen Reisenden unterhalten sich leise über das Wetter.',
        tokens: [
          t('Polscy', 'polnische (męskoos.)', 'polski', 'POL-stsy', 'Adjektiv', 'nom'),
          t('pasażerowie', 'Reisende', 'pasażer', 'pa-sa-sche-RO-wje', 'Substantiv', 'nom'),
          t('rozmawiają', 'unterhalten sich', 'rozmawiać', 'ros-ma-WJA-jon', 'Verb'),
          t('cicho', 'leise', 'cicho', 'TSCHI-cho', 'Adverb'),
          t('o', 'über', 'o', 'o', 'Präposition', 'lok'),
          t('pogodzie', 'Wetter', 'pogoda', 'po-GO-dsche', 'Substantiv', 'lok'),
          p('.'),
        ],
      },
      {
        id: 'pl2-s3',
        translation: 'Ich habe meine Fahrkarte schon im Handy und eine Tasche unter dem Sitz.',
        tokens: [
          t('Mam', 'ich habe', 'mieć', 'mam', 'Verb'),
          t('już', 'schon', 'już', 'jusch', 'Adverb'),
          t('bilet', 'Fahrkarte', 'bilet', 'BI-let', 'Substantiv', 'akk'),
          t('w', 'im', 'w', 'w', 'Präposition', 'lok'),
          t('telefonie', 'Telefon', 'telefon', 'te-le-FO-nje', 'Substantiv', 'lok'),
          t('oraz', 'sowie', 'oraz', 'O-ras', 'Konjunktion'),
          t('torbę', 'Tasche', 'torba', 'TOR-be', 'Substantiv', 'akk'),
          t('pod', 'unter', 'pod', 'pod', 'Präposition', 'ins'),
          t('siedzeniem', 'Sitz', 'siedzenie', 'sche-DSE-njem', 'Substantiv', 'ins'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'pl2-q1',
        question: 'Warum heißt es „szybkim pociągiem“?',
        options: [
          'Verkehrsmittel stehen im Instrumental (Narzędnik).',
          'Nach „jechać“ folgt immer der Dativ.',
          '„Pociąg“ ist ein feminines Substantiv.',
        ],
        correctIndex: 0,
        explanation: 'Ohne Präposition stehen Verkehrsmittel im Polnischen im Instrumental: pociągiem, autobusem, rowerem.',
      },
    ],
  },
  {
    id: 'sw-sokoni',
    lang: 'sw-TZ',
    level: 'A1',
    title: 'Asubuhi sokoni Arusha',
    subtitle: 'Einkaufen auf dem Markt in Tansania mit höflicher Begrüßung',
    topic: 'Markt & Alltag',
    sentences: [
      {
        id: 'sw-s1',
        translation: 'Guten Morgen! Wie geht es dir heute auf dem Markt?',
        tokens: [
          t('Habari', 'Nachrichten / Guten', 'habari', 'ha-BA-ri', 'Substantiv'),
          t('za', 'von / des', 'za', 'sa', 'Konnektor'),
          t('asubuhi', 'Morgen', 'asubuhi', 'a-su-BU-hi', 'Substantiv'),
          p('!'),
          t('Hujambo', 'Wie geht es dir?', 'hujambo', 'hu-DJAM-bo', 'Gruß'),
          t('leo', 'heute', 'leo', 'LE-o', 'Adverb'),
          t('sokoni', 'auf dem Markt', 'soko', 'so-KO-ni', 'Substantiv'),
          p('?'),
        ],
      },
      {
        id: 'sw-s2',
        translation: 'Mir geht es gut! Ich möchte drei reife Mangos und zwei Kilo Bananen kaufen.',
        tokens: [
          t('Sijambo', 'Mir geht es gut', 'sijambo', 'si-DJAM-bo', 'Gruß'),
          p('!'),
          t('Ninataka', 'ich möchte', 'taka', 'ni-na-TA-ka', 'Verb'),
          t('kununua', 'kaufen', 'nunua', 'ku-nu-NU-a', 'Infinitiv'),
          t('maembe', 'Mangos', 'embe', 'ma-EM-be', 'Substantiv'),
          t('matatu', 'drei', 'tatu', 'ma-TA-tu', 'Zahlwort'),
          t('mabivu', 'reife', 'bivu', 'ma-BI-wu', 'Adjektiv'),
          t('na', 'und', 'na', 'na', 'Konjunktion'),
          t('ndizi', 'Bananen', 'ndizi', 'n-DI-si', 'Substantiv'),
          t('kilo', 'Kilo', 'kilo', 'KI-lo', 'Substantiv'),
          t('mbili', 'zwei', 'mbili', 'm-BI-li', 'Zahlwort'),
          p('.'),
        ],
      },
      {
        id: 'sw-s3',
        translation: 'Wie viel kostet das zusammen? Vielen Dank, mein Freund.',
        tokens: [
          t('Zote', 'alle zusammen', 'ote', 'SO-te', 'Pronomen'),
          t('ni', 'sind / kostet', 'ni', 'ni', 'Kopula'),
          t('shilingi', 'Schilling', 'shilingi', 'schi-LIN-gi', 'Substantiv'),
          t('ngapi', 'wie viel', 'ngapi', 'n-GA-pi', 'Fragewort'),
          p('?'),
          t('Asante', 'Danke', 'asante', 'a-SAN-te', 'Ausdruck'),
          t('sana', 'sehr', 'sana', 'SA-na', 'Adverb'),
          p(','),
          t('rafiki', 'Freund', 'rafiki', 'ra-FI-ki', 'Substantiv'),
          t('yangu', 'mein', 'angu', 'JAN-gu', 'Possessivpronomen'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'sw-q1',
        question: 'Was bedeutet „sokoni“?',
        options: ['Am Strand', 'Auf dem Markt', 'Im Restaurant'],
        correctIndex: 1,
        explanation: '„soko“ heißt Markt; die Endung „-ni“ markiert im Swahili den Ort (Lokativ).',
      },
    ],
  },
  {
    id: 'en-gb-station',
    lang: 'en-GB',
    level: 'B1',
    title: 'A rainy morning at Paddington',
    subtitle: 'Britisches Alltagsenglisch mit höflichen Floskeln',
    topic: 'Reisen & Alltag',
    sentences: [
      {
        id: 'engb-s1',
        translation: 'Entschuldigen Sie, fährt der nächste Zug nach Oxford von Gleis vier ab?',
        tokens: [
          t('Excuse', 'Entschuldigen Sie', 'excuse', 'ɪkˈskjuːz', 'Verb'),
          t('me', 'mir / mich', 'I', 'miː', 'Pronomen'),
          p(','),
          t('does', 'tut (Hilfsverb)', 'do', 'dʌz', 'Hilfsverb'),
          t('the', 'der', 'the', 'ðə', 'Artikel'),
          t('next', 'nächste', 'next', 'nekst', 'Adjektiv'),
          t('train', 'Zug', 'train', 'treɪn', 'Substantiv'),
          t('to', 'nach', 'to', 'tuː', 'Präposition'),
          t('Oxford', 'Oxford', 'Oxford', 'ˈɒksfəd', 'Eigenname'),
          t('depart', 'abfahren', 'depart', 'dɪˈpɑːt', 'Verb'),
          t('from', 'von', 'from', 'frɒm', 'Präposition'),
          t('platform', 'Gleis / Bahnsteig', 'platform', 'ˈplætfɔːm', 'Substantiv'),
          t('four', 'vier', 'four', 'fɔː', 'Zahlwort'),
          p('?'),
        ],
      },
      {
        id: 'engb-s2',
        translation: 'Ja, aber es gibt wegen des Regens leider zehn Minuten Verspätung.',
        tokens: [
          t('Yes', 'Ja', 'yes', 'jes', 'Partikel'),
          p(','),
          t('though', 'allerdings', 'though', 'ðəʊ', 'Konjunktion'),
          t('I', 'ich', 'I', 'aɪ', 'Pronomen'),
          t('am', 'bin', 'be', 'æm', 'Verb'),
          t('afraid', 'leider / fürchte', 'afraid', 'əˈfreɪd', 'Adjektiv'),
          t('there', 'dort / es', 'there', 'ðeə', 'Adverb'),
          t('is', 'ist / gibt', 'be', 'ɪz', 'Verb'),
          t('a', 'eine', 'a', 'ə', 'Artikel'),
          t('ten-minute', 'zehnminütige', 'ten-minute', 'ten ˈmɪnɪt', 'Adjektiv'),
          t('delay', 'Verspätung', 'delay', 'dɪˈleɪ', 'Substantiv'),
          t('owing', 'aufgrund', 'owe', 'ˈəʊɪŋ', 'Präposition'),
          t('to', 'wegen', 'to', 'tuː', 'Präposition'),
          t('the', 'des', 'the', 'ðə', 'Artikel'),
          t('rain', 'Regens', 'rain', 'reɪn', 'Substantiv'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'engb-q1',
        question: 'Welches Wort nutzt britisches Englisch für „Bahnsteig“?',
        options: ['Track', 'Platform', 'Sidewalk'],
        correctIndex: 1,
        explanation: 'Im britischen Englisch sagt man „platform“ (im US-Englisch häufiger „track“).',
      },
    ],
  },
  {
    id: 'en-us-coffee',
    lang: 'en-US',
    level: 'A2',
    title: 'Quick stop at a Seattle diner',
    subtitle: 'Amerikanisches Englisch für Bestellung und Smalltalk',
    topic: 'Essen & Trinken',
    sentences: [
      {
        id: 'enus-s1',
        translation: 'Kann ich bitte einen großen Filterkaffee zum Mitnehmen und einen Blaubeer-Muffin haben?',
        tokens: [
          t('Could', 'Könnte', 'can', 'kʊd', 'Modalverb'),
          t('I', 'ich', 'I', 'aɪ', 'Pronomen'),
          t('get', 'bekommen', 'get', 'ɡet', 'Verb'),
          t('a', 'einen', 'a', 'ə', 'Artikel'),
          t('large', 'großen', 'large', 'lɑːrdʒ', 'Adjektiv'),
          t('drip', 'Filter-', 'drip', 'drɪp', 'Substantiv'),
          t('coffee', 'Kaffee', 'coffee', 'ˈkɔːfi', 'Substantiv'),
          t('to', 'zum', 'to', 'tuː', 'Partikel'),
          t('go', 'Mitnehmen', 'go', 'ɡoʊ', 'Verb'),
          t('and', 'und', 'and', 'ænd', 'Konjunktion'),
          t('a', 'einen', 'a', 'ə', 'Artikel'),
          t('blueberry', 'Blaubeer-', 'blueberry', 'ˈbluːberi', 'Substantiv'),
          t('muffin', 'Muffin', 'muffin', 'ˈmʌfɪn', 'Substantiv'),
          p(','),
          t('please', 'bitte', 'please', 'pliːz', 'Adverb'),
          p('?'),
        ],
      },
      {
        id: 'enus-s2',
        translation: 'Klar, das macht insgesamt sieben Dollar fünfzig inklusive Steuern.',
        tokens: [
          t('Sure', 'Klar', 'sure', 'ʃʊr', 'Adverb'),
          t('thing', 'Sache (klar)', 'thing', 'θɪŋ', 'Substantiv'),
          p(','),
          t('that', 'das', 'that', 'ðæt', 'Pronomen'),
          t('comes', 'macht / kommt', 'come', 'kʌmz', 'Verb'),
          t('to', 'auf', 'to', 'tuː', 'Präposition'),
          t('seven', 'sieben', 'seven', 'ˈsevən', 'Zahlwort'),
          t('fifty', 'fünfzig', 'fifty', 'ˈfɪfti', 'Zahlwort'),
          t('with', 'mit / inklusive', 'with', 'wɪð', 'Präposition'),
          t('tax', 'Steuer', 'tax', 'tæks', 'Substantiv'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'enus-q1',
        question: 'Was bedeutet „to go“ im US-Café?',
        options: ['Zum Mitnehmen', 'Sofort bezahlen', 'Ohne Koffein'],
        correctIndex: 0,
        explanation: 'In den USA heißt „to go“ zum Mitnehmen (in Großbritannien meist „takeaway“).',
      },
    ],
  },
  {
    id: 'it-colazione',
    lang: 'it-IT',
    level: 'A2',
    title: 'Colazione al bar a Bologna',
    subtitle: 'Italienische Barkultur und höfliche Bestellungen',
    topic: 'Café & Alltag',
    sentences: [
      {
        id: 'it-s1',
        translation: 'Guten Morgen! Ich hätte gern einen Cappuccino und ein Croissant mit Pistaziencreme.',
        tokens: [
          t('Buongiorno', 'Guten Morgen', 'buongiorno', 'bwon-DJOR-no', 'Gruß'),
          p('!'),
          t('Vorrei', 'Ich hätte gern', 'volere', 'wor-REJ', 'Verb'),
          t('un', 'einen', 'uno', 'un', 'Artikel'),
          t('cappuccino', 'Cappuccino', 'cappuccino', 'kap-pu-TSCHI-no', 'Substantiv'),
          t('e', 'und', 'e', 'e', 'Konjunktion'),
          t('un', 'ein', 'uno', 'un', 'Artikel'),
          t('cornetto', 'Hörnchen / Croissant', 'cornetto', 'kor-NET-to', 'Substantiv'),
          t('al', 'mit', 'al', 'al', 'Präposition'),
          t('pistacchio', 'Pistazie', 'pistacchio', 'pi-STAK-kjo', 'Substantiv'),
          p('.'),
        ],
      },
      {
        id: 'it-s2',
        translation: 'Möchten Sie an der Theke trinken oder setzen Sie sich an einen Tisch?',
        tokens: [
          t('Prende', 'Nehmen Sie', 'prendere', 'PREN-de', 'Verb'),
          t('al', 'an der', 'al', 'al', 'Präposition'),
          t('banco', 'Theke', 'banco', 'BAN-ko', 'Substantiv'),
          t('o', 'oder', 'o', 'o', 'Konjunktion'),
          t('si', 'sich', 'si', 'si', 'Reflexivpronomen'),
          t('siede', 'setzen Sie', 'sedersi', 'SJE-de', 'Verb'),
          t('al', 'an den', 'al', 'al', 'Präposition'),
          t('tavolo', 'Tisch', 'tavolo', 'TA-wo-lo', 'Substantiv'),
          p('?'),
        ],
      },
    ],
    questions: [
      {
        id: 'it-q1',
        question: 'Was bedeutet „al banco“?',
        options: ['Auf der Terrasse', 'An der Theke (im Stehen)', 'Auf der Bank draußen'],
        correctIndex: 1,
        explanation: 'In italienischen Bars trinkt man den Espresso meist günstiger im Stehen „al banco“.',
      },
    ],
  },
  {
    id: 'es-tapas',
    lang: 'es-ES',
    level: 'A2',
    title: 'Una tarde en Sevilla',
    subtitle: 'Bestellen im Restaurant und Zeitangaben auf Spanisch',
    topic: 'Essen & Stadt',
    sentences: [
      {
        id: 'es-s1',
        translation: 'Guten Abend, haben Sie einen freien Tisch auf der Terrasse für zwei Personen?',
        tokens: [
          t('Buenas', 'Gute (Abend)', 'bueno', 'BWE-nas', 'Adjektiv'),
          t('tardes', 'Nachmittag / Abend', 'tarde', 'TAR-des', 'Substantiv'),
          p(','),
          t('¿tienen', 'haben Sie', 'tener', 'TJE-nen', 'Verb'),
          t('una', 'einen', 'uno', 'U-na', 'Artikel'),
          t('mesa', 'Tisch', 'mesa', 'ME-sa', 'Substantiv'),
          t('libre', 'freien', 'libre', 'LI-bre', 'Adjektiv'),
          t('en', 'auf', 'en', 'en', 'Präposition'),
          t('la', 'der', 'la', 'la', 'Artikel'),
          t('terraza', 'Terrasse', 'terraza', 'te-RA-tha', 'Substantiv'),
          t('para', 'für', 'para', 'PA-ra', 'Präposition'),
          t('dos', 'zwei', 'dos', 'dos', 'Zahlwort'),
          t('personas', 'Personen', 'persona', 'per-SO-nas', 'Substantiv'),
          p('?'),
        ],
      },
      {
        id: 'es-s2',
        translation: 'Natürlich! Um halb neun bringen wir Ihnen Oliven und ein Glas Wasser.',
        tokens: [
          t('¡Claro', 'Klar', 'claro', 'KLA-ro', 'Adjektiv'),
          p('!'),
          t('A', 'um', 'a', 'a', 'Präposition'),
          t('las', 'die', 'la', 'las', 'Artikel'),
          t('ocho', 'acht', 'ocho', 'O-tscho', 'Zahlwort'),
          t('y', 'und', 'y', 'i', 'Konjunktion'),
          t('media', 'halb (30 Min.)', 'medio', 'ME-dja', 'Adjektiv'),
          t('les', 'Ihnen', 'les', 'les', 'Pronomen'),
          t('traemos', 'bringen wir', 'traer', 'tra-E-mos', 'Verb'),
          t('aceitunas', 'Oliven', 'aceituna', 'a-thej-TU-nas', 'Substantiv'),
          t('y', 'und', 'y', 'i', 'Konjunktion'),
          t('un', 'ein', 'uno', 'un', 'Artikel'),
          t('vaso', 'Glas', 'vaso', 'BA-so', 'Substantiv'),
          t('de', 'von', 'de', 'de', 'Präposition'),
          t('agua', 'Wasser', 'agua', 'A-gwa', 'Substantiv'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'es-q1',
        question: 'Welche Uhrzeit ist „a las ocho y media“?',
        options: ['7:30 Uhr', '8:30 Uhr', '9:30 Uhr'],
        correctIndex: 1,
        explanation: 'Im Spanischen zählt man „acht und halb“ = 8:30 Uhr (anders als im Deutschen „halb neun“).',
      },
    ],
  },
  {
    id: 'fr-boulangerie',
    lang: 'fr-FR',
    level: 'A2',
    title: 'À la boulangerie du quartier',
    subtitle: 'Französische Höflichkeit, Mengenangaben und Zahlen',
    topic: 'Einkaufen & Bäckerei',
    sentences: [
      {
        id: 'fr-s1',
        translation: 'Guten Tag Madame, ich möchte gern ein knuspriges Baguette und zwei Mandelcroissants.',
        tokens: [
          t('Bonjour', 'Guten Tag', 'bonjour', 'bon-SCHUR', 'Gruß'),
          t('madame', 'Madame / gnädige Frau', 'madame', 'ma-DAM', 'Substantiv'),
          p(','),
          t('je', 'ich', 'je', 'schö', 'Pronomen'),
          t('voudrais', 'hätte gern', 'vouloir', 'wu-DRE', 'Verb'),
          t('une', 'ein', 'un', 'ün', 'Artikel'),
          t('baguette', 'Baguette', 'baguette', 'ba-GET', 'Substantiv'),
          t('bien', 'sehr / schön', 'bien', 'bjän', 'Adverb'),
          t('cuite', 'gebacken / knusprig', 'cuit', 'küit', 'Adjektiv'),
          t('et', 'und', 'et', 'e', 'Konjunktion'),
          t('deux', 'zwei', 'deux', 'dö', 'Zahlwort'),
          t('croissants', 'Croissants', 'croissant', 'krwa-SAN', 'Substantiv'),
          t('aux', 'mit', 'aux', 'o', 'Präposition'),
          t('amandes', 'Mandeln', 'amande', 'a-MAND', 'Substantiv'),
          p('.'),
        ],
      },
      {
        id: 'fr-s2',
        translation: 'Darf es sonst noch etwas sein? Das macht zusammen fünf Euro zwanzig.',
        tokens: [
          t('Et', 'Und', 'et', 'e', 'Konjunktion'),
          t('avec', 'damit / dazu', 'avec', 'a-WEK', 'Präposition'),
          t('ceci', 'diesem', 'ceci', 'sö-SI', 'Pronomen'),
          p('?'),
          t('Cela', 'Das', 'cela', 'sö-LA', 'Pronomen'),
          t('fait', 'macht', 'faire', 'fe', 'Verb'),
          t('cinq', 'fünf', 'cinq', 'sänk', 'Zahlwort'),
          t('euros', 'Euro', 'euro', 'ö-RO', 'Substantiv'),
          t('vingt', 'zwanzig', 'vingt', 'wän', 'Zahlwort'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'fr-q1',
        question: 'Was bedeutet die Standardfrage „Et avec ceci ?“ beim Bäcker?',
        options: ['Möchten Sie bar zahlen?', 'Darf es sonst noch etwas sein?', 'Haben Sie eine Tüte dabei?'],
        correctIndex: 1,
        explanation: '„Et avec ceci ?“ (wörtlich: Und mit diesem?) ist die klassische Verkäufer-Frage nach weiteren Wünschen.',
      },
    ],
  },
  {
    id: 'ro-bucuresti',
    lang: 'ro-RO',
    level: 'A2',
    title: 'O plimbare prin București',
    subtitle: 'Nachgestellter bestimmter Artikel und Wegbeschreibungen',
    topic: 'Stadt & Orientierung',
    sentences: [
      {
        id: 'ro-s1',
        translation: 'Heute scheint die Sonne und der Park im Zentrum ist voller Menschen.',
        tokens: [
          t('Astăzi', 'Heute', 'astăzi', 'AS-täs', 'Adverb'),
          t('soarele', 'die Sonne', 'soare', 'SWA-re-le', 'Substantiv'),
          t('strălucește', 'scheint / leuchtet', 'străluci', 'strä-lu-TSCHESCH-te', 'Verb'),
          t('iar', 'und / während', 'iar', 'jar', 'Konjunktion'),
          t('parcul', 'der Park', 'parc', 'PAR-kul', 'Substantiv'),
          t('din', 'im / aus', 'din', 'din', 'Präposition'),
          t('centru', 'Zentrum', 'centru', 'TSCHEN-tru', 'Substantiv'),
          t('este', 'ist', 'fi', 'JES-te', 'Verb'),
          t('plin', 'voll', 'plin', 'plin', 'Adjektiv'),
          t('de', 'von / mit', 'de', 'de', 'Präposition'),
          t('oameni', 'Menschen', 'om', 'WA-menj', 'Substantiv'),
          p('.'),
        ],
      },
      {
        id: 'ro-s2',
        translation: 'Wo befindet sich die nächste U-Bahn-Station? Geradeaus bis zur Ampel.',
        tokens: [
          t('Unde', 'Wo', 'unde', 'UN-de', 'Fragewort'),
          t('se', 'sich', 'se', 'se', 'Pronomen'),
          t('află', 'befindet', 'afla', 'A-flä', 'Verb'),
          t('cea', 'die', 'cel', 'tscha', 'Artikel'),
          t('mai', 'mehr (Superlativ)', 'mai', 'maj', 'Adverb'),
          t('apropiată', 'nächste', 'apropiat', 'a-pro-PJA-tä', 'Adjektiv'),
          t('stație', 'Station', 'stație', 'STA-tsi-je', 'Substantiv'),
          t('de', 'für', 'de', 'de', 'Präposition'),
          t('metrou', 'U-Bahn', 'metrou', 'me-TROU', 'Substantiv'),
          p('?'),
          t('Înainte', 'Geradeaus', 'înainte', 'y-na-IN-te', 'Adverb'),
          t('până', 'bis', 'până', 'PY-nä', 'Präposition'),
          t('la', 'zu', 'la', 'la', 'Präposition'),
          t('semafor', 'Ampel', 'semafor', 'se-ma-FOR', 'Substantiv'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'ro-q1',
        question: 'Wo steht im Rumänischen der bestimmte Artikel bei „parcul“ (der Park)?',
        options: ['Als eigenes Wort davor', 'Hinten am Wort (-ul)', 'Es gibt keinen Artikel'],
        correctIndex: 1,
        explanation: 'Im Rumänischen wird der bestimmte Artikel hinten angehängt: parc (Park) → parcul (der Park).',
      },
    ],
  },
  {
    id: 'pt-lisboa',
    lang: 'pt-PT',
    level: 'A2',
    title: 'Um café em Lisboa (pt-PT)',
    subtitle: 'Europäisches Portugiesisch mit „estou a + Infinitiv“',
    topic: 'Alltag & Café',
    sentences: [
      {
        id: 'pt-s1',
        translation: 'Guten Tag! Ich möchte gern einen Espresso und ein Pastel de Nata.',
        tokens: [
          t('Bom', 'Guten', 'bom', 'bon', 'Adjektiv'),
          t('dia', 'Tag', 'dia', 'DI-a', 'Substantiv'),
          p('!'),
          t('Queria', 'Ich möchte gern', 'querer', 'ke-RI-a', 'Verb'),
          t('uma', 'einen (Espresso)', 'um', 'U-ma', 'Artikel'),
          t('bica', 'Espresso (Lissabon)', 'bica', 'BI-ka', 'Substantiv'),
          t('e', 'und', 'e', 'i', 'Konjunktion'),
          t('um', 'ein', 'um', 'un', 'Artikel'),
          t('pastel', 'Törtchen', 'pastel', 'pasch-TEL', 'Substantiv'),
          t('de', 'von', 'de', 'di', 'Präposition'),
          t('nata', 'Sahne / Pudding', 'nata', 'NA-ta', 'Substantiv'),
          p('.'),
        ],
      },
      {
        id: 'pt-s2',
        translation: 'Ich lerne gerade Portugiesisch und fahre später mit der Straßenbahn.',
        tokens: [
          t('Estou', 'Ich bin', 'estar', 'schto', 'Verb'),
          t('a', 'am (Verlaufsform)', 'a', 'a', 'Präposition'),
          t('aprender', 'lernen', 'aprender', 'a-pren-DER', 'Verb'),
          t('português', 'Portugiesisch', 'português', 'pur-tu-GESCH', 'Substantiv'),
          t('e', 'und', 'e', 'i', 'Konjunktion'),
          t('vou', 'ich fahre / gehe', 'ir', 'wo', 'Verb'),
          t('apanhar', 'nehmen / erwischen', 'apanhar', 'a-pa-NJAR', 'Verb'),
          t('o', 'die', 'o', 'u', 'Artikel'),
          t('elétrico', 'Straßenbahn (pt-PT)', 'elétrico', 'i-LE-tri-ku', 'Substantiv'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'pt-q1',
        question: 'Wie bildet man in Portugal (pt-PT) die Verlaufsform „ich lerne gerade“?',
        options: ['estou aprendendo', 'estou a aprender', 'sou aprender'],
        correctIndex: 1,
        explanation: 'In Portugal verwendet man „estar a + Infinitiv“ (estou a aprender), während Brasilien „-ndo“ bevorzugt.',
      },
    ],
  },
  {
    id: 'ar-cafe',
    lang: 'ar-SA',
    level: 'A1',
    title: 'صباح الخير في المقهى',
    subtitle: 'Höfliche Begrüßung und Bestellung im Rechts-nach-Links-Text (RTL)',
    topic: 'Begrüßung & Café',
    sentences: [
      {
        id: 'ar-s1',
        translation: 'Guten Morgen! Ich möchte bitte eine Tasse Minztee.',
        tokens: [
          t('صباح', 'Morgen', 'صباح', 'ṣabāḥ', 'Substantiv'),
          t('الخير', 'das Gute', 'خير', 'al-khayr', 'Substantiv'),
          p('!'),
          t('أريد', 'ich möchte', 'أراد', 'urīdu', 'Verb'),
          t('كوب', 'eine Tasse / Glas', 'كوب', 'kūb', 'Substantiv'),
          t('شاي', 'Tee', 'شاي', 'shāy', 'Substantiv'),
          t('بالنعناع', 'mit Minze', 'نعناع', 'bi-n-naʿnāʿ', 'Substantiv'),
          t('من فضلك', 'bitte', 'فضل', 'min faḍlik', 'Ausdruck'),
          p('.'),
        ],
      },
      {
        id: 'ar-s2',
        translation: 'Das Wetter ist heute wunderbar und der Ort ist sehr ruhig.',
        tokens: [
          t('الجو', 'das Wetter', 'جو', 'al-jaww', 'Substantiv'),
          t('جميل', 'schön / wunderbar', 'جميل', 'jamīl', 'Adjektiv'),
          t('اليوم', 'heute', 'يوم', 'al-yawm', 'Substantiv'),
          t('والمكان', 'und der Ort', 'مكان', 'wa-l-makān', 'Substantiv'),
          t('هادئ', 'ruhig', 'هادئ', 'hādiʾ', 'Adjektiv'),
          t('جداً', 'sehr', 'جداً', 'jiddan', 'Adverb'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'ar-q1',
        question: 'Was bedeutet „من فضلك“ (min faḍlik)?',
        options: ['Guten Appetit', 'Bitte (höflich)', 'Die Rechnung'],
        correctIndex: 1,
        explanation: '„min faḍlik“ (an eine männliche oder „min faḍliki“ an eine weibliche Person) heißt „bitte“.',
      },
    ],
  },
  {
    id: 'tr-istanbul',
    lang: 'tr-TR',
    level: 'A2',
    title: 'Kadıköy vapurunda çay',
    subtitle: 'Türkische Endungen (Lokativ -da/-de) auf der Fähre',
    topic: 'Reisen & Alltag',
    sentences: [
      {
        id: 'tr-s1',
        translation: 'Auf der Fähre nach Kadıköy trinken wir heißen türkischen Tee und essen Simit.',
        tokens: [
          t('Kadıköy', 'Kadıköy', 'Kadıköy', 'ka-DY-köj', 'Eigenname'),
          t('vapurunda', 'auf der Fähre', 'vapur', 'wa-pu-run-DA', 'Substantiv'),
          t('sıcak', 'heiß', 'sıcak', 'SY-dschak', 'Adjektiv'),
          t('Türk', 'türkisch', 'Türk', 'türk', 'Adjektiv'),
          t('çayı', 'Tee (bestimmt)', 'çay', 'tscha-JY', 'Substantiv'),
          t('içiyoruz', 'wir trinken', 'içmek', 'i-TSCHI-jo-rus', 'Verb'),
          t('ve', 'und', 've', 'we', 'Konjunktion'),
          t('simit', 'Sesamring', 'simit', 'si-MIT', 'Substantiv'),
          t('yiyoruz', 'wir essen', 'yemek', 'ji-JO-rus', 'Verb'),
          p('.'),
        ],
      },
      {
        id: 'tr-s2',
        translation: 'Das Meer ist heute sehr ruhig und in zwanzig Minuten sind wir am Hafen.',
        tokens: [
          t('Deniz', 'das Meer', 'deniz', 'de-NIS', 'Substantiv'),
          t('bugün', 'heute', 'bugün', 'bu-GÜN', 'Adverb'),
          t('çok', 'sehr', 'çok', 'tschok', 'Adverb'),
          t('sakin', 'ruhig', 'sakin', 'sa-KIN', 'Adjektiv'),
          p(','),
          t('yirmi', 'zwanzig', 'yirmi', 'jir-MI', 'Zahlwort'),
          t('dakika', 'Minuten', 'dakika', 'da-ki-KA', 'Substantiv'),
          t('içinde', 'innerhalb / in', 'iç', 'i-tschin-DE', 'Postposition'),
          t('iskeledeyiz', 'sind wir am Pier', 'iskele', 'is-ke-le-de-JIS', 'Substantiv'),
          p('.'),
        ],
      },
    ],
    questions: [
      {
        id: 'tr-q1',
        question: 'Was drückt die Endung „-da / -de“ in „vapurunda“ und „iskeledeyiz“ aus?',
        options: ['Die Richtung (wohin?)', 'Den Ort (wo? auf/an/in)', 'Die Vergangenheit'],
        correctIndex: 1,
        explanation: 'Der Lokativ (-da/-de/-ta/-te) beschreibt im Türkischen den Ort („auf der Fähre“, „am Pier“).',
      },
    ],
  },
  {
    id: 'zh-shudian',
    lang: 'zh-CN',
    level: 'A2',
    title: '周末去书店买书',
    subtitle: 'Wortsegmentierte Zeichen mit Pinyin für direktes Antippen',
    topic: 'Freizeit & Einkaufen',
    sentences: [
      {
        id: 'zh-s1',
        translation: 'Am Samstagvormittag fahre ich mit der U-Bahn ins Stadtzentrum, um Bücher zu kaufen.',
        tokens: [
          t('星期六', 'Samstag', '星期六', 'xīngqīliù', 'Substantiv'),
          t('上午', 'Vormittag', '上午', 'shàngwǔ', 'Substantiv'),
          p('，'),
          t('我', 'ich', '我', 'wǒ', 'Pronomen'),
          t('坐', 'fahren (mit)', '坐', 'zuò', 'Verb'),
          t('地铁', 'U-Bahn', '地铁', 'dìtiě', 'Substantiv'),
          t('去', 'gehen / fahren nach', '去', 'qù', 'Verb'),
          t('市中心', 'Stadtzentrum', '市中心', 'shìzhōngxīn', 'Substantiv'),
          t('买', 'kaufen', '买', 'mǎi', 'Verb'),
          t('书', 'Bücher', '书', 'shū', 'Substantiv'),
          p('。'),
        ],
      },
      {
        id: 'zh-s2',
        translation: 'Dieser kleine Buchladen ist sehr ruhig; ich habe zwei chinesische Romane ausgesucht.',
        tokens: [
          t('这家', 'dieser (Zählwort)', '这家', 'zhè jiā', 'Demonstrativ'),
          t('小', 'kleine', '小', 'xiǎo', 'Adjektiv'),
          t('书店', 'Buchladen', '书店', 'shūdiàn', 'Substantiv'),
          t('很', 'sehr', '很', 'hěn', 'Adverb'),
          t('安静', 'ruhig', '安静', 'ānjìng', 'Adjektiv'),
          p('，'),
          t('我', 'ich', '我', 'wǒ', 'Pronomen'),
          t('挑了', 'habe ausgesucht', '挑', 'tiāo le', 'Verb'),
          t('两本', 'zwei (Zählwort Buch)', '两本', 'liǎng běn', 'Zahlwort'),
          t('中文', 'chinesische', '中文', 'Zhōngwén', 'Substantiv'),
          t('小说', 'Romane', '小说', 'xiǎoshuō', 'Substantiv'),
          p('。'),
        ],
      },
    ],
    questions: [
      {
        id: 'zh-q1',
        question: 'Welches Zählwort steht vor Büchern in „两本小说“?',
        options: ['家 (jiā)', '本 (běn)', '个 (gè)'],
        correctIndex: 1,
        explanation: 'Für gebundene Bücher, Hefte und Zeitschriften nutzt Chinesisch das Zählwort 本 (běn).',
      },
    ],
  },
];

export function getLessonsForLanguage(lang: LanguageCode): Lesson[] {
  return CURATED_LESSONS.filter((lesson) => lesson.lang === lang);
}

/**
 * Local 0-token tokenizer for user-pasted custom texts (supports CJK, Arabic RTL, and Latin scripts).
 */
export function tokenizeCustomText(rawText: string, lang: LanguageCode): Lesson {
  const clean = rawText.trim();
  const sentenceChunks = clean
    .split(/(?<=[.!?。！？])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const isChinese = lang === 'zh-CN';

  const sentences = sentenceChunks.map((sentenceText, idx) => {
    const tokens: WordToken[] = [];
    if (isChinese) {
      // Segment CJK characters or contiguous ASCII/punctuation
      const parts = sentenceText.match(/[\u4e00-\u9fff]|[A-Za-z0-9]+|[^\s]/g) ?? [];
      for (const part of parts) {
        if (/^[.,!?;:，。！？；：「」『』（）()]+$/.test(part)) {
          tokens.push(p(part));
        } else {
          tokens.push({
            text: part,
            lemma: part,
            translation: 'Eigener Text (antippen zum Vorlesen / Speichern)',
          });
        }
      }
    } else {
      const parts = sentenceText.match(/[\p{L}\p{M}0-9'-]+|[.,!?;:„“"()¿¡،؟]/gu) ?? [];
      for (const part of parts) {
        if (/^[.,!?;:„“"()¿¡،؟]+$/u.test(part)) {
          tokens.push(p(part));
        } else {
          tokens.push({
            text: part,
            lemma: part.toLowerCase(),
            translation: 'Eigener Text (antippen zum Vorlesen / Speichern)',
          });
        }
      }
    }

    return {
      id: `custom-${idx}`,
      tokens,
      translation: 'Eigener Übungstext (ohne automatische Übersetzung)',
    };
  });

  return {
    id: `custom-lesson-${Date.now()}`,
    lang,
    level: 'A2',
    title: 'Eigener Übungstext',
    subtitle: 'Lokal segmentiert – nutzbar für Lückentext, Satzbau & Audio',
    topic: 'Eigener Text',
    sentences,
    questions: [],
  };
}
