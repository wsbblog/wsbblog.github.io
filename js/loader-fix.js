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

/* 侧栏二维码卡片使用构建期生成的静态图片，无需前端绘制 */
