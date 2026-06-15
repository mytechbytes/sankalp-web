/* ============================================================
   Sankalp — site interactions
   ============================================================ */
(function () {
  'use strict';

  /* ---- mobile nav toggle ---- */
  var burger = document.getElementById('nav-toggle');
  var menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () { menu.classList.toggle('open'); });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { menu.classList.remove('open'); });
    });
  }

  /* ---- "Don't break the chain" heatmap card on the home page ---- */
  var heatEl = document.getElementById('home-heat');
  if (heatEl) {
    var ramp = ['#ECE3D8', '#FFE0B2', '#FFC078', '#F59A38', '#E2620A'];
    var s = 99;
    var rnd = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    var weeks = 14, html = '';
    var grid = [];
    for (var w = 0; w < weeks; w++) {
      var col = [];
      for (var d = 0; d < 7; d++) {
        var r = rnd();
        col.push(r < 0.16 ? 0 : r < 0.38 ? 1 : r < 0.6 ? 2 : r < 0.82 ? 3 : 4);
      }
      grid.push(col);
    }
    for (var ww = weeks - 3; ww < weeks; ww++) for (var dd = 0; dd < 7; dd++) grid[ww][dd] = 4;
    grid.forEach(function (col) {
      html += '<div style="display:flex;flex-direction:column;gap:5px">';
      col.forEach(function (lvl) {
        html += '<div style="width:19px;height:19px;border-radius:5px;background:' + ramp[lvl] + '"></div>';
      });
      html += '</div>';
    });
    heatEl.innerHTML = html;

    var legend = document.getElementById('home-heat-legend');
    if (legend) {
      legend.innerHTML = ramp.map(function (c) {
        return '<div style="width:14px;height:14px;border-radius:4px;background:' + c + '"></div>';
      }).join('');
    }
  }

  /* ---- current year in footer ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
