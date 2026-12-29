// Unified Player Stats, Leaderboard, Achievements & Share overlay injected into all built-in games
export const BUILTIN_ENHANCER_HTML = `
<style>
  .ekg-fab-bar{position:fixed;bottom:14px;left:14px;display:flex;gap:8px;z-index:9990;direction:rtl}
  .ekg-fab{width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(12,14,22,.82);backdrop-filter:blur(8px);color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35)}
  .ekg-fab:active{transform:scale(.93)}
  .ekg-mod{position:fixed;inset:0;z-index:9999;background:rgba(5,7,12,.82);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:'Cairo',system-ui,sans-serif;color:#f4f4f5}
  .ekg-mod.open{display:flex}
  .ekg-card{width:min(400px,96vw);max-height:86vh;overflow-y:auto;background:#11131e;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:16px}
  .ekg-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
  .ekg-hd h3{font-size:17px;font-weight:900;margin:0}
  .ekg-x{border:none;background:rgba(255,255,255,.1);color:#fff;border-radius:8px;padding:4px 10px;cursor:pointer;font-family:inherit;font-weight:700}
  .ekg-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
  .ekg-stat{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:10px;text-align:center}
  .ekg-stat small{display:block;font-size:11px;color:#a1a1aa;margin-bottom:2px}
  .ekg-stat b{font-size:19px;color:#38bdf8}
  .ekg-list{display:flex;flex-direction:column;gap:6px}
  .ekg-row{display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,.05);border-radius:10px;padding:8px 12px;font-size:13px}
  .ekg-row.me{border:1px solid rgba(251,191,36,.45);background:rgba(251,191,36,.08)}
  .ekg-ach{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .ekg-badge{font-size:11.5px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#71717a}
  .ekg-badge.on{background:rgba(34,197,94,.16);border-color:rgba(34,197,94,.4);color:#4ade80;font-weight:700}
  .ekg-btn{width:100%;margin-top:10px;padding:10px;border:none;border-radius:12px;background:linear-gradient(135deg,#0ea5e9,#8b5cf6);color:#fff;font-family:inherit;font-weight:800;font-size:14px;cursor:pointer}
  .ekg-toast{position:fixed;top:58px;left:50%;transform:translateX(-50%);z-index:10000;background:#16a34a;color:#fff;padding:7px 16px;border-radius:999px;font-size:13px;font-weight:800;box-shadow:0 8px 22px rgba(0,0,0,.4);display:none;direction:rtl;font-family:'Cairo',system-ui,sans-serif}
</style>
<div class="ekg-fab-bar">
  <button class="ekg-fab" id="ekgStatsBtn" title="إحصائياتي">📊</button>
  <button class="ekg-fab" id="ekgLbBtn" title="المتصدرين">🏆</button>
  <button class="ekg-fab" id="ekgShareBtn" title="مشاركة النتيجة">📤</button>
</div>
<div class="ekg-toast" id="ekgEnhToast"></div>
<div class="ekg-mod" id="ekgStatsMod">
  <div class="ekg-card">
    <div class="ekg-hd"><h3>📊 إحصائيات اللاعب</h3><button class="ekg-x" onclick="document.getElementById('ekgStatsMod').classList.remove('open')">إغلاق</button></div>
    <div class="ekg-grid" id="ekgStatsGrid"></div>
    <div style="font-size:13px;font-weight:800;margin-bottom:4px">🏅 الإنجازات</div>
    <div class="ekg-ach" id="ekgAchList"></div>
    <button class="ekg-btn" id="ekgStatsShareBtn">مشاركة إحصائياتي</button>
  </div>
</div>
<div class="ekg-mod" id="ekgLbMod">
  <div class="ekg-card">
    <div class="ekg-hd"><h3>🏆 لوحة المتصدرين</h3><button class="ekg-x" onclick="document.getElementById('ekgLbMod').classList.remove('open')">إغلاق</button></div>
    <div class="ekg-list" id="ekgLbList"></div>
  </div>
</div>
<script>
(function(){
  var gid = location.pathname.split('/').filter(Boolean).pop() || 'game';
  var KEY = 'ekg_stats_v1_' + gid;
  var startMs = Date.now();
  function load(){
    try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { rounds:0, best:0, total:0, playSec:0, streak:0, lastDay:'', xp:0, ach:[] }; }
    catch(_){ return { rounds:0, best:0, total:0, playSec:0, streak:0, lastDay:'', xp:0, ach:[] }; }
  }
  function save(s){
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch(_){}
    try { if (window.ElKafiPlaySDK && ElKafiPlaySDK.cloud) ElKafiPlaySDK.cloud.set(s, 'stats_v1').catch(function(){}); } catch(_){}
  }
  function toast(msg){
    var t = document.getElementById('ekgEnhToast'); if(!t) return;
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(t._tm); t._tm = setTimeout(function(){ t.style.display='none'; }, 2400);
  }
  var ACHS = [
    { id:'first', label:'أول جولة', ok:function(s){ return s.rounds>=1; } },
    { id:'r5', label:'5 جولات', ok:function(s){ return s.rounds>=5; } },
    { id:'s50', label:'50+ نقطة', ok:function(s){ return s.best>=50; } },
    { id:'s200', label:'200+ نقطة', ok:function(s){ return s.best>=200; } },
    { id:'xp100', label:'100+ XP', ok:function(s){ return s.xp>=100; } }
  ];
  function recordScore(score){
    var n = Math.max(0, Number(score) || 0);
    var s = load();
    var day = new Date().toISOString().slice(0,10);
    var yday = new Date(Date.now()-86400000).toISOString().slice(0,10);
    if (s.lastDay !== day) { s.streak = (s.lastDay === yday) ? (s.streak+1) : 1; s.lastDay = day; }
    s.rounds += 1;
    s.total += n;
    if (n > s.best) s.best = n;
    s.xp += Math.max(5, Math.min(50, Math.floor(n/5) + 5));
    s.playSec += Math.max(1, Math.floor((Date.now()-startMs)/1000));
    startMs = Date.now();
    ACHS.forEach(function(a){
      if (s.ach.indexOf(a.id)===-1 && a.ok(s)) {
        s.ach.push(a.id);
        toast('🏅 إنجاز جديد: ' + a.label);
      }
    });
    save(s);
  }
  // Intercept ElKafiPlaySDK.score.submit so every game automatically records stats
  function hookSdk(){
    if (window.ElKafiPlaySDK && ElKafiPlaySDK.score && !ElKafiPlaySDK.score.__ekgHooked) {
      var orig = ElKafiPlaySDK.score.submit.bind(ElKafiPlaySDK.score);
      ElKafiPlaySDK.score.submit = function(score){
        try { recordScore(score); } catch(_){}
        return orig(score);
      };
      ElKafiPlaySDK.score.__ekgHooked = true;
    }
  }
  hookSdk();
  setTimeout(hookSdk, 400);
  setTimeout(hookSdk, 1200);

  function fmtTime(sec){
    var m = Math.floor(sec/60), r = sec%60;
    return m + 'د ' + r + 'ث';
  }
  function renderStats(){
    var s = load();
    var avg = s.rounds ? Math.round(s.total/s.rounds) : 0;
    var lvl = 1 + Math.floor(s.xp/100);
    document.getElementById('ekgStatsGrid').innerHTML =
      '<div class="ekg-stat"><small>أعلى نتيجة</small><b>'+s.best+'</b></div>' +
      '<div class="ekg-stat"><small>عدد الجولات</small><b>'+s.rounds+'</b></div>' +
      '<div class="ekg-stat"><small>مجموع النقاط</small><b>'+s.total+'</b></div>' +
      '<div class="ekg-stat"><small>المتوسط</small><b>'+avg+'</b></div>' +
      '<div class="ekg-stat"><small>المستوى / XP</small><b>Lv.'+lvl+' ('+s.xp+')</b></div>' +
      '<div class="ekg-stat"><small>وقت اللعب</small><b>'+fmtTime(s.playSec)+'</b></div>';
    document.getElementById('ekgAchList').innerHTML = ACHS.map(function(a){
      var on = s.ach.indexOf(a.id)!==-1 || a.ok(s);
      return '<span class="ekg-badge '+(on?'on':'')+'">'+(on?'✓ ':'🔒 ')+a.label+'</span>';
    }).join('');
    document.getElementById('ekgStatsMod').classList.add('open');
  }
  async function renderLb(){
    var s = load();
    var rows = [];
    try {
      if (window.ElKafiPlaySDK && ElKafiPlaySDK.score && ElKafiPlaySDK.score.getLeaderboard) {
        var res = await ElKafiPlaySDK.score.getLeaderboard();
        if (res && Array.isArray(res.leaderboard)) rows = res.leaderboard;
      }
    } catch(_){}
    if (!rows.length) {
      rows = [
        { display_name: 'أنت (أعلى نتيجة)', score: s.best, me: true }
      ];
    }
    document.getElementById('ekgLbList').innerHTML = rows.slice(0, 10).map(function(r, i){
      var med = i===0?'🥇':(i===1?'🥈':(i===2?'🥉':'#'+(i+1)));
      return '<div class="ekg-row '+(r.me?'me':'')+'"><span>'+med+' '+(r.display_name||r.name||'لاعب')+'</span><b>'+(r.score||0)+'</b></div>';
    }).join('') + '<div style="font-size:11.5px;color:#71717a;text-align:center;margin-top:6px;">العب وسجّل أعلى نتيجة لتظهر في الصدارة!</div>';
    document.getElementById('ekgLbMod').classList.add('open');
  }
  function share(){
    var s = load();
    var txt = 'حققت ' + s.best + ' نقطة في لعبة ' + (document.title || 'الكافي للألعاب') + ' على منصة الكافي! جرّب هزيمتي: ' + location.origin + '/play?game=' + encodeURIComponent(gid);
    if (navigator.share) navigator.share({ title: document.title, text: txt }).catch(function(){});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ toast('تم نسخ النتيجة للمشاركة!'); }).catch(function(){});
  }
  document.getElementById('ekgStatsBtn').onclick = renderStats;
  document.getElementById('ekgLbBtn').onclick = renderLb;
  document.getElementById('ekgShareBtn').onclick = share;
  document.getElementById('ekgStatsShareBtn').onclick = share;
})();
</script>`;
