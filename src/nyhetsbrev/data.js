/* Innehav & Anteckningar — fasta innehav och bilder. Breven ligger i brev.js. */
(function () {
  'use strict';
  var C = (window.PERSONAL_PORTFOLIO = window.PERSONAL_PORTFOLIO || {});

  /* Mapp för bilder: public/nyhetsbrev/bilder/ (kopieras oförändrad till sajten). */
  C.IMAGE_DIR = './nyhetsbrev/bilder/';
  /* Kursdata byggs av scripts/hamta-kurser.mjs vid varje publicering. */
  C.QUOTES_DIR = './nyhetsbrev/kurser/';
  C.SUBSCRIBE_EMAIL = 'farazfaramarzi@gmail.com';

  /* Landningssidans bakgrund (Hem). Bildens nedre halva hålls alltid fri från text. */
  C.LANDING_IMAGE = { src: 'sanddyn.webp', small: 'sanddyn-1200.webp' };

  C.VISUAL_PRESETS = [
    {
      id: 'desk',
      src: 'skrivbord.webp',  /* linjebild, gjord med scripts/linjebild.py */
      alt: 'Skrivbord i morgonljus med tryckta årsredovisningar och anteckningsbok'
    },
    {
      id: 'wafer',
      src: 'kiselplatta.webp',
      alt: 'Etsad kiselplatta bredvid skjutmått i mörk bricka'
    }
  ];

  /* Samma id:n som i scripts/hamta-kurser.mjs. */
  C.LOCKED_HOLDINGS = [
    { id: 'KO', ticker: 'KO', name: 'The Coca-Cola Company', market: 'NYSE, USD' },
    { id: 'SWED-A', ticker: 'SWED-A', name: 'Swedbank', market: 'Stockholmsbörsen, SEK' },
    { id: 'PM', ticker: 'PM', name: 'Philip Morris International', market: 'NYSE, USD' },
    { id: 'INVE-B', ticker: 'INVE-B', name: 'Investor', market: 'Stockholmsbörsen, SEK' },
    { id: 'AVANZA-EM', ticker: 'SE0012454338', name: 'Avanza Emerging Markets', market: 'Avanza Fond, SEK' },
    { id: 'GOOGL', ticker: 'GOOGL', name: 'Alphabet', market: 'NASDAQ, USD' },
    { id: 'HM-B', ticker: 'HM-B', name: 'H&M', market: 'Stockholmsbörsen, SEK' }
  ];
})();
