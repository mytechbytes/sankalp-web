/* ============================================================
   Sankalp — phone mockup renderer
   Builds faithful Material 3 app screens (Today / Habits / Focus)
   into any <div data-phone="..." data-theme="..."></div>.
   ============================================================ */
(function () {
  'use strict';

  /* ---- theme palettes (Material 3 tonal roles) ---- */
  var PAL = {
    light: {
      bg:'#FBF7F3', surface:'#FFFBF8', sLow:'#F4EDE5', s:'#F1EAE2', sHigh:'#E9E0D6',
      on:'#211B14', onVar:'#56493B', outline:'#897A6A', outlineVar:'#DDCFBF',
      fab:'#E2620A', onFab:'#FFFFFF', pCont:'#FFDDB8', onPCont:'#341400',
      flame:'#F57C00', green:'#2E7D32',
      ramp:['#E9E0D6','#FFE0B2','#FFC078','#F59A38','#E2620A']
    },
    dark: {
      bg:'#15120D', surface:'#1B1712', sLow:'#211C16', s:'#26211A', sHigh:'#332C23',
      on:'#ECE0D3', onVar:'#D2C3B3', outline:'#9A8B7B', outlineVar:'#4D4338',
      fab:'#FF8A33', onFab:'#3A1E00', pCont:'#6A3B00', onPCont:'#FFDDB8',
      flame:'#FFB060', green:'#9ED9A6',
      ramp:['#241F18','#5A3410','#8A4E12','#C26A14','#FF9A3D']
    }
  };

  var CAT = { Work:'#3B82F6', Health:'#22A06B', Finance:'#A855F7', Personal:'#14B8A6', Family:'#EC4899' };
  var TINT = {
    teal:['#14B8A6','rgba(20,184,166,.16)'], blue:['#3B82F6','rgba(59,130,246,.16)'],
    purple:['#A855F7','rgba(168,85,247,.16)'], pink:['#EC4899','rgba(236,72,153,.16)'],
    orange:['#F97316','rgba(249,115,22,.16)']
  };

  function icon(name, size, color, fill) {
    var cls = fill === 0 ? 'msr-o' : 'msr';
    return '<span class="' + cls + '" style="font-size:' + size + 'px;color:' + color + '">' + name + '</span>';
  }

  /* seeded heatmap so it looks consistent across reloads */
  function heatmap(weeks) {
    var s = 1337;
    var rnd = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    var cols = [];
    for (var w = 0; w < weeks; w++) {
      var col = [];
      for (var d = 0; d < 7; d++) {
        var r = rnd();
        col.push(r < 0.18 ? 0 : r < 0.4 ? 1 : r < 0.62 ? 2 : r < 0.84 ? 3 : 4);
      }
      cols.push(col);
    }
    for (var ww = weeks - 2; ww < weeks; ww++) for (var dd = 0; dd < 7; dd++) cols[ww][dd] = 4;
    return cols;
  }

  function statusBar(p) {
    return '' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:11px 24px 3px;font-size:13px;font-weight:500;color:' + p.on + ';flex-shrink:0">' +
        '<span>9:41</span>' +
        '<div style="display:flex;gap:7px;align-items:center;font-size:16px">' +
          icon('signal_cellular_alt', 16, p.on) + icon('wifi', 16, p.on) + icon('battery_full', 16, p.on) +
        '</div></div>';
  }

  function bottomNav(p, active) {
    var items = [
      { id:'today',  icon:'check_circle',          label:'Today' },
      { id:'habits', icon:'local_fire_department', label:'Habits' },
      { id:'focus',  icon:'timer',                 label:'Focus' },
      { id:'me',     icon:'person',                label:'You' }
    ];
    var html = '<div style="display:flex;background:' + p.sLow + ';border-top:1px solid ' + p.outlineVar + ';padding:9px 8px 16px;flex-shrink:0">';
    items.forEach(function (n) {
      var on = n.id === active;
      html += '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">' +
        '<div style="width:60px;height:32px;border-radius:99px;display:flex;align-items:center;justify-content:center;background:' + (on ? p.pCont : 'transparent') + '">' +
          icon(n.icon, 23, on ? p.onPCont : p.onVar, on ? 1 : 0) +
        '</div>' +
        '<span style="font-size:11.5px;font-weight:600;color:' + (on ? p.on : p.onVar) + '">' + n.label + '</span>' +
      '</div>';
    });
    return html + '</div>';
  }

  /* ---------------- TODAY ---------------- */
  function todayScreen(p) {
    var tasks = [
      { t:'Morning run · 5km',    sec:'Morning',   proj:'Health',   time:'6:30 AM', pri:false, done:true },
      { t:'Journal · 3 pages',    sec:'Morning',   proj:'Personal', time:'7:15 AM', pri:false, done:true },
      { t:'Review PR #482',       sec:'Morning',   proj:'Work',     time:'9:00 AM', pri:true,  done:false },
      { t:'Team standup',         sec:'Afternoon', proj:'Work',     time:'2:00 PM', pri:false, done:false },
      { t:'Pay electricity bill', sec:'Afternoon', proj:'Finance',  time:'4:00 PM', pri:true,  done:false }
    ];
    var doneN = tasks.filter(function (x) { return x.done; }).length;
    var pct = Math.round(doneN / tasks.length * 100);

    function taskRow(t) {
      var box = t.done
        ? 'background:' + p.fab + ';border:2px solid ' + p.fab
        : 'background:transparent;border:2px solid ' + p.outline;
      return '<div style="position:relative;background:' + p.surface + ';display:flex;gap:13px;align-items:flex-start;padding:13px 15px;border:1px solid ' + p.outlineVar + ';border-radius:16px;margin-bottom:8px">' +
        '<div style="width:23px;height:23px;border-radius:99px;flex-shrink:0;margin-top:1px;display:flex;align-items:center;justify-content:center;' + box + '">' +
          (t.done ? icon('check', 16, '#fff') : '') +
        '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:15px;font-weight:500;line-height:1.3;' + (t.done ? 'color:' + p.onVar + ';text-decoration:line-through' : 'color:' + p.on) + '">' + t.t + '</div>' +
          '<div style="display:flex;gap:12px;align-items:center;margin-top:6px;font-size:12.5px;color:' + p.onVar + '">' +
            '<span style="display:flex;gap:5px;align-items:center"><span style="width:7px;height:7px;border-radius:99px;background:' + (CAT[t.proj] || p.outline) + '"></span>' + t.proj + '</span>' +
            (t.time ? '<span style="display:flex;gap:4px;align-items:center">' + icon('schedule', 14, p.onVar, 0) + t.time + '</span>' : '') +
          '</div>' +
        '</div>' +
        (t.pri ? icon('flag', 19, '#E2620A') : '') +
      '</div>';
    }

    function section(name) {
      var items = tasks.filter(function (x) { return x.sec === name && !x.done; });
      if (!items.length) return '';
      return '<div style="margin-bottom:10px">' +
        '<div style="font-size:12px;font-weight:700;letter-spacing:.6px;color:' + p.onVar + ';text-transform:uppercase;padding:6px 6px 8px">' + name +
        ' <span style="font-weight:500;color:' + p.outline + ';font-size:11px">' + items.length + '</span></div>' +
        items.map(taskRow).join('') + '</div>';
    }

    return '<div style="flex:1;display:flex;flex-direction:column;min-height:0">' +
      '<div style="padding:8px 20px 12px;flex-shrink:0">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
          '<div><div style="font-size:13px;color:' + p.onVar + ';font-weight:500">Saturday, June 14</div>' +
          '<div style="font-size:30px;font-weight:700;color:' + p.on + ';letter-spacing:-.5px;margin-top:1px">Today</div></div>' +
          '<div style="display:flex;gap:9px;align-items:center">' +
            '<div style="display:flex;gap:4px;align-items:center;background:' + p.pCont + ';color:' + p.onPCont + ';border-radius:99px;padding:5px 11px 5px 8px;font-size:14px;font-weight:700">' +
              icon('local_fire_department', 18, p.flame) + '23</div>' +
            '<div style="width:38px;height:38px;border-radius:99px;background:linear-gradient(135deg,#FF9248,#E2620A);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px">A</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:16px">' +
          '<div style="flex:1;height:8px;border-radius:99px;background:' + p.sHigh + ';overflow:hidden">' +
            '<div style="height:100%;border-radius:99px;background:linear-gradient(90deg,#FF9248,#E2620A);width:' + pct + '%"></div></div>' +
          '<div style="font-size:12.5px;color:' + p.onVar + ';font-weight:600;white-space:nowrap">' + doneN + ' of ' + tasks.length + ' done</div>' +
        '</div>' +
      '</div>' +
      '<div style="flex:1;overflow-y:auto;padding:2px 16px 8px" class="no-scrollbar">' + section('Morning') + section('Afternoon') + '</div>' +
      '<div style="padding:8px 14px 10px;flex-shrink:0;background:' + p.bg + '">' +
        '<div style="display:flex;gap:10px;align-items:center;background:' + p.s + ';border-radius:26px;padding:7px 7px 7px 18px;border:1px solid ' + p.outlineVar + '">' +
          icon('add_task', 20, p.onVar, 0) +
          '<span style="flex:1;font-size:14px;color:' + p.outline + '">Add a task — try \u2018gym 6pm #health\u2019</span>' +
          '<div style="width:40px;height:40px;border-radius:99px;background:' + p.fab + ';color:' + p.onFab + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + icon('mic', 20, p.onFab) + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- HABITS ---------------- */
  function habitsScreen(p) {
    var stats = [
      { icon:'local_fire_department', color:p.flame,  value:'23',  label:'best streak' },
      { icon:'task_alt',              color:p.green,   value:'2/5', label:'done today' },
      { icon:'workspace_premium',     color:'#A855F7', value:'24',  label:'perfect days' }
    ];
    var habits = [
      { name:'Meditate',    sub:'10 min',      icon:'self_improvement', cat:'teal',   streak:12, week:[1,1,1,1,1,1,0], today:true },
      { name:'Drink water', sub:'6 of 8 cups', icon:'water_drop',       cat:'blue',   streak:5,  week:[1,1,0,1,1,1,0], today:false },
      { name:'Read',        sub:'20 pages',    icon:'menu_book',        cat:'purple', streak:23, week:[1,1,1,1,1,1,1], today:false }
    ];
    var letters = ['M','T','W','T','F','S','S'];
    var heat = heatmap(12);

    var statHtml = stats.map(function (s) {
      return '<div style="flex:1;background:' + p.surface + ';border:1px solid ' + p.outlineVar + ';border-radius:18px;padding:13px 10px;display:flex;flex-direction:column;align-items:center;gap:3px">' +
        icon(s.icon, 21, s.color) +
        '<span style="font-size:21px;font-weight:700;color:' + p.on + '">' + s.value + '</span>' +
        '<span style="font-size:11px;color:' + p.onVar + ';text-align:center;font-weight:500">' + s.label + '</span></div>';
    }).join('');

    var heatHtml = heat.map(function (col) {
      return '<div style="display:flex;flex-direction:column;gap:3.5px;flex:1">' +
        col.map(function (lvl) { return '<div style="width:100%;aspect-ratio:1;border-radius:3px;background:' + p.ramp[lvl] + '"></div>'; }).join('') +
      '</div>';
    }).join('');

    var legendHtml = p.ramp.map(function (c) { return '<div style="width:10px;height:10px;border-radius:3px;background:' + c + '"></div>'; }).join('');

    var habitHtml = habits.map(function (h) {
      var t = TINT[h.cat];
      var dots = h.week.map(function (d, i) {
        return '<div style="display:flex;flex-direction:column;align-items:center;gap:4px">' +
          '<span style="font-size:9px;color:' + p.outline + ';font-weight:600">' + letters[i] + '</span>' +
          '<div style="width:9px;height:9px;border-radius:99px;background:' + (d ? t[0] : p.sHigh) + '"></div></div>';
      }).join('');
      var btn = h.today
        ? 'background:' + t[0] + ';border:none;color:#fff'
        : 'background:transparent;border:1.5px solid ' + p.outlineVar + ';color:' + p.onVar;
      return '<div style="display:flex;gap:13px;align-items:center;background:' + p.surface + ';border:1px solid ' + p.outlineVar + ';border-radius:18px;padding:12px 13px;margin-bottom:9px">' +
        '<div style="width:46px;height:46px;border-radius:14px;background:' + t[1] + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + icon(h.icon, 24, t[0]) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:15px;font-weight:600;color:' + p.on + '">' + h.name + '</div>' +
          '<div style="font-size:12px;color:' + p.onVar + ';margin-top:1px;display:flex;align-items:center;gap:5px">' + h.sub + ' · <span style="display:flex;align-items:center;gap:2px;font-weight:600">' + icon('local_fire_department', 13, p.flame) + h.streak + '</span></div>' +
          '<div style="display:flex;gap:7px;margin-top:8px">' + dots + '</div>' +
        '</div>' +
        '<div style="width:42px;height:42px;border-radius:99px;flex-shrink:0;display:flex;align-items:center;justify-content:center;' + btn + '">' + icon(h.today ? 'check' : 'add', 22, h.today ? '#fff' : p.onVar) + '</div>' +
      '</div>';
    }).join('');

    return '<div style="flex:1;display:flex;flex-direction:column;min-height:0">' +
      '<div style="padding:8px 20px 8px;flex-shrink:0">' +
        '<div style="font-size:13px;color:' + p.onVar + ';font-weight:500">Keep the streak alive</div>' +
        '<div style="font-size:30px;font-weight:700;color:' + p.on + ';letter-spacing:-.5px;margin-top:1px">Habits</div></div>' +
      '<div style="flex:1;overflow-y:auto;padding:4px 16px 16px" class="no-scrollbar">' +
        '<div style="display:flex;gap:9px;margin-bottom:14px">' + statHtml + '</div>' +
        '<div style="background:' + p.surface + ';border:1px solid ' + p.outlineVar + ';border-radius:22px;padding:16px;margin-bottom:14px">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px">' +
            '<div><div style="font-size:11px;font-weight:700;letter-spacing:.6px;color:' + p.onVar + ';text-transform:uppercase">Featured · 12 weeks</div>' +
            '<div style="font-size:17px;font-weight:700;color:' + p.on + ';margin-top:3px">Meditate</div></div>' +
            '<div style="display:flex;gap:4px;align-items:center;background:' + p.pCont + ';color:' + p.onPCont + ';border-radius:99px;padding:5px 11px 5px 8px;font-size:14px;font-weight:700">' + icon('local_fire_department', 18, p.flame) + '12</div>' +
          '</div>' +
          '<div style="display:flex;gap:3.5px;justify-content:space-between">' + heatHtml + '</div>' +
          '<div style="display:flex;justify-content:flex-end;align-items:center;gap:5px;margin-top:11px;font-size:11px;color:' + p.onVar + '">Less' + legendHtml + 'More</div>' +
        '</div>' +
        habitHtml +
      '</div>' +
    '</div>';
  }

  /* ---------------- FOCUS ---------------- */
  function focusScreen(p) {
    var modes = [['focus','Focus'], ['short','Short'], ['long','Long']];
    var modeBtns = modes.map(function (m, i) {
      var on = i === 0;
      return '<button data-mode="' + m[0] + '" style="flex:1;border:none;border-radius:99px;padding:9px 0;font-family:Roboto;font-size:13.5px;font-weight:600;cursor:pointer;' + (on ? 'background:' + p.fab + ';color:' + p.onFab : 'background:transparent;color:' + p.onVar) + '">' + m[1] + '</button>';
    }).join('');

    var dots = [0,1,2,3].map(function (i) {
      var done = i < 1;
      return '<div style="width:' + (done ? '24px' : '9px') + ';height:9px;border-radius:99px;background:' + (done ? p.fab : p.sHigh) + '"></div>';
    }).join('');

    var statsArr = [['1','sessions today'], ['25m','focused'], ['4','day streak']];
    var statHtml = statsArr.map(function (s) {
      return '<div style="flex:1;background:' + p.surface + ';border:1px solid ' + p.outlineVar + ';border-radius:16px;padding:13px 10px;display:flex;flex-direction:column;align-items:center;gap:2px">' +
        '<span style="font-size:20px;font-weight:700;color:' + p.on + '">' + s[0] + '</span>' +
        '<span style="font-size:11px;color:' + p.onVar + ';text-align:center;font-weight:500">' + s[1] + '</span></div>';
    }).join('');

    var circ = 2 * Math.PI * 112;

    return '<div style="flex:1;display:flex;flex-direction:column;min-height:0">' +
      '<div style="padding:8px 20px 4px;flex-shrink:0">' +
        '<div style="font-size:13px;color:' + p.onVar + ';font-weight:500">Deep work, one block at a time</div>' +
        '<div style="font-size:30px;font-weight:700;color:' + p.on + ';letter-spacing:-.5px;margin-top:1px">Focus</div></div>' +
      '<div style="flex:1;overflow-y:auto;padding:6px 20px 16px;display:flex;flex-direction:column" class="no-scrollbar">' +
        '<div style="display:flex;gap:5px;background:' + p.s + ';border:1px solid ' + p.outlineVar + ';border-radius:99px;padding:4px;margin:4px 0 20px">' + modeBtns + '</div>' +
        '<div style="display:flex;justify-content:center;margin-bottom:8px">' +
          '<div style="position:relative;width:240px;height:240px">' +
            '<svg width="240" height="240" viewBox="0 0 248 248" style="transform:rotate(-90deg)">' +
              '<circle cx="124" cy="124" r="112" fill="none" stroke="' + p.sHigh + '" stroke-width="14"></circle>' +
              '<circle class="ring-fg" cx="124" cy="124" r="112" fill="none" stroke="url(#skg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + circ + '" stroke-dashoffset="' + circ + '" style="transition:stroke-dashoffset .9s linear"></circle>' +
              '<defs><linearGradient id="skg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9248"></stop><stop offset="1" stop-color="#E2620A"></stop></linearGradient></defs>' +
            '</svg>' +
            '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">' +
              '<div class="clock tnum" style="font-size:54px;font-weight:700;color:' + p.on + ';letter-spacing:-1px;line-height:1">25:00</div>' +
              '<div style="font-size:13px;color:' + p.onVar + ';font-weight:600;margin-top:6px;display:flex;align-items:center;gap:6px">' + icon('bolt', 16, p.flame) + 'Focus time</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:center;gap:8px;margin-bottom:20px">' + dots + '</div>' +
        '<div style="display:flex;justify-content:center;align-items:center;gap:18px;margin-bottom:24px">' +
          '<div style="width:54px;height:54px;border-radius:99px;background:' + p.s + ';border:1px solid ' + p.outlineVar + ';color:' + p.onVar + ';display:flex;align-items:center;justify-content:center">' + icon('refresh', 24, p.onVar, 0) + '</div>' +
          '<button class="toggle" style="width:82px;height:82px;border-radius:99px;background:' + p.fab + ';border:none;color:' + p.onFab + ';display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 26px -8px rgba(226,98,10,.6)">' + icon('play_arrow', 40, p.onFab) + '</button>' +
          '<div style="width:54px;height:54px;border-radius:99px;background:' + p.s + ';border:1px solid ' + p.outlineVar + ';color:' + p.onVar + ';display:flex;align-items:center;justify-content:center">' + icon('skip_next', 24, p.onVar) + '</div>' +
        '</div>' +
        '<div style="background:' + p.surface + ';border:1px solid ' + p.outlineVar + ';border-radius:18px;padding:14px 16px;display:flex;align-items:center;gap:13px;margin-bottom:12px">' +
          '<div style="width:42px;height:42px;border-radius:13px;background:rgba(59,130,246,.16);display:flex;align-items:center;justify-content:center;flex-shrink:0">' + icon('bolt', 22, '#3B82F6') + '</div>' +
          '<div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:' + p.onVar + '">Focusing on</div>' +
          '<div style="font-size:15px;font-weight:600;color:' + p.on + ';margin-top:1px">Review PR #482</div></div>' + icon('chevron_right', 22, p.outline) +
        '</div>' +
        '<div style="display:flex;gap:9px">' + statHtml + '</div>' +
      '</div>' +
    '</div>';
  }

  var SCREENS = { today: todayScreen, habits: habitsScreen, focus: focusScreen };

  function buildPhone(el) {
    var type = el.dataset.phone;
    var theme = el.dataset.theme === 'dark' ? 'dark' : 'light';
    var p = PAL[theme];
    var render = SCREENS[type] || todayScreen;

    var screen = '<div class="no-scrollbar" style="width:372px;height:786px;border-radius:36px;overflow:hidden;background:' + p.bg + ';color:' + p.on + ';display:flex;flex-direction:column;position:relative">' +
      statusBar(p) + render(p) + bottomNav(p, type) +
    '</div>';

    el.innerHTML = '<div class="phone-bezel" style="width:392px;height:806px;background:#0b0b0e;border-radius:46px;padding:10px;position:relative">' +
      '<div style="position:absolute;top:24px;left:50%;transform:translateX(-50%);width:96px;height:26px;background:#0b0b0e;border-radius:0 0 16px 16px;z-index:30"></div>' +
      screen +
    '</div>';

    if (type === 'focus') initTimer(el, p);
  }

  /* ---- live Pomodoro timer for focus mockups ---- */
  function initTimer(el, p) {
    var DUR = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
    var mode = 'focus', left = DUR.focus, running = false, t = null;
    var circ = 2 * Math.PI * 112;
    var clock = el.querySelector('.clock');
    var ring = el.querySelector('.ring-fg');
    var toggle = el.querySelector('.toggle');
    var modeBtns = el.querySelectorAll('[data-mode]');

    function paint() {
      var mm = String(Math.floor(left / 60)).padStart(2, '0');
      var ss = String(left % 60).padStart(2, '0');
      clock.textContent = mm + ':' + ss;
      ring.setAttribute('stroke-dashoffset', circ * (left / DUR[mode]));
      toggle.innerHTML = icon(running ? 'pause' : 'play_arrow', 40, p.onFab);
    }
    function tick() {
      t = setInterval(function () {
        left--;
        if (left <= 0) { clearInterval(t); t = null; running = false; left = DUR[mode]; }
        paint();
      }, 1000);
    }
    toggle.addEventListener('click', function () {
      running = !running;
      if (running) tick(); else { clearInterval(t); t = null; }
      paint();
    });
    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (t) { clearInterval(t); t = null; }
        running = false;
        mode = b.dataset.mode;
        left = DUR[mode];
        modeBtns.forEach(function (x) {
          var on = x === b;
          x.style.background = on ? p.fab : 'transparent';
          x.style.color = on ? p.onFab : p.onVar;
        });
        paint();
      });
    });
  }

  window.SankalpPhones = function () {
    document.querySelectorAll('[data-phone]').forEach(buildPhone);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.SankalpPhones);
  } else {
    window.SankalpPhones();
  }
})();
