// Compact unified 1v1 Online PvP game renderer backed by /api/pvp/room (D1)
export function renderPvpGameHtml(meta) {
  const cfg = JSON.stringify({
    id: meta.id,
    title: meta.title_ar,
    icon: meta.icon,
    mode: meta.mode,
    c1: meta.c1,
    c2: meta.c2
  });
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>${meta.title_ar} — الكافي للألعاب</title>
<script src="/play-sdk.js"></script>
<style>
  *{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none}
  html,body{width:100%;min-height:100%;background:#090b12;color:#f4f4f5;font-family:'Cairo',system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;gap:10px;text-align:center}
  .top{width:min(420px,96vw);display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap}
  .pill{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);padding:5px 12px;border-radius:999px;font-size:12.5px;font-weight:800}
  .pill.gold{border-color:rgba(251,191,36,.45);color:#fbbf24}
  .room-bar{width:min(420px,96vw);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px}
  .hidden{display:none!important}
  .arena{width:min(420px,96vw);background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:16px;min-height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
  .btn{border:none;cursor:pointer;font-family:inherit;padding:10px 18px;border-radius:12px;font-size:14px;font-weight:800;background:linear-gradient(135deg,${meta.c1},${meta.c2});color:#fff;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px}
  .btn.sec{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.18)}
  .grid{display:grid;gap:6px;width:100%;max-width:340px}
  .cell{aspect-ratio:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:10px;font-size:24px;font-weight:900;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
  .opt{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;border-radius:12px;padding:12px;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit}
  .ov{position:fixed;inset:0;z-index:20;background:rgba(9,11,18,.92);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px}
  .inp{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:9px 12px;color:#fff;font-family:inherit;font-size:14px;text-align:center;width:160px;letter-spacing:2px;text-transform:uppercase}
  .adbox{margin-top:6px;padding:10px;border-radius:12px;background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.35);width:100%;font-size:12.5px}
</style>
</head>
<body>
<div class="top">
  <div class="pill gold" id="statusPill">${meta.icon} ${meta.title_ar}</div>
  <div class="pill" id="scorePill">أنت: 0 | الخصم: 0</div>
</div>
<div class="room-bar hidden" id="roomBar">
  <span>كود الغرفة: <strong id="codeTxt" style="color:#fbbf24;letter-spacing:2px"></strong></span>
  <button class="btn sec" style="padding:5px 10px;font-size:12px" id="copyBtn">نسخ الدعوة</button>
</div>
<div class="arena" id="arena"></div>
<div style="display:flex;gap:8px">
  <button class="btn sec" onclick="document.getElementById('menu').classList.remove('hidden')">القائمة</button>
  <button class="btn sec" id="restartBtn">جولة جديدة</button>
</div>

<div class="ov" id="menu">
  <div style="font-size:44px">${meta.icon}</div>
  <div style="font-size:26px;font-weight:900">${meta.title_ar}</div>
  <div style="font-size:12.5px;color:#fbbf24;font-weight:700">تحدي 1v1 • رسوم افتراضية 5 كوينز • الفائز 10 كوينز</div>
  <button class="btn" style="width:240px" id="createBtn">🌐 إنشاء غرفة أونلاين</button>
  <div style="display:flex;gap:6px">
    <input class="inp" id="joinInp" placeholder="كود الغرفة" maxlength="8" />
    <button class="btn sec" id="joinBtn">انضمام</button>
  </div>
  <button class="btn sec" style="width:240px" id="localBtn">⚡ لعب سريع (محلي)</button>
</div>

<script>
const CFG = ${cfg};
const DIRECT_AD = 'https://hai8g.com/4/12599444';
const RTDB_URL = 'https://elkafi-games-default-rtdb.firebaseio.com';
const sdk = window.ElKafiPlaySDK || null;
const pid = localStorage.getItem('ekg_pvp_pid') || ('p_' + Math.random().toString(36).slice(2,10));
localStorage.setItem('ekg_pvp_pid', pid);
let online=false, code=null, role='h', pollT=null, sse=null, sseOk=false, hs=0, gs=0, turn='h', winner=null, board=[];
let syncTimer=null, lastD1Sync=0;
const arena = document.getElementById('arena');
if(sdk){ sdk.game.loadingStart(); sdk.init().then(()=>sdk.game.loadingFinished()); }

function updateHud(){
  const me = role==='h'?hs:gs, opp = role==='h'?gs:hs;
  document.getElementById('scorePill').textContent = 'أنت: '+me+' | الخصم: '+opp;
  if(winner){
    document.getElementById('statusPill').textContent = winner===role ? '🏆 أنت الفائز! (+10 كوينز)' : 'انتهت الجولة';
  } else {
    document.getElementById('statusPill').textContent = online ? (turn===role ? 'دورك الآن' : 'بانتظار الخصم...') : (CFG.icon+' '+CFG.title);
  }
}
function sync(extra, immediate){
  if(!online||!code) return;
  const sendNow = () => {
    const payload = Object.assign({gameId:CFG.id,hostScore:hs,guestScore:gs,turn,winner,updatedAt:Date.now()},extra||{});
    fetch(RTDB_URL+'/rooms/'+code+'.json',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).catch(()=>{});
    const now = Date.now();
    if(immediate || winner || now - lastD1Sync > 2000){
      lastD1Sync = now;
      fetch('/api/pvp/room/'+code+'/move',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).catch(()=>{});
    }
  };
  if(immediate || winner){ clearTimeout(syncTimer); syncTimer=null; sendNow(); return; }
  if(syncTimer) return;
  syncTimer = setTimeout(()=>{ syncTimer=null; sendNow(); }, 180);
}
function showEnd(won){
  const adHtml = won ? '' : '<div class="adbox"><div style="margin-bottom:6px">خسرت الجولة! إعلان لاسترداد 5 كوينز 😅</div><iframe data-aa="2467741" src="https://ad.a-ads.com/2467741/?size=300x250" title="A-ADS" style="border:0;padding:0;width:300px;height:250px;max-width:100%;overflow:hidden;display:block;margin:auto;border-radius:8px;"></iframe></div>';
  arena.innerHTML = '<div style="font-size:38px">'+(won?'🏆':'😅')+'</div><div style="font-size:22px;font-weight:900">'+(won?'فزت بالتحدي! +10 كوينز':'حظ أوفر في الجولة القادمة')+'</div>'+adHtml;
  if(won && sdk){ sdk.game.happyTime(1); sdk.score.submit(role==='h'?hs:gs||50).catch(()=>{}); }
}

const QS = {
  culture: [['عاصمة موريتانيا؟',['نواكشوط','نواذيبو','أطار','العيون'],0],['أكبر محيط في العالم؟',['الأطلسي','الهادي','الهندي','المتجمد'],1],['عدد قارات العالم؟',['5','6','7','8'],2]],
  islamic: [['عدد أركان الإسلام؟',['4','5','6','7'],1],['أول سورة في المصحف؟',['البقرة','الفاتحة','الإخلاص','الناس'],1],['أطول سورة في القرآن؟',['آل عمران','النساء','البقرة','الأعراف'],2]],
  flags: [['عاصمة المغرب؟',['الرباط','الدار البيضاء','فاس','مراكش'],0],['عاصمة مصر؟',['الإسكندرية','القاهرة','الجيزة','الأقصر'],1],['عاصمة السعودية؟',['جدة','مكة','الرياض','الدمام'],2]],
  football: [['كم لاعب في فريق كرة القدم بالملعب؟',['9','10','11','12'],2],['كم دقيقة شوط المباراة؟',['40','45','50','60'],1],['كم سنة بين كل كأس عالم؟',['2','3','4','5'],2]],
  science: [['الرمز الكيميائي للماء؟',['H2O','CO2','O2','NaCl'],0],['أقرب كوكب للشمس؟',['الزهرة','عطارد','المريخ','الأرض'],1],['عدد كواكب المجموعة الشمسية؟',['7','8','9','10'],1]],
  riddles: [['يمشي بلا أرجل ويبكي بلا عيون؟',['السحاب','النهر','الريح','الظل'],0],['له أسنان ولا يعض؟',['المشط','المنشار','الذئب','القفل'],0],['كلما أخذت منه كبر؟',['الحفرة','البحر','الكتاب','العمر'],0]],
  history: [['أين توجد الأهرامات؟',['العراق','مصر','الأردن','تونس'],1],['متى تأسست الأمم المتحدة؟',['1945','1955','1965','1935'],0]],
  geo: [['أطول نهر في إفريقيا؟',['النيجر','النيل','الكونغو','الزمبيزي'],1],['أكبر صحراء في العالم؟',['الصحراء الكبرى','جوبي','الربع الخالي','أتاكاما'],0]],
  word: [['رتّب: (ع - ل - ب)','لعب','بلع','علب','بعل',0],['رتّب: (م - ل - ق)','قلم','ملق','لمق','قمال',0]]
};

function renderBoardGame(){
  const size = (CFG.mode==='xo5'||CFG.mode==='gomoku')?5:(CFG.mode==='c4'?4:3);
  if(!board.length) board = Array(size*size).fill('');
  const winLen = size>=5?4:3;
  function checkWin(sym){
    const at=(r,c)=>(r>=0&&c>=0&&r<size&&c<size)?board[r*size+c]:'';
    for(let r=0;r<size;r++) for(let c=0;c<size;c++) for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
      let ok=true; for(let k=0;k<winLen;k++) if(at(r+dr*k,c+dc*k)!==sym){ok=false;break;}
      if(ok) return true;
    } return false;
  }
  arena.innerHTML = '<div class="grid" style="grid-template-columns:repeat('+size+',1fr)"></div>';
  const g = arena.firstChild;
  board.forEach((v,i)=>{
    const d=document.createElement('button'); d.className='cell'; d.textContent=v;
    d.style.color = v==='X'?'#38bdf8':'#fb7185';
    d.onclick=()=>{
      if(winner||v||(online&&turn!==role)) return;
      const sym = (turn==='h')?'X':'O';
      board[i]=sym; if(sdk) sdk.ui.vibrate(12);
      if(checkWin(sym)){ winner=turn; if(turn==='h')hs+=10; else gs+=10; }
      else if(board.every(Boolean)){ winner='d'; }
      else turn = turn==='h'?'g':'h';
      updateHud(); sync({state:{board}});
      if(winner) showEnd(winner===role); else renderBoardGame();
    };
    g.appendChild(d);
  });
}

function renderQuizGame(){
  const bank = QS[CFG.mode] || null;
  let qi = 0, myScore = role==='h'?hs:gs;
  function next(){
    let q, opts, ans;
    if(bank){ const item = bank[qi % bank.length]; q=item[0]; opts=item[1]; ans=item[2]; }
    else {
      const a=Math.floor(Math.random()*14)+2, b=Math.floor(Math.random()*12)+1;
      const sum=a+b; q=a+' + '+b+' = ؟';
      opts=[sum,sum+1,sum-2,sum+3].sort(()=>Math.random()-0.5); ans=opts.indexOf(sum);
    }
    arena.innerHTML = '<div style="font-size:12px;color:#a1a1aa">السؤال '+(qi+1)+' / 5</div><div style="font-size:22px;font-weight:900">'+q+'</div><div class="opts"></div>';
    const box=arena.lastChild;
    opts.forEach((o,idx)=>{
      const b=document.createElement('button'); b.className='opt'; b.textContent=o;
      b.onclick=()=>{
        if(idx===ans){ myScore+=10; if(role==='h')hs=myScore; else gs=myScore; if(sdk)sdk.ui.vibrate(12); }
        qi++; updateHud(); sync({});
        if(qi>=5){
          winner = hs>=gs?'h':'g';
          sync({}); showEnd(winner===role);
        } else next();
      };
      box.appendChild(b);
    });
  }
  next();
}

function renderRps(){
  arena.innerHTML = '<div style="font-size:15px;font-weight:800">اختر حركتك!</div><div style="display:flex;gap:10px"><button class="btn sec" style="font-size:28px" data-m="✊">✊</button><button class="btn sec" style="font-size:28px" data-m="✋">✋</button><button class="btn sec" style="font-size:28px" data-m="✌️">✌️</button></div>';
  arena.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const me=b.dataset.m, opts=['✊','✋','✌️'], opp=opts[Math.floor(Math.random()*3)];
    const win=(me==='✊'&&opp==='✌️')||(me==='✋'&&opp==='✊')||(me==='✌️'&&opp==='✋');
    if(me!==opp){ if(win){if(role==='h')hs+=10;else gs+=10;} else {if(role==='h')gs+=10;else hs+=10;} }
    updateHud(); sync({});
    if(hs>=30||gs>=30){ winner=hs>=gs?'h':'g'; sync({}); showEnd(winner===role); }
    else arena.insertAdjacentHTML('beforeend','<div style="font-size:13px;color:#fbbf24">أنت '+me+' × الخصم '+opp+'</div>');
  });
}

function renderReaction(){
  arena.innerHTML = '<button class="btn" id="rBtn" style="width:220px;height:120px;font-size:18px;background:#334155">انتظر اللون الأخضر...</button>';
  let ready=false, t0=0;
  setTimeout(()=>{
    const b=document.getElementById('rBtn'); if(!b) return;
    ready=true; t0=performance.now(); b.style.background='#22c55e'; b.textContent='اضغط الآن! ⚡';
  }, 1200+Math.random()*1800);
  document.getElementById('rBtn').onclick=()=>{
    if(!ready){ document.getElementById('rBtn').textContent='مبكر جداً!'; return; }
    const ms=Math.round(performance.now()-t0);
    const sc=Math.max(10,500-ms);
    if(role==='h')hs=sc; else gs=sc;
    updateHud(); sync({});
    arena.innerHTML='<div style="font-size:26px;font-weight:900;color:#4ade80">'+ms+' ms</div><div style="font-size:14px">النقاط: '+sc+'</div><button class="btn" onclick="startGame()">جولة أخرى</button>';
    if(sdk) sdk.score.submit(sc).catch(()=>{});
  };
}

function renderTap(){
  let left=10, cnt=0;
  arena.innerHTML='<div style="font-size:13px;color:#a1a1aa">الوقت: <b id="tm">10</b>ث</div><button class="btn" id="tp" style="width:180px;height:180px;border-radius:50%;font-size:28px">اضغط! 0</button>';
  const iv=setInterval(()=>{
    left--; const tm=document.getElementById('tm'); if(tm) tm.textContent=left;
    if(left<=0){ clearInterval(iv); if(role==='h')hs=cnt;else gs=cnt; updateHud(); sync({}); winner=hs>=gs?'h':'g'; showEnd(winner===role); }
  },1000);
  document.getElementById('tp').onclick=()=>{ cnt++; document.getElementById('tp').textContent='اضغط! '+cnt; if(sdk)sdk.ui.vibrate(8); };
}

function startGame(){
  board=[]; winner=null; turn='h';
  updateHud();
  if(['xo','xo5','c4','dots','gomoku','checkers','othello','battleship','nim','hex'].includes(CFG.mode)) renderBoardGame();
  else if(CFG.mode==='rps') renderRps();
  else if(CFG.mode==='reaction') renderReaction();
  else if(CFG.mode==='tap'||CFG.mode==='mole'||CFG.mode==='penalty') renderTap();
  else renderQuizGame();
}

function applyRemoteState(r){
  if(!r||typeof r!=='object') return;
  if(r.hostScore!==undefined) hs=r.hostScore; else if(r.host_score!==undefined) hs=r.host_score;
  if(r.guestScore!==undefined) gs=r.guestScore; else if(r.guest_score!==undefined) gs=r.guest_score;
  if(r.turn) turn=r.turn;
  if(r.winner!==undefined) winner=r.winner||null;
  let boardChanged = false;
  if(r.state&&Array.isArray(r.state.board)){
    if(r.state.board.join(',') !== board.join(',')){ board=r.state.board; boardChanged=true; }
  }
  updateHud();
  if(winner) showEnd(winner===role);
  else if(boardChanged && ['xo','xo5','c4','dots','gomoku','checkers','othello','battleship','nim','hex'].includes(CFG.mode)) renderBoardGame();
}
function poll(){
  clearInterval(pollT);
  sseOk = false;
  if(sse){ try{sse.close();}catch(_){} sse=null; }
  if(window.EventSource && code){
    try{
      sse = new EventSource(RTDB_URL+'/rooms/'+code+'.json');
      sse.onopen = function(){ sseOk = true; };
      sse.onerror = function(){ sseOk = false; };
      sse.addEventListener('put', function(ev){
        sseOk = true;
        try{ const d=JSON.parse(ev.data); if(d&&d.data) applyRemoteState(d.data); }catch(_){}
      });
      sse.addEventListener('patch', function(ev){
        sseOk = true;
        try{ const d=JSON.parse(ev.data); if(d&&d.data) applyRemoteState(d.data); }catch(_){}
      });
    }catch(_){}
  }
  pollT=setInterval(async()=>{
    if(!online||!code||sseOk) return;
    try{
      const d=await (await fetch('/api/pvp/room/'+code)).json();
      if(d&&d.room) applyRemoteState(d.room);
    }catch(_){}
  },3000);
}

document.getElementById('createBtn').onclick=async()=>{
  try{
    const d=await (await fetch('/api/pvp/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({gameId:CFG.id,playerId:pid})})).json();
    if(d&&d.code){ online=true; code=d.code; role='h'; document.getElementById('codeTxt').textContent=code; document.getElementById('roomBar').classList.remove('hidden'); document.getElementById('menu').classList.add('hidden'); startGame(); poll(); }
  }catch(_){}
};
document.getElementById('joinBtn').onclick=async()=>{
  const c=(document.getElementById('joinInp').value||'').trim().toUpperCase(); if(!c) return;
  try{
    const d=await (await fetch('/api/pvp/room/'+c+'/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId:pid})})).json();
    if(d&&d.ok){ online=true; code=c; role=d.role; document.getElementById('codeTxt').textContent=code; document.getElementById('roomBar').classList.remove('hidden'); document.getElementById('menu').classList.add('hidden'); startGame(); poll(); }
  }catch(_){}
};
document.getElementById('localBtn').onclick=()=>{ online=false; code=null; clearInterval(pollT); document.getElementById('roomBar').classList.add('hidden'); document.getElementById('menu').classList.add('hidden'); startGame(); };
document.getElementById('restartBtn').onclick=startGame;
document.getElementById('copyBtn').onclick=()=>{ if(navigator.clipboard) navigator.clipboard.writeText('تحدّاني في '+CFG.title+'! كود الغرفة: '+code+' — '+location.origin+'/play?game='+CFG.id); };
</script>
</body>
</html>`;
}
