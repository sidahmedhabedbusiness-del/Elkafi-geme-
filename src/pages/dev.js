// src/pages/dev.js — Studio Developer Console (Uploads, Cover, Descriptions, Earnings, Payouts)
import { renderLayout } from '../layout.js';

export function renderDevPage() {
  const body = `
    <style>
      .drop-zone {
        border: 1.5px dashed var(--border-strong); border-radius: 16px;
        padding: 18px; text-align: center; background: var(--surface-2);
        cursor: pointer; transition: border-color .2s, background .2s, transform .2s var(--spring);
      }
      .drop-zone:hover { border-color: var(--accent); transform: translateY(-1px); }
      .cover-preview {
        width: 100%; max-height: 150px; object-fit: cover; border-radius: 12px;
        margin-top: 10px; border: 1px solid var(--border);
      }
      .prog-wrap { height: 6px; border-radius: 999px; background: var(--surface-2); overflow: hidden; margin-top: 8px; }
      .prog-bar { height: 100%; width: 0%; background: linear-gradient(90deg, var(--accent), var(--accent-2)); transition: width .25s; }
      .sub-tabs { display: flex; gap: 8px; overflow-x: auto; margin-bottom: 16px; }
      .sub-tab {
        border: 1px solid var(--border); background: var(--surface); color: var(--muted);
        padding: 8px 14px; border-radius: 12px; font-family: inherit; font-weight: 700; font-size: 13px;
        cursor: pointer; white-space: nowrap; transition: all .22s var(--spring);
      }
      .sub-tab.active { background: var(--accent); color: #0b0c0e; border-color: transparent; }
      .earn-row {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
        gap: 8px; padding: 12px 0; border-bottom: 1px solid var(--border);
      }
      .game-row {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
        gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--border);
      }
      .mini-thumb {
        width: 56px; height: 56px; border-radius: 12px; object-fit: cover;
        background: var(--surface-2); border: 1px solid var(--border); flex-shrink: 0;
      }
    </style>

    <div id="devGate" class="card reveal d1 hidden" style="max-width:520px;margin:20px auto;text-align:center">
      <h2 style="font-size:19px;font-weight:900;margin-bottom:8px">بوابة المطورين</h2>
      <p style="color:var(--muted);font-size:14px;margin-bottom:16px">هذه اللوحة للمطورين المعتمدين فقط. يمكنك إرسال طلب مطور من صفحة حسابك.</p>
      <a class="btn btn-primary" href="/account">الانتقال إلى الحساب</a>
    </div>

    <div id="devApp" class="hidden">
      <div class="kpi-grid reveal d1" id="devKpis"></div>

      <div class="sub-tabs reveal d2">
        <button class="sub-tab active" data-pane="games">ألعابي</button>
        <button class="sub-tab" data-pane="create">إضافة لعبة / رفع ملفات</button>
        <button class="sub-tab" data-pane="earnings">الأرباح والسحب</button>
      </div>

      <!-- Pane 1: My Games -->
      <section class="card reveal d3" id="pane-games">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h2 style="font-size:17px;font-weight:900">ألعابي وحالة المراجعة</h2>
          <button class="btn btn-primary btn-sm" id="jumpCreate">+ لعبة جديدة</button>
        </div>
        <div id="devList" style="color:var(--muted);font-size:13px">جاري التحميل...</div>
      </section>

      <!-- Pane 2: Create + Upload Cover + Upload Game File -->
      <section class="card reveal d3 hidden" id="pane-create">
        <h2 style="font-size:17px;font-weight:900;margin-bottom:14px">بيانات اللعبة، الغلاف، والملفات</h2>
        <div class="grid-2">
          <div class="field"><label>الاسم بالعربية</label><input class="input" id="tAr" placeholder="مثال: سباق النجوم" /></div>
          <div class="field"><label>الاسم بالإنجليزية</label><input class="input" id="tEn" placeholder="StarPulse Rush" /></div>
          <div class="field"><label>المعرّف (Slug)</label><input class="input" id="slug" placeholder="starpulse-rush" /></div>
          <div class="field"><label>الفئة</label><select id="cat"><option value="arcade">أركيد</option><option value="action">أكشن</option><option value="puzzle">ألغاز</option><option value="racing">سباق</option><option value="strategy">استراتيجية</option></select></div>
          <div class="field"><label>اتجاه الشاشة</label><select id="orient"><option value="any">متجاوب (الكل)</option><option value="portrait">عمودي (هاتف)</option><option value="landscape">أفقي</option></select></div>
          <div class="field"><label>رقم الإصدار</label><input class="input" id="verTag" value="1.0.0" /></div>
        </div>
        <div class="field"><label>الوصف بالعربية</label><textarea id="descAr" rows="3" placeholder="اكتب وصفاً واضحاً لطريقة اللعب والمميزات..."></textarea></div>
        <div class="field"><label>الوصف بالإنجليزية (اختياري)</label><textarea id="descEn" rows="2" placeholder="Describe gameplay, controls, and highlights..."></textarea></div>

        <div class="grid-2" style="margin-bottom:14px">
          <div class="field">
            <label>صورة الغلاف (PNG / JPG / WebP — حد 4MB)</label>
            <label class="drop-zone">
              <input type="file" id="coverFile" accept="image/png,image/jpeg,image/webp" hidden />
              <div style="font-weight:700;font-size:13px">اضغط لاختيار صورة الغلاف</div>
              <div style="font-size:11px;color:var(--muted)" id="coverName">لم يتم اختيار صورة</div>
              <img id="coverPreview" class="cover-preview hidden" alt="" />
            </label>
          </div>
          <div class="field">
            <label>ملف اللعبة (index.html أو أصول JS/CSS/WASM/ZIP)</label>
            <label class="drop-zone">
              <input type="file" id="gameFile" accept=".html,.js,.css,.wasm,.png,.jpg,.webp,.mp3,.ogg,.json,.zip" multiple hidden />
              <div style="font-weight:700;font-size:13px">اضغط لرفع ملفات اللعبة</div>
              <div style="font-size:11px;color:var(--muted)" id="gameFileName">يدعم الرفع المتعدد من الهاتف</div>
              <div class="prog-wrap"><div class="prog-bar" id="uploadProg"></div></div>
            </label>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <button class="btn btn-primary" id="saveAllBtn">حفظ اللعبة ورفع الملفات</button>
          <button class="btn btn-ok hidden" id="submitAfterUpload">إرسال للمراجعة اليدوية</button>
        </div>
        <div id="uploadHint" style="font-size:12px;color:var(--muted);margin-top:10px"></div>
      </section>

      <!-- Pane 3: Earnings & Payouts -->
      <section class="card reveal d3 hidden" id="pane-earnings">
        <div class="kpi-grid" id="earnKpis"></div>
        <h2 style="font-size:16px;font-weight:900;margin:12px 0">الأرباح حسب كل لعبة</h2>
        <div id="earnByGame" style="color:var(--muted);font-size:13px;margin-bottom:18px">جاري التحميل...</div>

        <h2 style="font-size:16px;font-weight:900;margin-bottom:10px">طلب سحب أرباح</h2>
        <div class="grid-2">
          <div class="field"><label>المبلغ ($ USD)</label><input class="input" id="payAmt" type="number" step="0.01" min="1" placeholder="10.00" /></div>
          <div class="field"><label>وسيلة الدفع</label><select id="payMethod"><option value="bankily">Bankily (موريتانيا)</option><option value="sedad">Sedad (موريتانيا)</option><option value="masrvi">Masrvi (موريتانيا)</option><option value="paypal">PayPal</option><option value="wise">Wise / تحويل بنكي</option></select></div>
          <div class="field"><label>رقم الحساب / الهاتف / البريد</label><input class="input" id="payDest" placeholder="مثال: +222XXXXXXXX أو email" /></div>
        </div>
        <button class="btn btn-primary" id="reqPayoutBtn">إرسال طلب السحب</button>
        <div id="payoutHistory" style="margin-top:16px;font-size:12px;color:var(--muted)"></div>
      </section>
    </div>
    <div class="hidden" id="devPrevModal" style="position:fixed;inset:0;z-index:90;background:#050608;display:flex;flex-direction:column">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:var(--surface);border-bottom:1px solid var(--border)">
        <strong id="devPrevTitle">معاينة اللعبة</strong>
        <button class="btn btn-danger btn-sm" id="devPrevClose">إغلاق</button>
      </div>
      <iframe id="devPrevFrame" style="flex:1;width:100%;border:0;background:#000" allow="fullscreen; autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
    </div>
  `;

  const script = `
    (async function () {
      const $ = (id) => document.getElementById(id);
      const user = await window.ekgAuthReady;
      if (!user || (user.role !== 'dev' && !user.isAdmin)) {
        $('devGate').classList.remove('hidden');
        return;
      }
      $('devApp').classList.remove('hidden');

      let lastCreatedGameId = '';
      let lastCreatedVersionId = '';
      let devGamesCache = [];

      function esc(s) {
        return String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      }

      function showPane(name) {
        ['games', 'create', 'earnings'].forEach((p) => {
          $('pane-' + p).classList.toggle('hidden', p !== name);
        });
        document.querySelectorAll('.sub-tab').forEach((b) => b.classList.toggle('active', b.dataset.pane === name));
        if (name === 'earnings') loadEarnings();
      }
      document.querySelectorAll('.sub-tab').forEach((b) => b.onclick = () => showPane(b.dataset.pane));
      $('jumpCreate').onclick = () => {
        lastCreatedGameId = '';
        lastCreatedVersionId = '';
        $('tAr').value = ''; $('tEn').value = ''; $('slug').value = '';
        $('descAr').value = ''; $('descEn').value = '';
        $('slug').disabled = false;
        $('coverPreview').classList.add('hidden');
        $('coverName').textContent = 'لم يتم اختيار صورة';
        $('gameFileName').textContent = 'يدعم الرفع المتعدد من الهاتف';
        $('uploadHint').textContent = '';
        $('uploadProg').style.width = '0%';
        $('submitAfterUpload').classList.add('hidden');
        showPane('create');
      };
      $('devPrevClose').onclick = () => { $('devPrevFrame').src = 'about:blank'; $('devPrevModal').classList.add('hidden'); };

      $('tEn').oninput = function () {
        if (!$('slug').dataset.touched) {
          $('slug').value = this.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        }
      };
      $('slug').oninput = function () { this.dataset.touched = '1'; };

      $('coverFile').onchange = function () {
        const f = this.files[0];
        if (!f) return;
        $('coverName').textContent = f.name + ' (' + Math.round(f.size / 1024) + ' KB)';
        const url = URL.createObjectURL(f);
        $('coverPreview').src = url;
        $('coverPreview').classList.remove('hidden');
      };

      $('gameFile').onchange = function () {
        const files = [...this.files];
        if (!files.length) return;
        const totalKb = Math.round(files.reduce((a, f) => a + f.size, 0) / 1024);
        $('gameFileName').textContent = files.length + ' ملف (' + totalKb + ' KB)';
      };

      const STATUS_MAP = {
        draft: ['مسودة', ''],
        pending_review: ['قيد المراجعة', 'warn'],
        changes_requested: ['تحتاج تعديل', 'warn'],
        live: ['منشورة', 'ok'],
        rejected: ['مرفوضة', 'danger'],
        suspended: ['موقوفة', 'danger']
      };

      async function loadGames() {
        const d = await window.ekgApi('/api/dev/games');
        const list = d.games || [];
        devGamesCache = list;
        $('devKpis').innerHTML =
          '<div class="kpi"><div class="val">' + list.length + '</div><div class="lbl">إجمالي الألعاب</div></div>' +
          '<div class="kpi"><div class="val">' + list.filter(g => g.status === 'live').length + '</div><div class="lbl">منشورة</div></div>' +
          '<div class="kpi"><div class="val">' + list.filter(g => g.status === 'pending_review').length + '</div><div class="lbl">بانتظار المراجعة</div></div>' +
          '<div class="kpi"><div class="val">' + list.reduce((a, g) => a + (g.plays_count || 0), 0) + '</div><div class="lbl">إجمالي الجلسات</div></div>';
        $('devList').innerHTML = list.length ? list.map(g => {
          const st = STATUS_MAP[g.status] || [g.status, ''];
          const img = g.thumbnail_url ? '<img class="mini-thumb" src="' + esc(g.thumbnail_url) + '" alt="">' : '<div class="mini-thumb"></div>';
          return '<div class="game-row">'
            + '<div style="display:flex;align-items:center;gap:12px">' + img
            + '<div><strong>' + esc(g.title_ar) + '</strong> <span class="chip ' + st[1] + '">' + st[0] + '</span>'
            + '<div style="font-size:12px;color:var(--muted)">' + esc(g.slug) + ' • ' + (g.plays_count || 0) + ' جلسة</div></div></div>'
            + '<div style="display:flex;flex-wrap:wrap;gap:6px">'
            + '<button class="btn btn-sm" onclick="editGame(\\'' + g.id + '\\')">تعديل</button>'
            + '<button class="btn btn-sm" onclick="previewDevGame(\\'' + g.id + '\\')">تجربة</button>'
            + '<button class="btn btn-primary btn-sm" onclick="submitReview(\\'' + g.id + '\\')">إرسال</button>'
            + (g.status !== 'live' ? '<button class="btn btn-danger btn-sm" onclick="deleteGame(\\'' + g.id + '\\')">حذف</button>' : '')
            + '</div>'
            + (g.last_feedback ? '<div style="width:100%;font-size:12px;color:var(--warn);margin-top:6px">ملاحظة الإدارة: ' + esc(g.last_feedback) + '</div>' : '')
            + '</div>';
        }).join('') : 'لا توجد لديك ألعاب بعد.';
      }

      $('saveAllBtn').onclick = async () => {
        try {
          async function uploadWithRetry(url, makeFormData, label) {
            let lastErr = null;
            for (let attempt = 1; attempt <= 3; attempt++) {
              try {
                const r = await fetch(url, { method: 'POST', body: makeFormData(), credentials: 'include' });
                const data = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error((data.error && data.error.message) || ('HTTP ' + r.status));
                return data;
              } catch (e) {
                lastErr = e;
                if (attempt < 3) {
                  $('uploadHint').textContent = 'إعادة محاولة ' + label + ' (' + (attempt + 1) + '/3)...';
                  await new Promise(res => setTimeout(res, 1200 * attempt));
                }
              }
            }
            throw new Error(label + ': ' + (lastErr && lastErr.message || 'فشل الاتصال'));
          }

          if (!lastCreatedGameId) {
            $('uploadHint').textContent = 'جاري حفظ بيانات اللعبة...';
            $('uploadProg').style.width = '12%';
            const created = await window.ekgApi('/api/dev/games', {
              method: 'POST',
              body: {
                titleAr: $('tAr').value,
                titleEn: $('tEn').value,
                slug: $('slug').value,
                category: $('cat').value,
                orientation: $('orient').value,
                descriptionAr: $('descAr').value,
                descriptionEn: $('descEn').value,
                versionTag: $('verTag').value || '1.0.0'
              }
            });
            lastCreatedGameId = created.gameId;
            lastCreatedVersionId = created.versionId;
          } else {
            $('uploadHint').textContent = 'جاري تحديث بيانات اللعبة...';
            $('uploadProg').style.width = '15%';
            await window.ekgApi('/api/dev/games/' + lastCreatedGameId, {
              method: 'PUT',
              body: {
                titleAr: $('tAr').value,
                titleEn: $('tEn').value,
                category: $('cat').value,
                orientation: $('orient').value,
                descriptionAr: $('descAr').value,
                descriptionEn: $('descEn').value
              }
            });
          }

          const cover = $('coverFile').files[0];
          if (cover) {
            $('uploadHint').textContent = 'جاري رفع صورة الغلاف إلى R2...';
            $('uploadProg').style.width = '40%';
            const coverBuf = await cover.arrayBuffer();
            const coverBlob = new Blob([coverBuf], { type: cover.type || 'image/webp' });
            await uploadWithRetry('/api/dev/upload/cover', () => {
              const fd = new FormData();
              fd.append('gameId', lastCreatedGameId);
              fd.append('file', coverBlob, cover.name || 'cover.webp');
              return fd;
            }, 'رفع الغلاف');
          }

          const gFiles = [...$('gameFile').files];
          if (gFiles.length) {
            for (let i = 0; i < gFiles.length; i++) {
              const gf = gFiles[i];
              $('uploadHint').textContent = 'جاري رفع ' + gf.name + ' (' + (i + 1) + '/' + gFiles.length + ')...';
              const gBuf = await gf.arrayBuffer();
              const gBlob = new Blob([gBuf], { type: gf.type || 'application/octet-stream' });
              await uploadWithRetry('/api/dev/upload/game-file', () => {
                const fd = new FormData();
                fd.append('gameId', lastCreatedGameId);
                fd.append('versionId', lastCreatedVersionId);
                fd.append('file', gBlob, gf.name || 'index.html');
                return fd;
              }, 'رفع ' + gf.name);
              $('uploadProg').style.width = Math.round(45 + ((i + 1) / gFiles.length) * 55) + '%';
            }
          }

          $('uploadProg').style.width = '100%';
          $('uploadHint').textContent = 'تم حفظ اللعبة ورفع الملفات بنجاح! يمكنك الآن إرسالها للمراجعة اليدوية.';
          $('submitAfterUpload').classList.remove('hidden');
          window.ekgToast('تم رفع اللعبة بنجاح');
          loadGames();
        } catch (e) {
          $('uploadHint').textContent = 'خطأ: ' + e.message;
          window.ekgToast(e.message);
        }
      };

      $('submitAfterUpload').onclick = () => window.submitReview(lastCreatedGameId, lastCreatedVersionId);

      window.editGame = (id) => {
        const g = devGamesCache.find(x => x.id === id);
        if (!g) return;
        lastCreatedGameId = g.id;
        lastCreatedVersionId = g.latest_version_id || '';
        $('tAr').value = g.title_ar || '';
        $('tEn').value = g.title_en || '';
        $('slug').value = g.slug || '';
        $('slug').disabled = true;
        $('cat').value = g.category || 'arcade';
        $('orient').value = g.orientation || 'any';
        $('descAr').value = g.description_ar || '';
        $('descEn').value = g.description_en || '';
        if (g.thumbnail_url) { $('coverPreview').src = g.thumbnail_url; $('coverPreview').classList.remove('hidden'); }
        else { $('coverPreview').classList.add('hidden'); }
        $('uploadHint').textContent = 'وضع التعديل: احفظ التغييرات أو ارفع صوراً وملفات جديدة.';
        $('submitAfterUpload').classList.remove('hidden');
        showPane('create');
      };

      window.previewDevGame = async (id) => {
        try {
          const d = await window.ekgApi('/api/dev/games/' + id + '/preview');
          $('devPrevTitle').textContent = d.titleAr + ' (v' + d.versionTag + ')';
          $('devPrevFrame').src = d.previewUrl;
          $('devPrevModal').classList.remove('hidden');
        } catch (e) { window.ekgToast(e.message); }
      };

      window.deleteGame = async (id) => {
        if (!confirm('هل تريد حذف هذه اللعبة نهائياً؟')) return;
        try {
          await window.ekgApi('/api/dev/games/' + id, { method: 'DELETE' });
          window.ekgToast('تم حذف اللعبة');
          loadGames();
        } catch (e) { window.ekgToast(e.message); }
      };

      window.submitReview = async (id, vid) => {
        try {
          await window.ekgApi('/api/dev/games/' + id + '/submit', {
            method: 'POST',
            body: { versionId: vid || '', versionTag: $('verTag').value || '1.0.0' }
          });
          window.ekgToast('تم إرسال اللعبة لطابور المراجعة اليدوية');
          loadGames();
          showPane('games');
        } catch (e) { window.ekgToast(e.message); }
      };

      async function loadEarnings() {
        try {
          const d = await window.ekgApi('/api/dev/earnings');
          $('earnKpis').innerHTML =
            '<div class="kpi"><div class="val">$' + Number(d.summary.totalUsd || 0).toFixed(2) + '</div><div class="lbl">إجمالي الأرباح</div></div>' +
            '<div class="kpi"><div class="val">$' + Number(d.summary.availableUsd || 0).toFixed(2) + '</div><div class="lbl">الرصيد المتاح للسحب</div></div>' +
            '<div class="kpi"><div class="val">' + (d.summary.impressions || 0) + '</div><div class="lbl">مشاهدات الإعلانات</div></div>' +
            '<div class="kpi"><div class="val">' + (d.summary.revSharePercent || 70) + '%</div><div class="lbl">نسبة المطور</div></div>';

          $('earnByGame').innerHTML = (d.byGame || []).length
            ? d.byGame.map(x => '<div class="earn-row"><strong>' + esc(x.title_ar) + '</strong><span>' + x.impressions + ' إعلان • <strong style="color:var(--ok)">$' + Number(x.earned_usd || 0).toFixed(2) + '</strong></span></div>').join('')
            : 'لا توجد أرباح مسجلة بعد. تُحتسب تلقائياً عند تشغيل الإعلانات داخل ألعابك.';

          $('payoutHistory').innerHTML = (d.payouts || []).length
            ? '<strong>طلبات السحب السابقة:</strong>' + d.payouts.map(p => '<div class="earn-row"><span>$' + Number(p.amount_usd).toFixed(2) + ' — ' + esc(p.method) + '</span><span class="chip ' + (p.status === 'paid' ? 'ok' : (p.status === 'rejected' ? 'danger' : 'warn')) + '">' + esc(p.status) + '</span></div>').join('')
            : '';
        } catch (e) { $('earnByGame').textContent = e.message; }
      }

      $('reqPayoutBtn').onclick = async () => {
        try {
          await window.ekgApi('/api/dev/payouts', {
            method: 'POST',
            body: { amountUsd: Number($('payAmt').value), method: $('payMethod').value, destination: $('payDest').value }
          });
          window.ekgToast('تم إرسال طلب السحب للإدارة');
          loadEarnings();
        } catch (e) { window.ekgToast(e.message); }
      };

      loadGames();
    })();
  `;

  return renderLayout({ title: 'لوحة المطور', active: 'dev', bodyHtml: body, pageScript: script });
}
