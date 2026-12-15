/* ===========================================================================
 * Skyfolder 광고 (Google AdSense)
 * ---------------------------------------------------------------------------
 * 1) AdSense 승인 후 아래 두 값을 채우면 사이트 전체에 광고가 켜집니다.
 *      ADSENSE_CLIENT : 게시자 ID (예: 'ca-pub-1234567890123456')
 *      ADSENSE_SLOT   : 디스플레이 광고 단위의 슬롯 ID (예: '1234567890')
 *    값이 비어 있으면 광고 자리는 화면에 나타나지 않습니다.
 * 2) 페이지에서 광고 자리 표시 방법
 *      <div class="sf-ad" data-ad-variant="banner"></div>  가로 배너 (섹션 사이)
 *      <div class="sf-ad" data-ad-variant="card"></div>    카드 격자 안의 카드 한 칸
 *      <main ... data-ad-cards="2">                         카드 격자 목록: 4번째·11번째 카드 뒤에 광고 카드를 끼움
 *      <main ... data-ad-between="2">                       연도별 목록: 2번째·6번째 묶음 뒤에 가로 배너를 끼움
 * 3) 미리보기: 주소 끝에 ?adpreview 를 붙이면 광고 자리가 점선 상자로 보입니다.
 * 한 페이지 광고는 최대 3개로 제한합니다.
 * ========================================================================= */
(function () {
  var ADSENSE_CLIENT = 'ca-pub-3572177244610952';
  var ADSENSE_SLOT = '1835023282';
  var MAX_ADS = 3;
  var CARD_POSITIONS = [4, 11];
  var BETWEEN_POSITIONS = [2, 6];

  var clientOk = /^ca-pub-\d{16}$/.test(ADSENSE_CLIENT);
  var live = clientOk && /^\d{6,}$/.test(ADSENSE_SLOT);
  var preview = /[?&]adpreview\b/.test(location.search);

  // 자동 광고: 게시자 ID만 있으면 모든 페이지에 애드센스 스크립트를 넣는다 (슬롯 ID 불필요)
  if (clientOk && !document.querySelector('script[src*="adsbygoogle.js"]')) {
    var s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_CLIENT;
    document.head.appendChild(s);
  }

  // 카드/배너 광고 자리: 디스플레이 광고 단위 슬롯 ID가 있어야 표시
  if (!live && !preview) return;

  var css = [
    '.sf-ad{display:block;position:relative;box-sizing:border-box;background:rgba(255,255,255,.92);border:1px solid #e0f2fe;border-radius:1rem;box-shadow:0 8px 24px rgba(14,116,144,.06);overflow:hidden;font-family:inherit}',
    '.sf-ad::before{content:"";display:block;height:6px;background:linear-gradient(90deg,#38bdf8,#7dd3fc,#a3e635);opacity:.55}',
    '.sf-ad-label{position:absolute;top:10px;right:12px;z-index:2;font-size:10px;font-weight:700;letter-spacing:.06em;color:#94a3b8;background:rgba(255,255,255,.85);padding:1px 6px;border-radius:6px}',
    '.sf-ad-inner{padding:14px 14px 12px}',
    '.sf-ad[data-ad-variant="banner"]{margin:0 0 2rem}',
    '.sf-ad[data-ad-variant="banner"] .sf-ad-inner{min-height:100px}',
    '.sf-ad[data-ad-variant="card"]{height:100%}',
    '.sf-ad[data-ad-variant="card"] .sf-ad-inner{min-height:9.5rem}',
    '.sf-ad[data-ad-variant="banner"].sf-ad-between{margin:0}',
    '.sf-ad-preview{display:flex;align-items:center;justify-content:center;height:100%;min-height:inherit;border:2px dashed #bae6fd;border-radius:.75rem;color:#7dd3fc;font-size:13px;font-weight:700}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);


  function count() { return document.querySelectorAll('.sf-ad.sf-ad-on').length; }

  function fill(el) {
    if (el.classList.contains('sf-ad-on')) return;
    if (count() >= MAX_ADS) { el.style.display = 'none'; return; }
    el.classList.add('sf-ad-on');
    el.setAttribute('aria-label', '광고');
    var body = live
      ? '<ins class="adsbygoogle" style="display:block" data-ad-client="' + ADSENSE_CLIENT + '" data-ad-slot="' + ADSENSE_SLOT + '" data-ad-format="auto" data-full-width-responsive="true"></ins>'
      : '<div class="sf-ad-preview">광고 자리</div>';
    el.innerHTML = '<span class="sf-ad-label">광고</span><div class="sf-ad-inner">' + body + '</div>';
    if (live) { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {} }
  }

  function gridItems(box) {
    var grids = box.classList.contains('grid') || /chapter-grid/.test(box.className) ? [box] : box.querySelectorAll('.grid, .chapter-grid');
    var items = [];
    Array.prototype.forEach.call(grids, function (g) {
      Array.prototype.forEach.call(g.children, function (c) { if (!c.classList.contains('sf-ad')) items.push(c); });
    });
    return items;
  }

  function placeCards(box) {
    var want = parseInt(box.getAttribute('data-ad-cards'), 10) || 0;
    if (box.querySelector('.sf-ad')) return;
    var items = gridItems(box);
    CARD_POSITIONS.slice(0, want).forEach(function (pos) {
      var after = items[pos - 1];
      if (!after || !items[pos]) return;
      var ad = document.createElement('div');
      ad.className = 'sf-ad'; ad.setAttribute('data-ad-variant', 'card');
      after.parentNode.insertBefore(ad, after.nextSibling);
      fill(ad);
    });
  }

  function placeBetween(box) {
    var want = parseInt(box.getAttribute('data-ad-between'), 10) || 0;
    if (box.querySelector('.sf-ad')) return;
    var list = box;
    while (list.children.length === 1) list = list.firstElementChild;
    var items = Array.prototype.slice.call(list.children);
    BETWEEN_POSITIONS.slice(0, want).forEach(function (pos) {
      var after = items[pos - 1];
      if (!after || !items[pos]) return;
      var ad = document.createElement('div');
      ad.className = 'sf-ad sf-ad-between'; ad.setAttribute('data-ad-variant', 'banner');
      list.insertBefore(ad, after.nextSibling);
      fill(ad);
    });
  }

  function run() {
    Array.prototype.forEach.call(document.querySelectorAll('.sf-ad[data-ad-variant]'), fill);
    Array.prototype.forEach.call(document.querySelectorAll('[data-ad-cards]'), function (box) {
      placeCards(box);
      new MutationObserver(function () {
        if (!box.querySelector('.sf-ad') && gridItems(box).length) { setTimeout(function () { placeCards(box); }, 0); }
      }).observe(box, { childList: true });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ad-between]'), function (box) {
      placeBetween(box);
      new MutationObserver(function () {
        if (!box.querySelector('.sf-ad')) { setTimeout(function () { placeBetween(box); }, 0); }
      }).observe(box, { childList: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
