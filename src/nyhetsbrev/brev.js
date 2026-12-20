/* =====================================================================
   MÅNADSBREV — den enda filen som behöver ändras för ett nytt brev.

   Lägg det nyaste brevet ÖVERST i listan. Fält:

     id          kort namn utan mellanslag, blir adressen: nyhetsbrev.html#/brev/<id>
     monthLabel  t.ex. 'Januari 2027'
     publishedAt datum 'ÅÅÅÅ-MM-DD'
     title       rubriken som syns på Hem och i arkivet
     pageTitle   (valfri) annan rubrik överst på själva brevsidan
     imageSrc    (valfri) bildfil i public/nyhetsbrev/bilder/, t.ex. 'januari.webp'.
                 Alla bilder blåtonas automatiskt. För samma speed lines + hatching som
                 resten av sidan: kör scripts/linjebild.py på fotot först.
     imageCaption(valfri) bildtext
     art         (valfri) 'snö' = vinterlandskapet med det förseglade brevet
     paragraphs  styckena, ett per rad i listan
     pullQuote   (valfri) citat som visas i sidospalten
     poem        (valfri) dikt, en rad per textsträng ('' = tom rad)
     quote       (valfri) citat under texten: { lines: ['rad', ...], by: 'Namn', source: 'Verk', lang: 'en' }
     readMin     (valfri) räknas annars ut automatiskt
   ===================================================================== */
(function () {
  'use strict';
  var C = (window.PERSONAL_PORTFOLIO = window.PERSONAL_PORTFOLIO || {});

  C.LETTERS = [
    {
      id: 'december-2026',
      monthLabel: 'December 2026',
      publishedAt: '2026-12-13',
      readMin: 1,
      title: 'Något ligger förseglat under granen.',
      pageTitle: 'Det första nyhetsbrevet är på väg.',
      art: 'snö',
      imageCaption: 'Förseglat. Öppnas snart.',
      paragraphs: [
        'Inget att oroa sig för. Det första riktiga brevet är på väg och kommer när det är klart, med tankar, bilder och det som hänt i innehaven.',
        'Tills dess, några ord att vänta med.'
      ],
      quote: {
        lines: ['They also serve who only stand and wait.'],
        by: 'John Milton',
        source: 'Sonett XIX, ”When I consider how my light is spent”',
        lang: 'en'
      }
    }
  ];
})();
