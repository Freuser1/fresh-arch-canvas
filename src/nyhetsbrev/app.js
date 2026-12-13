/* Innehav & Anteckningar — undersida på farazfaramarzi.com (nyhetsbrev.html) med tre vyer:
   Hem (#/), Månadsbrev (#/letters + #/brev/<id>) och Mina aktier (#/stocks).
   Breven skrivs i brev.js, innehaven i data.js. */
import './data.js';
import './brev.js';

(function () {
  'use strict';
  var D = window.PERSONAL_PORTFOLIO;
  var main = document.getElementById('view');
  var RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var SVG_NS = 'http://www.w3.org/2000/svg';

  /* ================= DOM-hjälpare ================= */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clear(node) { if (!node) return; while (node.firstChild) node.removeChild(node.firstChild); }
  function append(parent, items) {
    if (items == null || items === false) return;
    if (Array.isArray(items)) items.forEach(function (it) { append(parent, it); });
    else if (items instanceof Node) parent.appendChild(items);
    else parent.appendChild(document.createTextNode(String(items)));
  }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'cls' || k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'style' && typeof v === 'object') {
          Object.keys(v).forEach(function (sk) { if (sk.indexOf('--') === 0) node.style.setProperty(sk, v[sk]); else node.style[sk] = v[sk]; });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, String(v));
      });
    }
    if (children != null) append(node, children);
    return node;
  }
  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'cls' || k === 'className') node.setAttribute('class', String(v));
        else node.setAttribute(k, String(v));
      });
    }
    if (children != null) append(node, children);
    return node;
  }
  function arrowSvg() { return svgEl('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' }, [svgEl('path', { d: 'M2 8h11M9 4l4 4-4 4' })]); }

  /* Ett kort filnamn ('januari.webp') hämtas från bildmappen; fulla sökvägar används som de är. */
  function resolveImg(src) {
    if (typeof src !== 'string' || !src) return null;
    if (/^(\.\/|\/|https:\/\/|data:image\/)/i.test(src)) return src;
    return D.IMAGE_DIR + src;
  }

  function photoImg(src, alt) {
    var safeSrc = resolveImg(src) || resolveImg(D.VISUAL_PRESETS[0].src);
    var wrap = el('div', { cls: 'img-shell' });
    var img = el('img', {
      src: safeSrc,
      alt: alt || 'Bild till månadsbrev',
      referrerpolicy: 'no-referrer'
    });
    img.addEventListener('error', function () {
      if (img.parentNode) {
        clear(wrap);
        wrap.appendChild(el('div', { cls: 'img-fallback' }, [
          el('span', { cls: 'mono', text: 'Månadsbrev' }),
          el('p', { cls: 'desc', style: { marginTop: '6px' }, text: alt || 'Bild' })
        ]));
      }
    });
    wrap.appendChild(img);
    return wrap;
  }

  /* Tecknad vinterbild: ett förseglat brev med rosett i snöfall. */
  function snowArt(caption) {
    var flakes = [];
    for (var i = 0; i < 46; i++) {
      var size = 2 + Math.random() * 4;
      flakes.push(el('span', {
        cls: 'flake',
        style: {
          left: (Math.random() * 100).toFixed(2) + '%',
          width: size.toFixed(1) + 'px',
          height: size.toFixed(1) + 'px',
          opacity: (0.35 + Math.random() * 0.6).toFixed(2),
          animationDuration: (7 + Math.random() * 9).toFixed(1) + 's',
          animationDelay: (-Math.random() * 16).toFixed(1) + 's',
          '--drift': ((Math.random() - 0.5) * 60).toFixed(0) + 'px',
          '--y': (Math.random() * 96).toFixed(1) + '%'
        }
      }));
    }
    var letter = svgEl('svg', { cls: 'art-letter', viewBox: '0 0 160 110', 'aria-hidden': 'true' }, [
      svgEl('rect', { x: 8, y: 14, width: 144, height: 88, rx: 2 }),
      svgEl('path', { d: 'M8 16 L80 66 L152 16' }),
      svgEl('path', { cls: 'ribbon', d: 'M80 14 V102 M8 62 H152' }),
      svgEl('path', { cls: 'bow', d: 'M80 62 C62 40 46 52 60 66 C66 70 74 66 80 62 Z' }),
      svgEl('path', { cls: 'bow', d: 'M80 62 C98 40 114 52 100 66 C94 70 86 66 80 62 Z' }),
      svgEl('path', { cls: 'bow', d: 'M80 62 L70 86 M80 62 L90 86' }),
      svgEl('circle', { cls: 'knot', cx: 80, cy: 62, r: 3.2 })
    ]);
    return el('div', { cls: 'art-snow', role: 'img', 'aria-label': caption || 'Ett förseglat brev med rosett i snöfall' }, [
      el('div', { cls: 'flakes', 'aria-hidden': 'true' }, flakes),
      el('div', { cls: 'art-center' }, [
        letter,
        el('span', { cls: 'art-word', text: 'Snart.' })
      ]),
      caption ? el('span', { cls: 'art-cap mono', text: caption }) : null
    ]);
  }

  function letterVisual(lt) {
    if (lt.art === 'snö') return snowArt(lt.imageCaption);
    return photoImg(lt.imageSrc, lt.imageCaption || lt.title);
  }

  function readMin(lt) {
    if (lt.readMin) return lt.readMin;
    var words = (lt.paragraphs || []).concat(lt.poem || []).join(' ').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  /* ================= formatering på rikssvenska ================= */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var WD = ['sön', 'mån', 'tis', 'ons', 'tor', 'fre', 'lör'];
  var MO_SHORT = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var MO_FULL = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
  var TODAY = new Date();
  function capFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function fd(d) {
    if (typeof d === 'string') {
      var p = d.split('-');
      if (p.length === 3) d = new Date(+p[0], +p[1] - 1, +p[2]);
      else d = new Date(d);
    }
    if (isNaN(d.getTime())) return '';
    return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO_SHORT[d.getMonth()] + ' ' + d.getFullYear();
  }
  function shortDate(ts) {
    var d = new Date(ts);
    return d.getDate() + ' ' + MO_SHORT[d.getMonth()];
  }
  function formatPrice(val, currency) {
    if (val == null || isNaN(val)) return '—';
    return val.toFixed(2).replace('.', ',') + ' ' + (currency || 'SEK');
  }
  function formatPct(pct) {
    if (pct == null || isNaN(pct)) return '—';
    var arrow = pct >= 0 ? '▲ +' : '▼ ';
    return arrow + pct.toFixed(2).replace('.', ',') + ' %';
  }
  function rangeLabel(r) {
    return { '1mo': '1 mån', '3mo': '3 mån', '6mo': '6 mån', '1y': '1 år' }[r] || r;
  }

  /* ================= lokalt tillstånd ================= */
  /* Breven kommer alltid från brev.js; bara vald tidsperiod för graferna sparas lokalt. */
  var KEY = 'nyhetsbrev.ui.v1';
  var S = { letters: D.LETTERS || [], ui: { stockRange: '3mo' } };
  try {
    var savedUi = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (savedUi && /^(1mo|3mo|6mo|1y)$/.test(savedUi.stockRange)) S.ui.stockRange = savedUi.stockRange;
  } catch (e) { /* ingen lagring */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S.ui)); } catch (e) { /* kvot */ } }

  function mailtoHref() {
    return 'mailto:' + D.SUBSCRIBE_EMAIL + '?subject=' + encodeURIComponent('Prenumerera på månadsbrevet');
  }

  /* ================= kurser (statisk JSON, byggs vid publicering) ================= */
  var MARKET = {
    loading: false,
    error: null,
    range: S.ui.stockRange || '3mo',
    fetchedAt: null,
    byId: {}
  };

  function fetchMarketQuotes(range, forceRefresh) {
    var r = range || MARKET.range || '3mo';
    MARKET.range = r;
    MARKET.loading = true;
    MARKET.error = null;
    updateMarketUI();

    var url = D.QUOTES_DIR + encodeURIComponent(r) + '.json' + (forceRefresh ? '?t=' + Date.now() : '');
    fetch(url, forceRefresh ? { cache: 'no-store' } : undefined)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        MARKET.loading = false;
        MARKET.fetchedAt = data.fetchedAt || new Date().toISOString();
        MARKET.byId = {};
        (data.holdings || []).forEach(function (h) {
          MARKET.byId[h.id] = h;
        });
        updateMarketUI();
      })
      .catch(function () {
        MARKET.loading = false;
        MARKET.error = 'Kunde inte hämta aktuella kurser just nu.';
        updateMarketUI();
      });
  }

  function updatedLabel() {
    var d = new Date(MARKET.fetchedAt);
    if (isNaN(d.getTime())) return '';
    return 'Kurser uppdaterade ' + d.getDate() + ' ' + MO_SHORT[d.getMonth()] + ' kl. ' +
      d.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
  }

  function updateMarketUI() {
    var base = parseRoute().base;
    if (base === '/') {
      setNodes('home-holdings-list', homeHoldingsListNodes());
    } else if (base === '/stocks') {
      setNodes('stocks-grid', stocksGridNodes());
      var stEl = document.getElementById('stocks-status');
      if (stEl) {
        if (MARKET.loading) stEl.textContent = 'Hämtar aktuella kurser...';
        else if (MARKET.error) stEl.textContent = MARKET.error;
        else if (MARKET.fetchedAt) stEl.textContent = updatedLabel();
      }
    }
  }

  /* ================= avslöjanden ================= */
  var booted = false;
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); reveal(en.target); } });
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0 }) : null;
  function settle(node) { node.classList.remove('rv', 'in'); node.classList.add('rvd'); node.style.removeProperty('--i'); }
  function reveal(node) {
    if (!node.classList.contains('rv')) return;
    node.classList.add('in');
    var i = parseFloat(node.style.getPropertyValue('--i')) || 0;
    setTimeout(function () { settle(node); }, 820 + i * 70 + 120);
  }
  function arm(scope) {
    var els = $$('.rv', scope);
    if (RM.matches || !io) { els.forEach(settle); return; }
    els.forEach(function (node) { io.observe(node); });
  }
  function sweepHidden() {
    var vh = window.innerHeight;
    $$('.rv:not(.in)').forEach(function (node) {
      if (node.getBoundingClientRect().top < vh) reveal(node);
    });
  }
  window.addEventListener('scroll', function () {
    document.body.classList.toggle('scrolled', window.scrollY > 8);
    clearTimeout(sweepHidden.t);
    sweepHidden.t = setTimeout(sweepHidden, 160);
  }, { passive: true });

  function setNodes(target, nodes) {
    var node = typeof target === 'string' ? document.getElementById(target) : target;
    if (!node) return;
    clear(node);
    append(node, nodes);
  }

  /* ================= meddelande ================= */
  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 3200);
  }

  /* ================= rullgardinsmeny ================= */
  function selNode(name, opts, val, cls, extraAttrs) {
    var lab = '';
    var lis = opts.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o;
      var l = Array.isArray(o) ? o[1] : o;
      var on = String(v) === String(val);
      if (on) lab = l;
      return el('li', { 'data-v': v, cls: on ? 'on' : '', role: 'option', text: l });
    });
    var right = /\br\b/.test(cls || '');
    var attrs = { cls: ('sel ' + (cls || '').replace(/\br\b/, '')).trim(), 'data-menu': name, 'data-val': val };
    if (extraAttrs) Object.keys(extraAttrs).forEach(function (k) { attrs[k] = extraAttrs[k]; });
    return el('div', attrs, [
      el('button', { type: 'button', cls: 'chip sel-t', 'aria-haspopup': 'listbox' }, [
        el('span', { cls: 'sl', text: lab || val }), ' ', el('span', { cls: 'car' })
      ]),
      el('ul', { cls: 'menu' + (right ? ' r' : ''), role: 'listbox' }, lis)
    ]);
  }
  function closeMenus() { $$('.sel.open').forEach(function (s) { s.classList.remove('open'); }); }

  /* ================= SVG-grafer (minigraf + interaktiv kursgraf) ================= */
  function sparklineSvg(points) {
    if (!points || points.length < 2) {
      return svgEl('svg', { cls: 'spark', viewBox: '0 0 84 26', 'aria-hidden': 'true' }, [
        svgEl('line', { x1: 2, y1: 13, x2: 82, y2: 13, 'stroke-dasharray': '3 3', opacity: '0.4' })
      ]);
    }
    var min = points[0].c, max = points[0].c;
    points.forEach(function (p) { if (p.c < min) min = p.c; if (p.c > max) max = p.c; });
    var span = max - min || 1;
    var w = 84, h = 26, padY = 3;
    var d = points.map(function (p, i) {
      var x = (i / (points.length - 1)) * w;
      var y = padY + (1 - (p.c - min) / span) * (h - padY * 2);
      return (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
    }).join(' ');
    return svgEl('svg', { cls: 'spark', viewBox: '0 0 84 26', 'aria-hidden': 'true' }, [
      svgEl('path', { d: d })
    ]);
  }

  function interactiveChartNode(holding, quote, isWide) {
    if (MARKET.loading && (!quote || !quote.points || !quote.points.length)) {
      return el('div', { cls: 'chart-empty', text: 'Hämtar kurshistorik...' });
    }
    if (!quote || !quote.available || !quote.points || quote.points.length < 2) {
      return el('div', { cls: 'chart-empty', text: 'Aktuell kursdata saknas tillfälligt för ' + holding.name + '.' });
    }

    var pts = quote.points;
    var min = pts[0].c, max = pts[0].c;
    pts.forEach(function (p) { if (p.c < min) min = p.c; if (p.c > max) max = p.c; });
    var span = max - min || (max * 0.01) || 1;

    var W = isWide ? 920 : 460, H = 170, padL = 6, padR = 6, padT = 14, padB = 14;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;

    var coords = pts.map(function (p, i) {
      var x = padL + (i / (pts.length - 1)) * innerW;
      var y = padT + (1 - (p.c - min) / span) * innerH;
      return { x: x, y: y, t: p.t, c: p.c };
    });

    var lineD = coords.map(function (pt, i) {
      return (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1);
    }).join(' ');

    var areaD = lineD + ' L ' + coords[coords.length - 1].x.toFixed(1) + ' ' + (H - padB) + ' L ' + coords[0].x.toFixed(1) + ' ' + (H - padB) + ' Z';
    var openY = coords[0].y.toFixed(1);

    var crosshair = svgEl('line', { cls: 'ch-line', x1: 0, y1: padT, x2: 0, y2: H - padB, style: 'opacity:0' });
    var dot = svgEl('circle', { cls: 'ch-dot', cx: 0, cy: 0, r: 4, style: 'opacity:0' });
    var lastPt = coords[coords.length - 1];
    var endDot = svgEl('circle', { cls: 'ch-end', cx: lastPt.x.toFixed(1), cy: lastPt.y.toFixed(1), r: 3.5 });

    var svg = svgEl('svg', {
      cls: 'price-svg',
      viewBox: '0 0 ' + W + ' ' + H,
      role: 'img',
      'aria-label': 'Kursgraf för ' + holding.name
    }, [
      svgEl('line', { cls: 'ch-base', x1: padL, y1: openY, x2: W - padR, y2: openY }),
      svgEl('path', { cls: 'ch-area', d: areaD }),
      svgEl('path', { cls: 'ch-path', d: lineD }),
      crosshair,
      dot,
      endDot
    ]);

    var readout = el('div', { cls: 'chart-readout mono' }, [
      el('span', { text: shortDate(pts[0].t) + ' – ' + shortDate(pts[pts.length - 1].t) }),
      el('span', { text: 'Lägst ' + formatPrice(quote.low, quote.currency) + ' · Högst ' + formatPrice(quote.high, quote.currency) })
    ]);

    function handleMove(clientX) {
      var rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      var ratio = clamp((clientX - rect.left - (padL / W) * rect.width) / ((innerW / W) * rect.width), 0, 1);
      var idx = Math.round(ratio * (coords.length - 1));
      var pt = coords[idx];
      if (!pt) return;
      crosshair.setAttribute('x1', pt.x.toFixed(1));
      crosshair.setAttribute('x2', pt.x.toFixed(1));
      crosshair.style.opacity = '1';
      dot.setAttribute('cx', pt.x.toFixed(1));
      dot.setAttribute('cy', pt.y.toFixed(1));
      dot.style.opacity = '1';
      clear(readout);
      append(readout, [
        el('span', { text: fd(new Date(pt.t)) }),
        el('span', { style: { fontWeight: '500' }, text: formatPrice(pt.c, quote.currency) })
      ]);
    }

    function resetMove() {
      crosshair.style.opacity = '0';
      dot.style.opacity = '0';
      clear(readout);
      append(readout, [
        el('span', { text: shortDate(pts[0].t) + ' – ' + shortDate(pts[pts.length - 1].t) }),
        el('span', { text: 'Lägst ' + formatPrice(quote.low, quote.currency) + ' · Högst ' + formatPrice(quote.high, quote.currency) })
      ]);
    }

    svg.addEventListener('mousemove', function (e) { handleMove(e.clientX); });
    svg.addEventListener('mouseleave', resetMove);
    svg.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) handleMove(e.touches[0].clientX);
    }, { passive: true });
    svg.addEventListener('touchend', resetMove);

    return el('div', { cls: 'chart-wrap' }, [svg, readout]);
  }

  /* ================= sökning & navigering ================= */
  function letterById(id) {
    for (var i = 0; i < S.letters.length; i++) if (String(S.letters[i].id) === String(id)) return S.letters[i];
    return null;
  }

  var lastNonLetter = '#/';
  function parseRoute() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/');
    var seg = parts[0] || '';
    if ((seg === 'brev' || seg === 'letter' || seg === 'article') && parts[1]) {
      var p;
      try { p = decodeURIComponent(parts[1]); } catch (e) { p = parts[1]; }
      return { base: '/letter', param: p };
    }
    if (seg === 'letters') return { base: '/letters', param: null };
    if (seg === 'stocks' || seg === 'holdings') return { base: '/stocks', param: null };
    return { base: '/', param: null };
  }

  var TITLES = { '/': 'Hem', '/letters': 'Månadsbrev', '/stocks': 'Mina aktier', '/letter': 'Månadsbrev' };
  var SHORT = { '/': 'Hem', '/letters': 'Månadsbrev', '/stocks': 'Mina aktier', '/letter': 'Månadsbrev' };
  var VIEWS = {};

  function render(keepScroll) {
    var r = parseRoute();
    if (r.base !== '/letter') lastNonLetter = '#' + r.base;
    closeAll(true);
    setNodes(main, VIEWS[r.base](r.param));
    $$('.nav .chip').forEach(function (a) {
      var on = a.getAttribute('data-r') === r.base;
      a.classList.toggle('on', on);
      a.setAttribute('aria-current', on ? 'page' : 'false');
    });
    $('#mnav-label').textContent = SHORT[r.base];
    $$('.sel[data-menu="nav"] li').forEach(function (li) { li.classList.toggle('on', li.getAttribute('data-v') === r.base); });
    var lt = r.base === '/letter' ? letterById(r.param) : null;
    document.title = (lt ? (lt.pageTitle || lt.title) : TITLES[r.base]) + ' — Innehav & Anteckningar';
    if (!keepScroll) window.scrollTo(0, 0);
    if (booted) setTimeout(function () { arm(main); }, RM.matches ? 0 : 100);
    if ((r.base === '/' || r.base === '/stocks') && !Object.keys(MARKET.byId).length && !MARKET.loading) {
      fetchMarketQuotes(MARKET.range, false);
    }
  }
  window.addEventListener('hashchange', function () { render(false); });

  /* ================= SIDA 1: Hem (#/) ================= */
  function homeHoldingsListNodes() {
    return D.LOCKED_HOLDINGS.map(function (h) {
      var q = MARKET.byId[h.id];
      var priceTxt = q && q.available ? formatPrice(q.price, q.currency) : (MARKET.loading ? '...' : '—');
      var pctTxt = q && q.available ? formatPct(q.periodChangePct) : '';
      return el('li', { cls: 'holding-mini', 'data-act': 'gostocks', tabindex: '0' }, [
        el('div', { cls: 'hm-left' }, [
          el('span', { cls: 'hm-name', text: h.name }),
          el('span', { cls: 'mono muted', text: h.ticker })
        ]),
        el('div', { cls: 'hm-mid' }, [
          sparklineSvg(q && q.points ? q.points : null)
        ]),
        el('div', { cls: 'hm-right num' }, [
          el('span', { cls: 'hm-price', text: priceTxt }),
          pctTxt ? el('span', { cls: 'mono', text: pctTxt }) : null
        ])
      ]);
    });
  }

  function newsletterCardNodes() {
    return [
      el('span', { cls: 'lbl', text: 'Månadsbrev' }),
      el('h2', { cls: 'h3', text: 'Ett brev i månaden.' }),
      el('p', { cls: 'muted', style: { marginTop: '16px', maxWidth: '30em' }, text: 'Skicka ett mejl, så får du nästa brev direkt i inkorgen.' }),
      el('div', { style: { marginTop: '22px' } }, [
        el('a', { cls: 'go', href: mailtoHref() }, [
          el('span', { text: 'Prenumerera via mejl' }),
          el('span', { cls: 'arr' }, [arrowSvg()])
        ])
      ])
    ];
  }

  function withStop(title) {
    return /[.!?…]$/.test(title) ? title : title + '.';
  }

  VIEWS['/'] = function () {
    var latest = S.letters[0];
    var recent = S.letters.slice(1, 4);

    var leadCell = !latest ? el('div', { cls: 'c s5 tight' }, [
      el('h1', { cls: 'lead', text: 'Det första brevet är på väg.' })
    ]) : el('div', { cls: 'c s5 tight' }, [
      el('div', { cls: 'lead-photo', style: { cursor: 'pointer' }, 'data-act': 'openletter', 'data-id': latest.id }, [
        letterVisual(latest)
      ]),
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' } }, [
        el('span', { cls: 'crit', text: latest.monthLabel }),
        el('span', { cls: 'mono', text: readMin(latest) + ' min läsning' })
      ]),
      el('h1', { cls: 'lead', style: { cursor: 'pointer', maxWidth: '18em' }, 'data-act': 'openletter', 'data-id': latest.id, text: withStop(latest.title) }),
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '18px', marginTop: '28px', flexWrap: 'wrap' } }, [
        el('button', { cls: 'go', type: 'button', 'data-act': 'openletter', 'data-id': latest.id }, [
          el('span', { text: latest.art === 'snö' ? 'Öppna' : 'Läs månadsbrevet' }),
          el('span', { cls: 'arr' }, [arrowSvg()])
        ]),
        S.letters.length > 1 ? el('a', { cls: 'btn', href: '#/letters', text: 'Alla brev' }) : null
      ])
    ]);

    var stocksSide = el('div', { cls: 'c s3 tight brk-col' }, [
      el('div', null, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' } }, [
          el('span', { cls: 'crit', text: 'Låsta innehav' }),
          el('span', { cls: 'mono', text: D.LOCKED_HOLDINGS.length + ' stycken · ' + rangeLabel(MARKET.range) })
        ]),
        el('ul', { cls: 'brk-list', id: 'home-holdings-list' }, homeHoldingsListNodes())
      ]),
      el('div', { style: { marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(28, 27, 24, .22)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } }, [
        el('a', { href: '#/stocks', cls: 'mono', text: 'Öppna kursgrafer →' })
      ])
    ]);

    return [
      el('section', { cls: 'row' }, [leadCell, stocksSide]),
      recent.length ? el('section', { cls: 'row recent-3' }, recent.map(function (lt) {
        return el('article', { cls: 'c card-cell', 'data-act': 'openletter', 'data-id': lt.id, tabindex: '0' }, [
          el('div', null, [
            el('div', { cls: 'card-img' }, [letterVisual(lt)]),
            el('span', { cls: 'lbl', text: lt.monthLabel }),
            el('h2', { cls: 'card-h', text: lt.title })
          ]),
          el('div', { cls: 'card-foot' }, [
            el('span', { cls: 'mono', text: readMin(lt) + ' min läsning' }),
            el('span', { cls: 'mono', text: 'Läs →' })
          ])
        ]);
      })) : null,
      el('section', { cls: 'row' }, [
        el('div', { cls: 'c s4' }, [
          el('span', { cls: 'lbl', text: 'Tanke' }),
          el('h2', { cls: 'h3', text: 'Sju långsiktiga innehav och ett brev i månaden.' }),
          el('div', { style: { marginTop: '24px' } }, [
            el('a', { href: '#/stocks', cls: 'btn', text: 'Se aktuella grafer' })
          ])
        ]),
        el('div', { cls: 'c s4', id: 'front-nl' }, newsletterCardNodes())
      ])
    ];
  };

  /* ================= SIDA 2: Månadsbrev (#/letters) ================= */
  VIEWS['/letters'] = function () {
    var rows = S.letters.map(function (lt, idx) {
      return el('article', { cls: 'row letter-row rv', style: { '--i': String(Math.min(idx, 5)) }, 'data-act': 'openletter', 'data-id': lt.id, tabindex: '0' }, [
        el('div', { cls: 'c s3 media letter-media' }, [
          letterVisual(lt)
        ]),
        el('div', { cls: 'c s5 letter-body' }, [
          el('div', { cls: 'letter-meta' }, [
            el('span', { cls: 'mono', text: lt.monthLabel + ' · ' + readMin(lt) + ' min läsning' }),
            el('span', { cls: 'mono muted', text: fd(lt.publishedAt) })
          ]),
          el('h2', { cls: 'h3 letter-title', text: lt.title }),
          el('div', { style: { marginTop: '26px' } }, [
            el('button', { cls: 'go', type: 'button', 'data-act': 'openletter', 'data-id': lt.id }, [
              el('span', { text: lt.art === 'snö' ? 'Öppna' : 'Läs brevet' }),
              el('span', { cls: 'arr' }, [arrowSvg()])
            ])
          ])
        ])
      ]);
    });

    return [
      el('section', { cls: 'row' }, [
        el('div', { cls: 'c s5' }, [
          el('span', { cls: 'lbl', text: 'Arkiv' }),
          el('h1', { cls: 'lead rv', text: 'Månadsbrev.' }),
          el('div', { style: { marginTop: '28px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' } }, [
            el('a', { cls: 'go', href: mailtoHref() }, [
              el('span', { text: 'Prenumerera via mejl' }),
              el('span', { cls: 'arr' }, [arrowSvg()])
            ])
          ])
        ]),
        el('div', { cls: 'c s3 media', style: { minHeight: '280px' } }, [
          photoImg(D.VISUAL_PRESETS[0].src, D.VISUAL_PRESETS[0].alt)
        ])
      ])
    ].concat(rows);
  };

  /* ================= SIDA 2B: Läs månadsbrev (#/letter/<id>) ================= */
  VIEWS['/letter'] = function (id) {
    var lt = letterById(id) || S.letters[0];
    if (!lt) return [el('section', { cls: 'row' }, [el('div', { cls: 'c s8' }, [el('h1', { cls: 'lead', text: 'Det första brevet är på väg.' })])])];
    var related = S.letters.filter(function (x) { return x.id !== lt.id; }).slice(0, 3);
    var poem = lt.poem && lt.poem.length ? el('div', { cls: 'poem' }, [
      el('span', { cls: 'lbl', text: 'En dikt i väntan' }),
      el('div', { cls: 'poem-lines' }, lt.poem.join('\n').split(/\n\s*\n/).map(function (stanza) {
        return el('p', null, stanza.split('\n').reduce(function (acc, line, i) {
          if (i) acc.push(el('br'));
          acc.push(line);
          return acc;
        }, []));
      }))
    ]) : null;
    var quote = lt.quote && lt.quote.lines && lt.quote.lines.length ? el('figure', { cls: 'poem quote' }, [
      el('span', { cls: 'lbl', text: 'Att vänta med' }),
      el('blockquote', { cls: 'poem-lines', lang: lt.quote.lang || null }, [
        el('p', null, lt.quote.lines.reduce(function (acc, line, i) {
          if (i) acc.push(el('br'));
          acc.push(line);
          return acc;
        }, []))
      ]),
      lt.quote.by ? el('figcaption', { cls: 'quote-by mono' }, [
        '— ' + lt.quote.by,
        lt.quote.source ? el('span', { cls: 'muted', text: ' · ' + lt.quote.source }) : null
      ]) : null
    ]) : null;

    return [
      el('section', { cls: 'row rails' }, [
        el('div', { cls: 'c rail rail-e' }),
        el('article', { cls: 'c print-log' }, [
          el('div', { cls: 'art-wrap' }, [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' } }, [
              el('a', { href: lastNonLetter || '#/letters', cls: 'mono', text: '← Tillbaka till ' + (lastNonLetter === '#/' ? 'Hem' : 'Månadsbrev') }),
              el('span', { cls: 'mono', text: lt.monthLabel + ' · ' + readMin(lt) + ' min läsning' })
            ]),
            el('h1', { cls: 'lead', style: { maxWidth: 'none' }, text: lt.pageTitle || lt.title }),
            el('div', { cls: 'art-bar' }, [
              el('div', null, [
                el('div', { cls: 'mono', text: 'Publicerad ' + fd(lt.publishedAt) })
              ]),
              el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
                el('button', { cls: 'btn', type: 'button', 'data-act': 'copyshare', text: 'Kopiera länk' }),
                el('button', { cls: 'btn', type: 'button', 'data-act': 'print', text: 'Skriv ut' })
              ])
            ]),
            el('div', { cls: 'lead-photo' }, [letterVisual(lt)]),
            lt.imageCaption && !lt.art ? el('p', { cls: 'art-cap', text: lt.imageCaption }) : null
          ])
        ]),
        el('div', { cls: 'c rail rail-e' })
      ]),

      el('section', { cls: 'row' }, [
        el('div', { cls: 'c s5' }, [
          el('div', { cls: 'art-prose' }, (lt.paragraphs || []).map(function (p) { return el('p', { text: p }); })),
          poem,
          quote
        ]),
        el('aside', { cls: 'c s3' }, [
          lt.pullQuote ? el('div', null, [
            el('span', { cls: 'lbl', text: 'Ur texten' }),
            el('blockquote', { cls: 'art-quote' }, [
              el('span', { text: '”' + lt.pullQuote + '”' })
            ])
          ]) : null
        ])
      ]),

      related.length ? el('section', { cls: 'row recent-3' }, related.map(function (rl) {
        return el('article', { cls: 'c card-cell', 'data-act': 'openletter', 'data-id': rl.id, tabindex: '0' }, [
          el('div', null, [
            el('span', { cls: 'lbl', text: rl.monthLabel }),
            el('h3', { cls: 'card-h', text: rl.title })
          ]),
          el('div', { cls: 'card-foot' }, [
            el('span', { cls: 'mono', text: readMin(rl) + ' min läsning' }),
            el('span', { cls: 'mono', text: 'Läs →' })
          ])
        ]);
      })) : null
    ];
  };

  /* ================= SIDA 3: Mina aktier (#/stocks) ================= */
  function stocksGridNodes() {
    var total = D.LOCKED_HOLDINGS.length;
    return D.LOCKED_HOLDINGS.map(function (h, idx) {
      var q = MARKET.byId[h.id];
      var priceStr = q && q.available ? formatPrice(q.price, q.currency) : (MARKET.loading ? 'Hämtar...' : '—');
      var periodStr = q && q.available ? formatPct(q.periodChangePct) : '';
      var dayStr = q && q.available && q.dayChangePct != null ? ('1 dag: ' + formatPct(q.dayChangePct)) : '';
      var isLastOdd = (idx === total - 1) && (total % 2 === 1);

      return el('article', { cls: 'c ' + (isLastOdd ? 's8' : 's4') + ' stock-card' }, [
        el('div', { cls: 'sc-top' }, [
          el('div', null, [
            el('span', { cls: 'mono muted', text: h.ticker + ' · ' + h.market }),
            el('h2', { cls: 'h3', style: { marginTop: '4px' }, text: h.name })
          ]),
          el('div', { cls: 'sc-price num' }, [
            el('span', { cls: 'sc-fig', text: priceStr }),
            periodStr ? el('div', { cls: 'mono sc-chg', text: periodStr + ' (' + rangeLabel(MARKET.range) + ')' }) : null,
            dayStr ? el('div', { cls: 'mono muted', style: { fontSize: '11px', marginTop: '2px' }, text: dayStr }) : null
          ])
        ]),
        interactiveChartNode(h, q, isLastOdd)
      ]);
    });
  }

  VIEWS['/stocks'] = function () {
    var ranges = [['1mo', '1 mån'], ['3mo', '3 mån'], ['6mo', '6 mån'], ['1y', '1 år']];
    var statusTxt = MARKET.loading
      ? 'Hämtar aktuella kurser...'
      : (MARKET.error ? MARKET.error : (MARKET.fetchedAt ? 'Kurser uppdaterade ' + new Date(MARKET.fetchedAt).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' }) : 'Hämtar aktuella kurser...'));

    return [
      el('section', { cls: 'row' }, [
        el('div', { cls: 'c s5' }, [
          el('span', { cls: 'lbl', text: 'Låsta innehav' }),
          el('h1', { cls: 'lead rv', text: 'Mina aktier.' }),
          el('div', { cls: 'toolbar rv', style: { '--i': '1' } }, [
            el('div', { cls: 'seg', role: 'group', 'aria-label': 'Tidsperiod för graf' }, ranges.map(function (rg) {
              return el('button', {
                type: 'button',
                cls: 'btn' + (MARKET.range === rg[0] ? ' on' : ''),
                'data-act': 'stockrange',
                'data-r': rg[0],
                text: rg[1]
              });
            })),
            el('button', { cls: 'btn', type: 'button', 'data-act': 'refreshstocks', text: 'Uppdatera' })
          ]),
          el('p', { cls: 'mono muted', id: 'stocks-status', style: { marginTop: '14px' }, text: statusTxt })
        ]),
        el('div', { cls: 'c s3 media', style: { minHeight: '280px' } }, [
          photoImg(D.VISUAL_PRESETS[1].src, D.VISUAL_PRESETS[1].alt)
        ])
      ]),
      el('section', { cls: 'row', id: 'stocks-grid' }, stocksGridNodes())
    ];
  };

  /* ================= dialoger ================= */
  var modal = document.getElementById('modal');
  var lastFocus = null;

  function openModal(nodes) {
    lastFocus = document.activeElement;
    setNodes(modal, [
      el('div', { cls: 'modal-frame' }, [
        el('div', { cls: 'ml' }),
        el('div', { cls: 'modal-body' }, [el('div', { cls: 'wip' }, nodes)]),
        el('div', { cls: 'mr' })
      ])
    ]);
    modal.scrollTop = 0;
    void modal.offsetWidth;
    modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { var f = modal.querySelector('input, textarea'); if (f) f.focus({ preventScroll: true }); }, 120);
  }

  function closeAll(silent) {
    closeMenus();
    var had = modal.classList.contains('on');
    modal.classList.remove('on'); modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (had && !silent && lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ingen */ } }
  }

  /* ================= händelser ================= */
  var ACT = {
    close: function () { closeAll(); },
    print: function () { window.print(); },
    openletter: function (node) { location.hash = '#/brev/' + encodeURIComponent(node.getAttribute('data-id')); },
    gostocks: function () { location.hash = '#/stocks'; },
    stockrange: function (node) {
      var r = node.getAttribute('data-r');
      S.ui.stockRange = r;
      save();
      $$('[data-act="stockrange"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-r') === r); });
      fetchMarketQuotes(r, false);
    },
    refreshstocks: function () {
      fetchMarketQuotes(MARKET.range, true);
      toast('Uppdaterar aktuella kurser...');
    },
    copyshare: function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).catch(function () {});
      toast('Länk kopierad.');
    },
  };

  var MENU = {
    nav: function (v) { if (v === 'sub') location.href = mailtoHref(); else if (v === 'site') location.href = './'; else location.hash = '#' + v; }
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    var trig = t.closest('.sel-t');
    if (trig) {
      var s = trig.parentNode, was = s.classList.contains('open');
      closeMenus(); if (!was) s.classList.add('open');
      e.stopPropagation(); return;
    }
    var li = t.closest('.sel .menu li');
    if (li) {
      var sel = li.closest('.sel'), v = li.getAttribute('data-v');
      sel.setAttribute('data-val', v);
      $$('li', sel).forEach(function (x) { x.classList.toggle('on', x === li); });
      var sl = sel.querySelector('.sl'); if (sl) sl.textContent = li.textContent;
      closeMenus();
      var fn = MENU[sel.getAttribute('data-menu')]; if (fn) fn(v, sel);
      e.stopPropagation(); return;
    }
    if (!t.closest('.sel')) closeMenus();

    var a = t.closest('[data-act]');
    if (a && !a.disabled) { var f = ACT[a.getAttribute('data-act')]; if (f) f(a, e); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAll(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-act][tabindex]')) {
      e.preventDefault();
      var f = ACT[e.target.getAttribute('data-act')]; if (f) f(e.target, e);
    }
  });

  /* ================= start ================= */
  var fdEl = document.getElementById('f-date');
  if (fdEl) fdEl.textContent = fd(TODAY);
  render(false);

  var curtain = document.getElementById('curtain'), t0 = Date.now();
  function drop() {
    if (booted) return;
    booted = true;
    curtain.classList.add('gone');
    arm(main);
    setTimeout(sweepHidden, 2200);
  }
  if (RM.matches) { drop(); }
  else {
    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : null;
    var go = function () { setTimeout(drop, Math.max(0, 180 - (Date.now() - t0))); };
    if (fontsReady) fontsReady.then(go, go); else go();
    setTimeout(drop, 2600);
  }
})();
