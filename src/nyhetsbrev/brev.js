/* =====================================================================
   MÅNADSBREV — den enda filen som behöver ändras för ett nytt brev.

   Lägg det nyaste brevet ÖVERST i listan. Fält:

     id          kort namn utan mellanslag, blir adressen: nyhetsbrev.html#/brev/<id>
     monthLabel  t.ex. 'Januari 2027'
     publishedAt datum 'ÅÅÅÅ-MM-DD'
     title       rubriken som syns på Hem och i arkivet
     pageTitle   (valfri) annan rubrik överst på själva brevsidan
     imageSrc    (valfri) omslagsbild i public/nyhetsbrev/bilder/, t.ex. 'januari.webp'.
                 Bilder tonas till bläck på papper. För speed lines + hatching: kör
                 scripts/linjebild.py på fotot först.
     imageSmall  (valfri) mindre version av omslaget till listor och Hem
     imageTone   (valfri) 'original' = visa omslaget i sina egna färger, utan toning
     imageFocus  (valfri) vilken del av bilden som ska synas när den beskärs, t.ex. '50% 70%'
     imageAlt    (valfri) kort beskrivning av bilden för skärmläsare
     imageCaption(valfri) bildtext under omslaget
     art         (valfri) 'snö' = vinterlandskapet med det förseglade brevet
     paragraphs  styckena, ett per rad i listan
     pullQuote   (valfri) citat som visas i sidospalten
     poem        (valfri) dikt, en rad per textsträng ('' = tom rad)
     quote       (valfri) citat under texten: { lines: ['rad', ...], by: 'Namn', source: 'Verk',
                 lang: 'en', translation: 'svensk översättning', big: true = extra stor stil }
     readMin     (valfri) räknas annars ut automatiskt
   ===================================================================== */
(function () {
  'use strict';
  var C = (window.PERSONAL_PORTFOLIO = window.PERSONAL_PORTFOLIO || {});

  C.LETTERS = [
    {
      id: 'december-2026',
      monthLabel: 'December 2026',
      publishedAt: '2026-12-20',
      title: 'Nybörjare på allt.',
      pageTitle: 'Nybörjare på allt, tills det sitter.',
      imageSrc: 'december-2026.webp',
      imageSmall: 'december-2026-liten.webp',
      imageTone: 'original',
      imageFocus: '50% 72%',
      imageAlt: 'En vandrare med stav i ett vetefält vid havet, med berg i fjärran',
      paragraphs: [
        'Det här har varit en otroligt insiktsfull månad. Jag har funderat mycket på vad jag vill göra med min tid, och framför allt med min fria tid.',
        'Jag har valt att använda den till att lära mig något nytt, främst sådant som är fysiskt. Att baka bröd var ett sådant försök: otroligt roligt, och det tar tid. Efter att ha bakat brödet känner jag bara att jag vill göra fler sådana saker.',
        'Det är lite som att jag vill vara nybörjare på allt, tills något verkligen sitter rätt. Målet är att jag, medan jag testar massor av nytt, ska hitta två färdigheter att gå hela vägen med. Till exempel att bli riktigt bra på att baka bröd och på att sy.',
        'Vidare har vi extremt noggrann koll på aktiemarknaden. Det är osäkra tider, och då menar jag inte bara på ett världspolitiskt plan. Enligt dem som är mer insatta och kunniga är läget osäkert. Men jag håller mina positioner och är redo att ta konsekvenserna av det.',
        'Med det vill jag önska er alla en god jul.'
      ],
      quote: {
        lines: ['Lord, we know what we are,', 'but know not what we may be.'],
        translation: 'Herre, vi vet vad vi är, men inte vad vi kan bli.',
        by: 'Ofelia',
        source: 'Hamlet, akt 4, scen 5',
        lang: 'en',
        big: true
      }
    }
  ];
})();
