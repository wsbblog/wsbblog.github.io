/* 加载遮罩兜底：正常情况保留主题淡出动画，若遮罩卡住则强制收起 */
(function () {
  function forceHide(box) {
    box.classList.add('loaded');
    box.style.setProperty('display', 'none', 'important');
    box.style.setProperty('pointer-events', 'none', 'important');
  }

  function check() {
    var box = document.getElementById('loading-box');
    if (!box) return;
    box.classList.add('loaded');
    var bg = box.querySelector('.loading-bg');
    var op = bg ? parseFloat(getComputedStyle(bg).opacity) : 0;
    var vis = bg ? getComputedStyle(bg).visibility : 'hidden';
    if (op > 0.05 || vis === 'visible') forceHide(box);
  }

  function schedule() {
    setTimeout(check, 1200);
    setTimeout(check, 3000);
  }

  if (document.readyState === 'complete') schedule();
  window.addEventListener('load', schedule);
  document.addEventListener('pjax:complete', function () { setTimeout(check, 800); });
  setTimeout(function () {
    var box = document.getElementById('loading-box');
    if (box) forceHide(box);
  }, 4500);
})();

/* 侧栏二维码卡片：用本地 qrcode 库把站点地址画成二维码 */
(function () {
  function renderSiteQr() {
    var holder = document.getElementById('site-qrcode');
    if (!holder || holder.getAttribute('data-done') === '1') return false;
    if (typeof window.QRCode === 'undefined') return false;
    var url = holder.getAttribute('data-url') || location.origin;
    holder.innerHTML = '';
    new window.QRCode(holder, {
      text: url,
      width: 108,
      height: 108,
      colorDark: '#000000',
      colorLight: '#ffffff',
      correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 1,
    });
    holder.setAttribute('data-done', '1');
    return true;
  }

  function tryRender(times) {
    if (renderSiteQr()) return;
    if (times > 0) setTimeout(function () { tryRender(times - 1); }, 400);
  }

  if (document.readyState === 'complete') tryRender(10);
  else window.addEventListener('load', function () { tryRender(10); });
  document.addEventListener('pjax:complete', function () { tryRender(10); });
})();
