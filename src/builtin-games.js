// Clean distinct built-in 1v1 Online Challenge Games & SVG covers
import { renderPvpGameHtml } from "./pvp-engine.js";
const DEFS = [
  {
    "id": "chess-online",
    "title_ar": "شطرنج 1v1 أونلاين",
    "title_en": "Chess 1v1 Online",
    "description_ar": "تحدَّ صديقك أونلاين بكود غرفة",
    "category": "strategy",
    "icon": "♟️",
    "c1": "#fbbf24",
    "c2": "#b45309",
    "mode": "chess"
  },
  {
    "id": "xo-online",
    "title_ar": "إكس أو 1v1 أونلاين",
    "title_en": "XO 1v1 Online",
    "description_ar": "تحدي إكس أو الكلاسيكي أونلاين",
    "category": "strategy",
    "icon": "❌",
    "c1": "#38bdf8",
    "c2": "#e11d48",
    "mode": "xo"
  },
  {
    "id": "math-duel",
    "title_ar": "سباق الحساب 1v1",
    "title_en": "Math Duel",
    "description_ar": "حل المسائل أسرع من خصمك",
    "category": "puzzle",
    "icon": "➕",
    "c1": "#2563eb",
    "c2": "#06b6d4",
    "mode": "math"
  },
  {
    "id": "rps-online",
    "title_ar": "حجر ورقة مقص 1v1",
    "title_en": "RPS Online",
    "description_ar": "التحدي السريع الكلاسيكي",
    "category": "arcade",
    "icon": "✊",
    "c1": "#f43f5e",
    "c2": "#fb923c",
    "mode": "rps"
  },
  {
    "id": "reaction-duel",
    "title_ar": "أسرع رد فعل 1v1",
    "title_en": "Reaction Duel",
    "description_ar": "اضغط فور ظهور الأخضر",
    "category": "action",
    "icon": "⚡",
    "c1": "#22c55e",
    "c2": "#eab308",
    "mode": "reaction"
  },
  {
    "id": "tap-duel",
    "title_ar": "سباق النقر 1v1",
    "title_en": "Tap Sprint 1v1",
    "description_ar": "من ينقر أسرع خلال 10 ثوانٍ؟",
    "category": "action",
    "icon": "👆",
    "c1": "#f97316",
    "c2": "#ef4444",
    "mode": "tap"
  }
];
const CHESS_HTML = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"UTF-8\" />\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no\" />\n<title>شطرنج 1v1 أونلاين — الكافي للألعاب</title>\n<script src=\"/play-sdk.js\"></script>\n<style>\n  *{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none}\n  html,body{width:100%;min-height:100%;background:#090b12;color:#f4f4f5;font-family:'Cairo',system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;gap:10px}\n  .top{width:min(420px,96vw);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}\n  .badge{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);padding:5px 12px;border-radius:999px;font-size:12.5px;font-weight:800}\n  .badge.turn{border-color:rgba(251,191,36,.5);color:#fbbf24}\n  .board{display:grid;grid-template-columns:repeat(8,1fr);width:min(420px,96vw);aspect-ratio:1;border:3px solid rgba(251,191,36,.45);border-radius:12px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.55)}\n  .sq{display:flex;align-items:center;justify-content:center;font-size:clamp(26px,7vw,42px);cursor:pointer;position:relative}\n  .sq.l{background:#e7d5b7;color:#111}\n  .sq.d{background:#8b6443;color:#111}\n  .sq.sel{box-shadow:inset 0 0 0 3px #fbbf24}\n  .sq.hint::after{content:'';width:28%;height:28%;border-radius:50%;background:rgba(34,197,94,.75);position:absolute}\n  .sq.cap{box-shadow:inset 0 0 0 3px #ef4444}\n  .pw{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 1px #000}\n  .pb{color:#111827;text-shadow:0 1px 2px rgba(255,255,255,.35)}\n  .controls{width:min(420px,96vw);display:flex;gap:8px;flex-wrap:wrap;justify-content:center}\n  .btn{border:none;cursor:pointer;font-family:inherit;padding:9px 16px;border-radius:11px;font-size:13.5px;font-weight:800;background:linear-gradient(135deg,#f59e0b,#d97706);color:#090b12}\n  .btn.sec{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);color:#fff}\n  .room-bar{width:min(420px,96vw);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;gap:8px}\n  .room-bar.hidden{display:none}\n  .overlay{position:fixed;inset:0;z-index:20;background:rgba(9,11,18,.9);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center}\n  .overlay.hidden{display:none}\n  .title{font-size:30px;font-weight:900;background:linear-gradient(135deg,#fde68a,#f59e0b);-webkit-background-clip:text;-webkit-text-fill-color:transparent}\n  .inp{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:9px 12px;color:#fff;font-family:inherit;font-size:14px;text-align:center;width:170px;letter-spacing:2px;text-transform:uppercase}\n  .msg{font-size:13px;color:#fbbf24;min-height:20px;font-weight:700}\n</style>\n</head>\n<body>\n<div class=\"top\">\n  <div class=\"badge turn\" id=\"turnBadge\">دور الأبيض</div>\n  <div class=\"badge\" id=\"modeBadge\">وضع: محلي</div>\n</div>\n<div class=\"room-bar hidden\" id=\"roomBar\">\n  <span>كود الغرفة: <strong id=\"roomCodeTxt\" style=\"color:#fbbf24;letter-spacing:2px\"></strong></span>\n  <button class=\"btn sec\" style=\"padding:5px 10px;font-size:12px\" id=\"copyBtn\">نسخ الدعوة</button>\n</div>\n<div class=\"board\" id=\"board\"></div>\n<div class=\"msg\" id=\"msg\"></div>\n<div class=\"controls\">\n  <button class=\"btn sec\" id=\"menuBtn\">القائمة</button>\n  <button class=\"btn sec\" id=\"resetBtn\">إعادة</button>\n</div>\n\n<div class=\"overlay\" id=\"menu\">\n  <div class=\"title\">♟️ شطرنج 1v1 أونلاين</div>\n  <div style=\"color:#a1a1aa;font-size:13.5px;max-width:300px\">تحدَّ صديقك عبر الإنترنت بكود غرفة، أو العب على نفس الجهاز!</div>\n  <button class=\"btn\" style=\"width:240px\" id=\"createOnlineBtn\">🌐 إنشاء غرفة أونلاين</button>\n  <div style=\"display:flex;gap:6px;align-items:center\">\n    <input class=\"inp\" id=\"joinCodeInp\" placeholder=\"كود الغرفة\" maxlength=\"8\" />\n    <button class=\"btn sec\" id=\"joinOnlineBtn\">انضمام</button>\n  </div>\n  <button class=\"btn sec\" style=\"width:240px\" id=\"localBtn\">🤝 لاعبان على نفس الجهاز</button>\n</div>\n\n<script>\nconst sdk = window.ElKafiPlaySDK || null;\nconst G = { P:'♙',R:'♖',N:'♘',B:'♗',Q:'♕',K:'♔', p:'♟',r:'♜',n:'♞',b:'♝',q:'♛',k:'♚' };\nconst isW = p => p && p === p.toUpperCase();\nconst isB = p => p && p === p.toLowerCase();\nconst same = (a,b) => (isW(a)&&isW(b))||(isB(a)&&isB(b));\nconst INIT = () => [\n  ['r','n','b','q','k','b','n','r'],\n  ['p','p','p','p','p','p','p','p'],\n  ['','','','','','','',''],\n  ['','','','','','','',''],\n  ['','','','','','','',''],\n  ['','','','','','','',''],\n  ['P','P','P','P','P','P','P','P'],\n  ['R','N','B','Q','K','B','N','R']\n];\n\nlet board = INIT(), turn = 'w', sel = null, hints = [], winner = null;\nlet online = false, roomCode = null, myColor = null, pollT = null;\nconst playerId = localStorage.getItem('ekg_chess_pid') || ('p_' + Math.random().toString(36).slice(2,10));\nlocalStorage.setItem('ekg_chess_pid', playerId);\n\nif (sdk) { sdk.game.loadingStart(); sdk.init().then(() => sdk.game.loadingFinished()); }\n\nfunction movesFor(r, c) {\n  const p = board[r][c]; if (!p) return [];\n  const t = p.toLowerCase(), w = isW(p), out = [];\n  const ok = (nr,nc) => nr>=0 && nr<8 && nc>=0 && nc<8;\n  const slide = dirs => {\n    for (const [dr,dc] of dirs) {\n      let nr=r+dr, nc=c+dc;\n      while (ok(nr,nc)) {\n        if (!board[nr][nc]) out.push([nr,nc]);\n        else { if (!same(p,board[nr][nc])) out.push([nr,nc]); break; }\n        nr+=dr; nc+=dc;\n      }\n    }\n  };\n  if (t==='p') {\n    const d = w ? -1 : 1, st = w ? 6 : 1;\n    if (ok(r+d,c) && !board[r+d][c]) {\n      out.push([r+d,c]);\n      if (r===st && !board[r+2*d][c]) out.push([r+2*d,c]);\n    }\n    for (const dc of [-1,1]) if (ok(r+d,c+dc) && board[r+d][c+dc] && !same(p,board[r+d][c+dc])) out.push([r+d,c+dc]);\n  } else if (t==='n') {\n    for (const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {\n      const nr=r+dr, nc=c+dc;\n      if (ok(nr,nc) && !same(p,board[nr][nc])) out.push([nr,nc]);\n    }\n  } else if (t==='b') slide([[-1,-1],[-1,1],[1,-1],[1,1]]);\n  else if (t==='r') slide([[-1,0],[1,0],[0,-1],[0,1]]);\n  else if (t==='q') slide([[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);\n  else if (t==='k') {\n    for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {\n      if (!dr&&!dc) continue;\n      const nr=r+dr, nc=c+dc;\n      if (ok(nr,nc) && !same(p,board[nr][nc])) out.push([nr,nc]);\n    }\n  }\n  return out;\n}\n\nfunction render() {\n  const b = document.getElementById('board'); b.innerHTML = '';\n  for (let r=0;r<8;r++) for (let c=0;c<8;c++) {\n    const p = board[r][c];\n    const sq = document.createElement('div');\n    sq.className = 'sq ' + ((r+c)%2===0?'l':'d');\n    if (sel && sel[0]===r && sel[1]===c) sq.classList.add('sel');\n    if (hints.some(h=>h[0]===r&&h[1]===c)) sq.classList.add(p?'cap':'hint');\n    if (p) {\n      const sp = document.createElement('span');\n      sp.className = isW(p)?'pw':'pb'; sp.textContent = G[p];\n      sq.appendChild(sp);\n    }\n    sq.onclick = () => clickSq(r, c);\n    b.appendChild(sq);\n  }\n  document.getElementById('turnBadge').textContent = winner\n    ? (winner==='w'?'🏆 فاز الأبيض!':'🏆 فاز الأسود!')\n    : (turn==='w'?'دور الأبيض ♔':'دور الأسود ♚');\n  document.getElementById('modeBadge').textContent = online\n    ? ('أونلاين • أنت: ' + (myColor==='w'?'الأبيض':'الأسود'))\n    : 'وضع: محلي';\n}\n\nasync function clickSq(r, c) {\n  if (winner) return;\n  if (online && turn !== myColor) { document.getElementById('msg').textContent = 'انتظر دور الخصم...'; return; }\n  const p = board[r][c];\n  if (sel && hints.some(h=>h[0]===r&&h[1]===c)) {\n    const [sr, sc] = sel;\n    const moving = board[sr][sc];\n    const captured = board[r][c];\n    board[r][c] = moving; board[sr][sc] = '';\n    if (moving==='P' && r===0) board[r][c]='Q';\n    if (moving==='p' && r===7) board[r][c]='q';\n    if (captured && captured.toLowerCase()==='k') winner = turn;\n    turn = turn==='w'?'b':'w'; sel=null; hints=[];\n    document.getElementById('msg').textContent = '';\n    if (sdk) sdk.ui.vibrate(15);\n    render();\n    if (winner && sdk) { sdk.game.happyTime(1); sdk.score.submit(100).catch(()=>{}); }\n    if (online && roomCode) {\n      await fetch('/api/chess/room/' + roomCode + '/move', {\n        method:'POST', headers:{'Content-Type':'application/json'},\n        body: JSON.stringify({ board, turn, winner })\n      }).catch(()=>{});\n    }\n    return;\n  }\n  if (p && ((turn==='w'&&isW(p))||(turn==='b'&&isB(p)))) {\n    sel=[r,c]; hints=movesFor(r,c);\n  } else { sel=null; hints=[]; }\n  render();\n}\n\nfunction startPolling() {\n  clearInterval(pollT);\n  pollT = setInterval(async () => {\n    if (!online || !roomCode) return;\n    try {\n      const res = await fetch('/api/chess/room/' + roomCode);\n      const d = await res.json();\n      if (d && d.room && Array.isArray(d.room.board) && d.room.board.length===8) {\n        board = d.room.board; turn = d.room.turn; winner = d.room.winner;\n        render();\n      }\n    } catch(_){}\n  }, 1500);\n}\n\ndocument.getElementById('createOnlineBtn').onclick = async () => {\n  board = INIT(); turn='w'; winner=null; sel=null; hints=[];\n  try {\n    const res = await fetch('/api/chess/room', {\n      method:'POST', headers:{'Content-Type':'application/json'},\n      body: JSON.stringify({ playerId, board })\n    });\n    const d = await res.json();\n    if (d && d.code) {\n      online=true; roomCode=d.code; myColor='w';\n      document.getElementById('roomCodeTxt').textContent = roomCode;\n      document.getElementById('roomBar').classList.remove('hidden');\n      document.getElementById('menu').classList.add('hidden');\n      if (sdk) sdk.game.gameplayStart();\n      render(); startPolling();\n    }\n  } catch(_) { document.getElementById('msg').textContent='تعذّر إنشاء الغرفة'; }\n};\n\ndocument.getElementById('joinOnlineBtn').onclick = async () => {\n  const code = (document.getElementById('joinCodeInp').value||'').trim().toUpperCase();\n  if (!code) return;\n  try {\n    const res = await fetch('/api/chess/room/' + code + '/join', {\n      method:'POST', headers:{'Content-Type':'application/json'},\n      body: JSON.stringify({ playerId })\n    });\n    const d = await res.json();\n    if (d && d.ok) {\n      online=true; roomCode=code; myColor=d.color;\n      board = JSON.parse(d.room.board_json||'[]'); if (!board.length) board = INIT();\n      turn = d.room.turn || 'w'; winner = d.room.winner || null;\n      document.getElementById('roomCodeTxt').textContent = roomCode;\n      document.getElementById('roomBar').classList.remove('hidden');\n      document.getElementById('menu').classList.add('hidden');\n      if (sdk) sdk.game.gameplayStart();\n      render(); startPolling();\n    } else alert((d && d.error && d.error.message) || 'تعذّر الانضمام للغرفة');\n  } catch(_) { alert('تعذّر الاتصال'); }\n};\n\ndocument.getElementById('localBtn').onclick = () => {\n  online=false; roomCode=null; clearInterval(pollT);\n  board=INIT(); turn='w'; winner=null; sel=null; hints=[];\n  document.getElementById('roomBar').classList.add('hidden');\n  document.getElementById('menu').classList.add('hidden');\n  if (sdk) sdk.game.gameplayStart();\n  render();\n};\n\ndocument.getElementById('menuBtn').onclick = () => document.getElementById('menu').classList.remove('hidden');\ndocument.getElementById('resetBtn').onclick = async () => {\n  board=INIT(); turn='w'; winner=null; sel=null; hints=[]; render();\n  if (online && roomCode) {\n    await fetch('/api/chess/room/' + roomCode + '/move', {\n      method:'POST', headers:{'Content-Type':'application/json'},\n      body: JSON.stringify({ board, turn:'w', winner:null })\n    }).catch(()=>{});\n  }\n};\ndocument.getElementById('copyBtn').onclick = () => {\n  const txt = 'تحدّاني في الشطرنج 1v1 على الكافي للألعاب! كود الغرفة: ' + roomCode + ' — ' + location.origin + '/play?game=chess-online';\n  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(()=>{ document.getElementById('msg').textContent='تم نسخ كود الدعوة! ✅'; });\n};\nrender();\n</script>\n</body>\n</html>\n";
export const BUILTIN_GAMES = [
  {
    "id": "chess-online",
    "slug": "chess-online",
    "title_ar": "شطرنج 1v1 أونلاين",
    "title_en": "Chess 1v1 Online",
    "description_ar": "تحدَّ صديقك أونلاين بكود غرفة",
    "category": "strategy",
    "orientation": "portrait",
    "thumbnail_url": "/cover/chess-online.svg",
    "plays_count": 0,
    "avg_rating": 5,
    "ratings_count": 0,
    "developer_name": "الكافي للألعاب",
    "is_fav": 0,
    "is_builtin": 1
  },
  {
    "id": "xo-online",
    "slug": "xo-online",
    "title_ar": "إكس أو 1v1 أونلاين",
    "title_en": "XO 1v1 Online",
    "description_ar": "تحدي إكس أو الكلاسيكي أونلاين",
    "category": "strategy",
    "orientation": "portrait",
    "thumbnail_url": "/cover/xo-online.svg",
    "plays_count": 0,
    "avg_rating": 5,
    "ratings_count": 0,
    "developer_name": "الكافي للألعاب",
    "is_fav": 0,
    "is_builtin": 1
  },
  {
    "id": "math-duel",
    "slug": "math-duel",
    "title_ar": "سباق الحساب 1v1",
    "title_en": "Math Duel",
    "description_ar": "حل المسائل أسرع من خصمك",
    "category": "puzzle",
    "orientation": "portrait",
    "thumbnail_url": "/cover/math-duel.svg",
    "plays_count": 0,
    "avg_rating": 5,
    "ratings_count": 0,
    "developer_name": "الكافي للألعاب",
    "is_fav": 0,
    "is_builtin": 1
  },
  {
    "id": "rps-online",
    "slug": "rps-online",
    "title_ar": "حجر ورقة مقص 1v1",
    "title_en": "RPS Online",
    "description_ar": "التحدي السريع الكلاسيكي",
    "category": "arcade",
    "orientation": "portrait",
    "thumbnail_url": "/cover/rps-online.svg",
    "plays_count": 0,
    "avg_rating": 5,
    "ratings_count": 0,
    "developer_name": "الكافي للألعاب",
    "is_fav": 0,
    "is_builtin": 1
  },
  {
    "id": "reaction-duel",
    "slug": "reaction-duel",
    "title_ar": "أسرع رد فعل 1v1",
    "title_en": "Reaction Duel",
    "description_ar": "اضغط فور ظهور الأخضر",
    "category": "action",
    "orientation": "portrait",
    "thumbnail_url": "/cover/reaction-duel.svg",
    "plays_count": 0,
    "avg_rating": 5,
    "ratings_count": 0,
    "developer_name": "الكافي للألعاب",
    "is_fav": 0,
    "is_builtin": 1
  },
  {
    "id": "tap-duel",
    "slug": "tap-duel",
    "title_ar": "سباق النقر 1v1",
    "title_en": "Tap Sprint 1v1",
    "description_ar": "من ينقر أسرع خلال 10 ثوانٍ؟",
    "category": "action",
    "orientation": "portrait",
    "thumbnail_url": "/cover/tap-duel.svg",
    "plays_count": 0,
    "avg_rating": 5,
    "ratings_count": 0,
    "developer_name": "الكافي للألعاب",
    "is_fav": 0,
    "is_builtin": 1
  }
];
const COVERS = {"chess-online":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 360\">\n  <defs>\n    <linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0b0d17\"/><stop offset=\"100%\" stop-color=\"#14182a\"/></linearGradient>\n    <linearGradient id=\"ac\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fbbf24\"/><stop offset=\"100%\" stop-color=\"#b45309\"/></linearGradient>\n    <radialGradient id=\"glow\" cx=\"50%\" cy=\"42%\" r=\"55%\"><stop offset=\"0%\" stop-color=\"#fbbf24\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"#fbbf24\" stop-opacity=\"0\"/></radialGradient>\n  </defs>\n  <rect width=\"640\" height=\"360\" fill=\"url(#bg)\"/>\n  <rect width=\"640\" height=\"360\" fill=\"url(#glow)\"/>\n  <rect x=\"24\" y=\"24\" width=\"592\" height=\"312\" rx=\"28\" fill=\"none\" stroke=\"url(#ac)\" stroke-opacity=\"0.5\" stroke-width=\"3\"/>\n  <rect x=\"480\" y=\"42\" width=\"114\" height=\"32\" rx=\"16\" fill=\"url(#ac)\"/>\n  <text x=\"537\" y=\"63\" font-family=\"Cairo,Arial,sans-serif\" font-size=\"16\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">1v1 أونلاين</text>\n  <text x=\"320\" y=\"165\" font-size=\"104\" text-anchor=\"middle\" dominant-baseline=\"middle\">♟️</text>\n  <text x=\"320\" y=\"268\" font-family=\"Cairo,Segoe UI,Arial,sans-serif\" font-size=\"38\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">شطرنج 1v1 أونلاين</text>\n  <rect x=\"230\" y=\"294\" width=\"180\" height=\"6\" rx=\"3\" fill=\"url(#ac)\"/>\n</svg>","xo-online":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 360\">\n  <defs>\n    <linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0b0d17\"/><stop offset=\"100%\" stop-color=\"#14182a\"/></linearGradient>\n    <linearGradient id=\"ac\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#38bdf8\"/><stop offset=\"100%\" stop-color=\"#e11d48\"/></linearGradient>\n    <radialGradient id=\"glow\" cx=\"50%\" cy=\"42%\" r=\"55%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/></radialGradient>\n  </defs>\n  <rect width=\"640\" height=\"360\" fill=\"url(#bg)\"/>\n  <rect width=\"640\" height=\"360\" fill=\"url(#glow)\"/>\n  <rect x=\"24\" y=\"24\" width=\"592\" height=\"312\" rx=\"28\" fill=\"none\" stroke=\"url(#ac)\" stroke-opacity=\"0.5\" stroke-width=\"3\"/>\n  <rect x=\"480\" y=\"42\" width=\"114\" height=\"32\" rx=\"16\" fill=\"url(#ac)\"/>\n  <text x=\"537\" y=\"63\" font-family=\"Cairo,Arial,sans-serif\" font-size=\"16\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">1v1 أونلاين</text>\n  <text x=\"320\" y=\"165\" font-size=\"104\" text-anchor=\"middle\" dominant-baseline=\"middle\">❌</text>\n  <text x=\"320\" y=\"268\" font-family=\"Cairo,Segoe UI,Arial,sans-serif\" font-size=\"38\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">إكس أو 1v1 أونلاين</text>\n  <rect x=\"230\" y=\"294\" width=\"180\" height=\"6\" rx=\"3\" fill=\"url(#ac)\"/>\n</svg>","math-duel":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 360\">\n  <defs>\n    <linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0b0d17\"/><stop offset=\"100%\" stop-color=\"#14182a\"/></linearGradient>\n    <linearGradient id=\"ac\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#2563eb\"/><stop offset=\"100%\" stop-color=\"#06b6d4\"/></linearGradient>\n    <radialGradient id=\"glow\" cx=\"50%\" cy=\"42%\" r=\"55%\"><stop offset=\"0%\" stop-color=\"#2563eb\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"#2563eb\" stop-opacity=\"0\"/></radialGradient>\n  </defs>\n  <rect width=\"640\" height=\"360\" fill=\"url(#bg)\"/>\n  <rect width=\"640\" height=\"360\" fill=\"url(#glow)\"/>\n  <rect x=\"24\" y=\"24\" width=\"592\" height=\"312\" rx=\"28\" fill=\"none\" stroke=\"url(#ac)\" stroke-opacity=\"0.5\" stroke-width=\"3\"/>\n  <rect x=\"480\" y=\"42\" width=\"114\" height=\"32\" rx=\"16\" fill=\"url(#ac)\"/>\n  <text x=\"537\" y=\"63\" font-family=\"Cairo,Arial,sans-serif\" font-size=\"16\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">1v1 أونلاين</text>\n  <text x=\"320\" y=\"165\" font-size=\"104\" text-anchor=\"middle\" dominant-baseline=\"middle\">➕</text>\n  <text x=\"320\" y=\"268\" font-family=\"Cairo,Segoe UI,Arial,sans-serif\" font-size=\"38\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">سباق الحساب 1v1</text>\n  <rect x=\"230\" y=\"294\" width=\"180\" height=\"6\" rx=\"3\" fill=\"url(#ac)\"/>\n</svg>","rps-online":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 360\">\n  <defs>\n    <linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0b0d17\"/><stop offset=\"100%\" stop-color=\"#14182a\"/></linearGradient>\n    <linearGradient id=\"ac\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f43f5e\"/><stop offset=\"100%\" stop-color=\"#fb923c\"/></linearGradient>\n    <radialGradient id=\"glow\" cx=\"50%\" cy=\"42%\" r=\"55%\"><stop offset=\"0%\" stop-color=\"#f43f5e\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"#f43f5e\" stop-opacity=\"0\"/></radialGradient>\n  </defs>\n  <rect width=\"640\" height=\"360\" fill=\"url(#bg)\"/>\n  <rect width=\"640\" height=\"360\" fill=\"url(#glow)\"/>\n  <rect x=\"24\" y=\"24\" width=\"592\" height=\"312\" rx=\"28\" fill=\"none\" stroke=\"url(#ac)\" stroke-opacity=\"0.5\" stroke-width=\"3\"/>\n  <rect x=\"480\" y=\"42\" width=\"114\" height=\"32\" rx=\"16\" fill=\"url(#ac)\"/>\n  <text x=\"537\" y=\"63\" font-family=\"Cairo,Arial,sans-serif\" font-size=\"16\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">1v1 أونلاين</text>\n  <text x=\"320\" y=\"165\" font-size=\"104\" text-anchor=\"middle\" dominant-baseline=\"middle\">✊</text>\n  <text x=\"320\" y=\"268\" font-family=\"Cairo,Segoe UI,Arial,sans-serif\" font-size=\"38\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">حجر ورقة مقص 1v1</text>\n  <rect x=\"230\" y=\"294\" width=\"180\" height=\"6\" rx=\"3\" fill=\"url(#ac)\"/>\n</svg>","reaction-duel":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 360\">\n  <defs>\n    <linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0b0d17\"/><stop offset=\"100%\" stop-color=\"#14182a\"/></linearGradient>\n    <linearGradient id=\"ac\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#22c55e\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient>\n    <radialGradient id=\"glow\" cx=\"50%\" cy=\"42%\" r=\"55%\"><stop offset=\"0%\" stop-color=\"#22c55e\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"#22c55e\" stop-opacity=\"0\"/></radialGradient>\n  </defs>\n  <rect width=\"640\" height=\"360\" fill=\"url(#bg)\"/>\n  <rect width=\"640\" height=\"360\" fill=\"url(#glow)\"/>\n  <rect x=\"24\" y=\"24\" width=\"592\" height=\"312\" rx=\"28\" fill=\"none\" stroke=\"url(#ac)\" stroke-opacity=\"0.5\" stroke-width=\"3\"/>\n  <rect x=\"480\" y=\"42\" width=\"114\" height=\"32\" rx=\"16\" fill=\"url(#ac)\"/>\n  <text x=\"537\" y=\"63\" font-family=\"Cairo,Arial,sans-serif\" font-size=\"16\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">1v1 أونلاين</text>\n  <text x=\"320\" y=\"165\" font-size=\"104\" text-anchor=\"middle\" dominant-baseline=\"middle\">⚡</text>\n  <text x=\"320\" y=\"268\" font-family=\"Cairo,Segoe UI,Arial,sans-serif\" font-size=\"38\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">أسرع رد فعل 1v1</text>\n  <rect x=\"230\" y=\"294\" width=\"180\" height=\"6\" rx=\"3\" fill=\"url(#ac)\"/>\n</svg>","tap-duel":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 360\">\n  <defs>\n    <linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#0b0d17\"/><stop offset=\"100%\" stop-color=\"#14182a\"/></linearGradient>\n    <linearGradient id=\"ac\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f97316\"/><stop offset=\"100%\" stop-color=\"#ef4444\"/></linearGradient>\n    <radialGradient id=\"glow\" cx=\"50%\" cy=\"42%\" r=\"55%\"><stop offset=\"0%\" stop-color=\"#f97316\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"#f97316\" stop-opacity=\"0\"/></radialGradient>\n  </defs>\n  <rect width=\"640\" height=\"360\" fill=\"url(#bg)\"/>\n  <rect width=\"640\" height=\"360\" fill=\"url(#glow)\"/>\n  <rect x=\"24\" y=\"24\" width=\"592\" height=\"312\" rx=\"28\" fill=\"none\" stroke=\"url(#ac)\" stroke-opacity=\"0.5\" stroke-width=\"3\"/>\n  <rect x=\"480\" y=\"42\" width=\"114\" height=\"32\" rx=\"16\" fill=\"url(#ac)\"/>\n  <text x=\"537\" y=\"63\" font-family=\"Cairo,Arial,sans-serif\" font-size=\"16\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">1v1 أونلاين</text>\n  <text x=\"320\" y=\"165\" font-size=\"104\" text-anchor=\"middle\" dominant-baseline=\"middle\">👆</text>\n  <text x=\"320\" y=\"268\" font-family=\"Cairo,Segoe UI,Arial,sans-serif\" font-size=\"38\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\">سباق النقر 1v1</text>\n  <rect x=\"230\" y=\"294\" width=\"180\" height=\"6\" rx=\"3\" fill=\"url(#ac)\"/>\n</svg>"};
export function getBuiltinGame(id) {
  return BUILTIN_GAMES.find(g => g.id === id || g.slug === id) || null;
}
export function getBuiltinGameHtml(id) {
  if (id === "chess-online") return CHESS_HTML;
  const meta = DEFS.find(d => d.id === id);
  return meta ? renderPvpGameHtml(meta) : null;
}
export function getBuiltinCoverSvg(id) {
  return COVERS[id] || null;
}
