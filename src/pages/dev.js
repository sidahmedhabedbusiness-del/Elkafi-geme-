// src/pages/dev.js — El-Kafi Games v5 Developer Studio (Tabbed KPI UI + Pre-flight Validator + Canvas WebP Compressor + Gzip Lab + Device Simulator + Telemetry + CSV Export)
import { renderLayout } from '../layout.js';

export function renderDevPage() {
  const body = `
    <div id="devLock" class="card" style="max-width:520px;margin:24px auto;text-align:center;display:none;">
      <h1 style="font-size:20px;font-weight:900;margin-bottom:6px;">استوديو المطورين</h1>
      <p style="font-size:13.5px;color:var(--muted);margin-bottom:14px;">هذه اللوحة متاحة للمطورين المعتمدين فقط. يمكنك تقديم طلب صلاحية مطور من صفحة حسابك.</p>
      <a class="btn btn-primary" href="/account">الانتقال إلى حسابي</a>
    </div>

    <div id="devApp" style="display:none;">
      <div class="row" style="justify-content:space-between;margin-bottom:12px;">
        <div>
          <h1 style="font-size:21px;font-weight:900;">استوديو المطورين</h1>
          <div style="font-size:12.5px;color:var(--muted);">ارفع ألعابك، افحصها قبل النشر، وتابع أرباحك وأخطاء التشغيل.</div>
        </div>
        <button class="btn btn-primary btn-sm" type="button" id="goUploadBtn">+ لعبة جديدة</button>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-val" id="dKpiGames">0</div><div class="kpi-lbl">إجمالي الألعاب</div></div>
        <div class="kpi"><div class="kpi-val" id="dKpiLive">0</div><div class="kpi-lbl">ألعاب منشورة</div></div>
        <div class="kpi"><div class="kpi-val" id="dKpiAvail">$0.00</div><div class="kpi-lbl">الرصيد المتاح</div></div>
        <div class="kpi"><div class="kpi-val" id="dKpiImpr">0</div><div class="kpi-lbl">مرات الظهور</div></div>
      </div>

      <div class="tabs" id="devTabs">
        <button class="tab-btn active" type="button" data-tab="games">ألعابي</button>
        <button class="tab-btn" type="button" data-tab="upload">رفع / تعديل لعبة</button>
        <button class="tab-btn" type="button" data-tab="earn">الأرباح والسحب</button>
        <button class="tab-btn" type="button" data-tab="tools">أدوات الفحص والضغط</button>
      </div>

      <!-- TAB: MY GAMES -->
      <section class="tab-panel active" id="tab-games">
        <div id="gamesList" style="display:flex;flex-direction:column;gap:12px;"><div class="empty">جاري التحميل...</div></div>
      </section>

      <!-- TAB: UPLOAD / EDIT -->
      <section class="tab-panel" id="tab-upload">
        <div class="card">
          <div class="row" style="justify-content:space-between;margin-bottom:12px;">
            <h2 style="font-size:16px;font-weight:900;" id="formHeading">إضافة لعبة جديدة</h2>
            <button class="btn btn-soft btn-sm" type="button" id="resetFormBtn">مسح النموذج</button>
          </div>
          <form id="gameForm">
            <input type="hidden" id="editGameId" />
            <div class="grid-2">
              <div class="field"><label>اسم اللعبة (بالعربية)</label><input class="input" id="gTitleAr" required placeholder="مثال: ستيك مان الكافي" /></div>
              <div class="field"><label>الاسم بالإنجليزية (اختياري)</label><input class="input" id="gTitleEn" placeholder="Stickman Al-Kafi" /></div>
            </div>
            <div class="grid-2">
              <div class="field">
                <label>التصنيف</label>
                <select class="select" id="gCat">
                  <option value="arcade">أركيد</option>
                  <option value="action">أكشن</option>
                  <option value="puzzle">ألغاز</option>
                  <option value="racing">سباق</option>
                  <option value="strategy">استراتيجية</option>
                </select>
              </div>
              <div class="field"><label>رقم الإصدار</label><input class="input" id="gVer" value="1.0.0" /></div>
            </div>
            <div class="field"><div class="row" style="justify-content:space-between;margin-bottom:5px;"><label style="margin:0;">وصف اللعبة وطريقة اللعب</label><button class="btn btn-soft btn-sm" type="button" id="aiDescBtn">توليد الوصف بالذكاء الاصطناعي</button></div><textarea class="textarea" id="gDesc" placeholder="اشرح للاعب كيف يلعب وأهم مميزات اللعبة..."></textarea></div>

            <div class="grid-2">
              <div class="field">
                <label>صورة الغلاف (تُضغط تلقائياً إلى WebP على الهاتف)</label>
                <input class="input" id="gCover" type="file" accept="image/*" />
                <div id="coverInfo" style="font-size:12px;color:var(--ok);margin-top:5px;"></div>
                <img id="coverPrev" alt="" style="display:none;margin-top:8px;width:100%;max-height:150px;object-fit:cover;border-radius:12px;border:1px solid var(--border);" />
              </div>
              <div class="field">
                <label>ملفات اللعبة (index.html / .js / .css / .wasm / .zip)</label>
                <input class="input" id="gFiles" type="file" multiple />
                <div id="preflightOut" style="font-size:12px;margin-top:5px;"></div>
              </div>
            </div>

            <div id="uploadProg" style="display:none;margin:10px 0;">
              <div style="height:8px;background:var(--surface-2);border-radius:999px;overflow:hidden;">
                <div id="uploadBar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--accent),var(--accent-2));transition:width .2s;"></div>
              </div>
              <div id="uploadMsg" style="font-size:12px;color:var(--muted);margin-top:4px;"></div>
            </div>

            <div class="row" style="margin-top:10px;">
              <button class="btn btn-primary" type="submit" id="saveGameBtn">حفظ اللعبة ورفع الملفات</button>
              <button class="btn btn-soft" type="button" id="submitReviewBtn" style="display:none;">إرسال للمراجعة اليدوية</button>
            </div>
          </form>
        </div>
      </section>

      <!-- TAB: EARNINGS & PAYOUTS -->
      <section class="tab-panel" id="tab-earn">
        <div class="grid-2">
          <div class="card">
            <div class="row" style="justify-content:space-between;margin-bottom:10px;">
              <h2 style="font-size:15.5px;font-weight:900;">أرباح الألعاب</h2>
              <button class="btn btn-soft btn-sm" type="button" id="exportCsvBtn">تصدير CSV</button>
            </div>
            <div id="earnByGame" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد أرباح مسجلة بعد</div></div>
          </div>

          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">طلب سحب الأرباح</h2>
            <form id="payoutForm">
              <div class="field"><label>المبلغ ($)</label><input class="input" id="poAmt" type="number" step="0.5" min="10" required placeholder="10" /></div>
              <div class="field">
                <label>وسيلة الدفع</label>
                <select class="select" id="poMethod">
                  <option value="bankily">بنكيلي (Bankily)</option>
                  <option value="sedad">سداد (Sedad)</option>
                  <option value="masrvi">مصرفي (Masrvi)</option>
                  <option value="paypal">PayPal</option>
                  <option value="wise">Wise</option>
                </select>
              </div>
              <div class="field"><label>رقم الهاتف أو البريد</label><input class="input" id="poDest" required placeholder="مثال: 22XXXXXX" /></div>
              <button class="btn btn-primary" type="submit" style="width:100%;">إرسال طلب السحب</button>
            </form>
            <div id="payoutHistory" style="margin-top:12px;display:flex;flex-direction:column;gap:6px;"></div>
          </div>
        </div>
      </section>

      <!-- TAB: TOOLS (Gzip Lab + Error Telemetry) -->
      <section class="tab-panel" id="tab-tools">
        <div class="card" style="margin-bottom:12px;">
          <div class="row" style="justify-content:space-between;margin-bottom:8px;">
            <h2 style="font-size:15.5px;font-weight:900;">تكامل El-Kafi PlaySDK v2.0 (أضفه داخل لعبتك)</h2>
            <button class="btn btn-primary btn-sm" type="button" id="copySdkTagBtn">نسخ كود SDK</button>
          </div>
          <p style="font-size:12.5px;color:var(--muted);margin-bottom:8px;">ضع هذا السطر داخل <code>&lt;head&gt;</code> لتفعيل الإعلانات، رصد الأعطال تلقائياً، الحفظ، التحديات، وكتم الصوت وأزرار اللمس:</p>
          <pre id="sdkTagCode" dir="ltr" style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:12px;overflow-x:auto;font-size:12px;color:var(--accent);">&lt;script src="https://games.elkafi.app/play-sdk.js"&gt;&lt;/script&gt;</pre>
        </div>
        <div class="grid-2">
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:6px;">مختبر ضغط الملفات (Gzip داخل المتصفح)</h2>
            <p style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">اختبر نسبة توفير الحجم الفعلية لملفات HTML/JS/CSS/JSON/SVG دون أي تأثير على المحتوى.</p>
            <input class="input" id="gzLabInput" type="file" multiple />
            <div id="gzLabOut" style="margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:12.5px;"></div>
          </div>

          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:6px;">سجل أخطاء التشغيل (Telemetry)</h2>
            <p style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">الأخطاء التي أرسلتها أجهزة اللاعبين لألعابك.</p>
            <select class="select" id="errGameSel" style="margin-bottom:10px;"></select>
            <div id="errListOut" style="display:flex;flex-direction:column;gap:6px;font-size:12.5px;"><div class="empty">اختر لعبة لعرض أخطائها</div></div>
          </div>
        </div>
      </section>
    </div>

    <!-- Device Frame Simulator Modal -->
    <div class="modal-bg" id="simModal">
      <div class="modal-box" style="max-width:920px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="simTitle">معاينة اللعبة</strong>
          <div class="row">
            <button class="btn btn-soft btn-sm" type="button" data-devsize="360x640">هاتف عمودي</button>
            <button class="btn btn-soft btn-sm" type="button" data-devsize="640x360">هاتف أفقي</button>
            <button class="btn btn-soft btn-sm" type="button" data-devsize="100%x520">كمبيوتر</button>
            <a class="btn btn-soft btn-sm" id="simOpenNew" target="_blank" rel="noopener">فتح مباشر</a>
            <button class="btn btn-danger btn-sm" type="button" id="simCloseBtn">إغلاق</button>
          </div>
        </div>
        <div style="display:flex;justify-content:center;background:#000;border-radius:14px;padding:10px;overflow:auto;">
          <iframe id="simFrame" style="width:100%;height:520px;border:0;border-radius:10px;background:#111520;" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
        </div>
      </div>
    </div>
  `;

  const script = `
    (async function () {
      const $ = (id) => document.getElementById(id);
      const user = await window.ekgAuthReady;
      if (!user || (user.role !== 'dev' && user.role !== 'admin')) {
        $('devLock').style.display = 'block';
        return;
      }
      $('devApp').style.display = 'block';

      let myGames = [];
      let earningsData = null;
      let compressedCoverBlob = null;
      let lastCreatedGameId = '';
      let lastVersionId = '';

      function switchTab(name) {
        document.querySelectorAll('#devTabs .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + name));
      }
      $('devTabs').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (b) switchTab(b.dataset.tab);
      });
      $('goUploadBtn').addEventListener('click', () => { resetForm(); switchTab('upload'); });

      // Retry-safe upload helper (Android Chrome friendly ArrayBuffer -> Blob)
      async function uploadFormWithRetry(url, formData, tries = 3) {
        let lastErr;
        for (let i = 0; i < tries; i++) {
          try {
            return await window.ekgApi(url, { method: 'POST', isForm: true, body: formData });
          } catch (err) {
            lastErr = err;
            await new Promise((r) => setTimeout(r, 900 * (i + 1)));
          }
        }
        throw lastErr;
      }

      // Client-side Canvas Cover Compressor (shrinks large phone screenshots -> ~WebP)
      $('gCover').addEventListener('change', async () => {
        compressedCoverBlob = null;
        const f = $('gCover').files[0];
        if (!f) { $('coverPrev').style.display = 'none'; $('coverInfo').textContent = ''; return; }
        const rawKb = Math.round(f.size / 1024);
        const url = URL.createObjectURL(f);
        $('coverPrev').src = url;
        $('coverPrev').style.display = 'block';
        try {
          const img = new Image();
          img.src = url;
          await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
          const maxW = 960;
          const scale = Math.min(1, maxW / img.width);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const blob = await new Promise((res) => c.toBlob(res, 'image/webp', 0.78));
          if (blob && blob.size < f.size) {
            compressedCoverBlob = blob;
            $('coverInfo').textContent = 'تم ضغط الغلاف محلياً: ' + rawKb + ' KB ← ' + Math.round(blob.size / 1024) + ' KB (WebP)';
          } else {
            $('coverInfo').textContent = 'حجم الغلاف: ' + rawKb + ' KB';
          }
        } catch {
          $('coverInfo').textContent = 'حجم الغلاف: ' + rawKb + ' KB';
        }
      });

      // Client-side Pre-flight Validator
      $('gFiles').addEventListener('change', () => {
        const files = Array.from($('gFiles').files || []);
        if (!files.length) { $('preflightOut').textContent = ''; return; }
        const hasHtml = files.some((f) => f.name.toLowerCase().endsWith('.html'));
        const hasZip = files.some((f) => f.name.toLowerCase().endsWith('.zip'));
        const totalKb = Math.round(files.reduce((s, f) => s + f.size, 0) / 1024);
        const warns = [];
        if (!hasHtml && !hasZip) warns.push('تنبيه: لا يوجد ملف .html رئيسي');
        if (totalKb > 15360) warns.push('تحذير: الحجم يتجاوز 15MB');
        $('preflightOut').style.color = warns.length ? 'var(--warn)' : 'var(--ok)';
        $('preflightOut').textContent = files.length + ' ملف (' + totalKb + ' KB) — ' + (warns.length ? warns.join(' • ') : 'جاهز للرفع بنجاح ✓');
      });

      // Copy PlaySDK v2 script tag
      $('copySdkTagBtn').addEventListener('click', async () => {
        const tag = $('sdkTagCode').textContent.trim();
        if (navigator.clipboard) await navigator.clipboard.writeText(tag).catch(() => {});
        window.ekgToast('تم نسخ كود El-Kafi PlaySDK v2.0');
      });

            // Gzip Lab (real browser CompressionStream test)
      $('gzLabInput').addEventListener('change', async () => {
        const files = Array.from($('gzLabInput').files || []);
        const out = $('gzLabOut');
        if (!files.length) { out.innerHTML = ''; return; }
        if (typeof CompressionStream === 'undefined') { out.textContent = 'المتصفح لا يدعم CompressionStream'; return; }
        out.innerHTML = '';
        for (const f of files) {
          const buf = await f.arrayBuffer();
          const cs = new CompressionStream('gzip');
          const w = cs.writable.getWriter();
          w.write(new Uint8Array(buf));
          w.close();
          const gz = await new Response(cs.readable).arrayBuffer();
          const pct = buf.byteLength ? Math.round((1 - gz.byteLength / buf.byteLength) * 100) : 0;
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:space-between;padding:7px 10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);';
          row.innerHTML = '<span>' + window.ekgEsc(f.name) + '</span><strong style="color:' + (pct > 0 ? 'var(--ok)' : 'var(--muted)') + ';">' + Math.round(buf.byteLength/1024) + 'KB → ' + Math.round(gz.byteLength/1024) + 'KB (' + (pct > 0 ? '-' + pct + '%' : 'ثابت') + ')</strong>';
          out.appendChild(row);
        }
      });

      function statusBadge(st) {
        if (st === 'live') return '<span class="badge badge-ok">منشورة</span>';
        if (st === 'pending_review') return '<span class="badge badge-warn">قيد المراجعة</span>';
        if (st === 'rejected' || st === 'changes_requested') return '<span class="badge badge-danger">تحتاج تعديل</span>';
        return '<span class="badge">مسودة</span>';
      }

      function completionPct(g) {
        let p = 0;
        if (g.title_ar) p += 30;
        if (g.description_ar && g.description_ar.length > 15) p += 30;
        if (g.thumbnail_url) p += 25;
        if (g.latest_version_id || g.active_version_id) p += 15;
        return p;
      }

      async function loadGames() {
        const d = await window.ekgApi('/api/dev/games');
        myGames = d.games || [];
        $('dKpiGames').textContent = myGames.length;
        $('dKpiLive').textContent = myGames.filter((g) => g.status === 'live').length;
        const errSel = $('errGameSel');
        errSel.innerHTML = '<option value="">اختر لعبة...</option>' + myGames.map((g) => '<option value="' + g.id + '">' + window.ekgEsc(g.title_ar) + '</option>').join('');
        if (!myGames.length) {
          $('gamesList').innerHTML = '<div class="card empty">لم ترفع أي لعبة بعد. اضغط «+ لعبة جديدة» للبدء.</div>';
          return;
        }
        $('gamesList').innerHTML = myGames.map((g) => {
          const pct = completionPct(g);
          return '<div class="card">' +
            '<div class="row" style="justify-content:space-between;align-items:flex-start;">' +
            '<div class="row" style="flex:1;min-width:220px;">' +
            (g.thumbnail_url ? '<img src="' + window.ekgEsc(g.thumbnail_url) + '" alt="" style="width:74px;height:52px;object-fit:cover;border-radius:12px;background:var(--surface-2);" />' : '') +
            '<div><div class="row" style="gap:6px;"><strong style="font-size:15px;">' + window.ekgEsc(g.title_ar) + '</strong>' + statusBadge(g.status) + '</div>' +
            '<div style="font-size:12px;color:var(--muted);margin-top:2px;">اكتمال الصفحة: ' + pct + '% • ' + (g.plays_count || 0) + ' جلسة</div></div></div>' +
            '<div class="row">' +
            '<button class="btn btn-soft btn-sm" type="button" data-prev="' + g.id + '">معاينة</button>' +
            '<button class="btn btn-soft btn-sm" type="button" data-edit="' + g.id + '">تعديل</button>' +
            (g.status !== 'live' ? '<button class="btn btn-primary btn-sm" type="button" data-sub="' + g.id + '">إرسال للمراجعة</button>' : '') +
            (g.status !== 'live' ? '<button class="btn btn-danger btn-sm" type="button" data-del="' + g.id + '">حذف</button>' : '') +
            '</div></div>' +
            (g.feedback_note ? '<div style="margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.3);font-size:12.5px;">ملاحظة الإدارة: ' + window.ekgEsc(g.feedback_note) + '</div>' : '') +
            '</div>';
        }).join('');
      }

      async function loadEarnings() {
        const d = await window.ekgApi('/api/dev/earnings');
        earningsData = d;
        const s = d.summary || {};
        $('dKpiAvail').textContent = '$' + Number(s.availableUsd || 0).toFixed(2);
        $('dKpiImpr').textContent = s.impressions || 0;
        const bg = d.byGame || [];
        $('earnByGame').innerHTML = bg.length ? bg.map((r) =>
          '<div class="row" style="justify-content:space-between;padding:8px 10px;border-radius:10px;background:var(--surface-2);">' +
          '<strong>' + window.ekgEsc(r.title_ar) + '</strong><span style="color:var(--accent);font-weight:800;">$' + Number(r.earned_usd || 0).toFixed(2) + ' (' + (r.impressions || 0) + ')</span></div>'
        ).join('') : '<div class="empty">لا توجد أرباح مسجلة بعد</div>';
        const po = d.payouts || [];
        $('payoutHistory').innerHTML = po.map((p) =>
          '<div class="row" style="justify-content:space-between;font-size:12px;padding:6px 10px;border-radius:9px;background:var(--surface-2);">' +
          '<span>$' + p.amount_usd + ' • ' + window.ekgEsc(p.method) + '</span><span class="badge">' + window.ekgEsc(p.status) + '</span></div>'
        ).join('');
      }

      // CSV Export (UTF-8 BOM so Arabic opens cleanly in Excel/Sheets)
      $('exportCsvBtn').addEventListener('click', () => {
        const rows = (earningsData && earningsData.byGame) || [];
        const lines = ['\\uFEFFاللعبة,الظهورات,الأرباح USD'];
        for (const r of rows) lines.push('"' + String(r.title_ar || '').replace(/"/g, '""') + '",' + (r.impressions || 0) + ',' + Number(r.earned_usd || 0).toFixed(4));
        const blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'elkafi-earnings.csv';
        a.click();
      });

      // Error Telemetry Viewer
      $('errGameSel').addEventListener('change', async () => {
        const gid = $('errGameSel').value;
        if (!gid) { $('errListOut').innerHTML = '<div class="empty">اختر لعبة</div>'; return; }
        try {
          const d = await window.ekgApi('/api/dev/games/' + gid + '/errors');
          const list = d.errors || [];
          $('errListOut').innerHTML = list.length ? list.map((er) =>
            '<div style="padding:8px 10px;border-radius:10px;background:rgba(248,113,113,.1);border:1px solid rgba(248,113,113,.25);">' +
            '<strong style="color:var(--danger);">' + window.ekgEsc(er.message) + '</strong>' +
            '<div style="font-size:11px;color:var(--muted);">' + window.ekgEsc(er.source || '') + (er.line ? ':' + er.line : '') + '</div></div>'
          ).join('') : '<div class="empty">ممتاز! لا توجد أخطاء مسجلة لهذه اللعبة.</div>';
        } catch (err) { window.ekgToast(err.message); }
      });

      function resetForm() {
        $('gameForm').reset();
        $('editGameId').value = '';
        lastCreatedGameId = '';
        compressedCoverBlob = null;
        $('formHeading').textContent = 'إضافة لعبة جديدة';
        $('coverPrev').style.display = 'none';
        $('coverInfo').textContent = '';
        $('preflightOut').textContent = '';
        $('submitReviewBtn').style.display = 'none';
      }
      $('resetFormBtn').addEventListener('click', resetForm);

      $('aiDescBtn').addEventListener('click', async () => {
        const titleAr = $('gTitleAr').value.trim();
        if (!titleAr) return window.ekgToast('اكتب اسم اللعبة أولاً');
        const btn = $('aiDescBtn');
        btn.disabled = true;
        const orig = btn.textContent;
        btn.textContent = 'جاري التوليد...';
        try {
          const d = await window.ekgApi('/api/dev/ai/describe', { method: 'POST', body: { titleAr, category: $('gCat').value } });
          if (d.descriptionAr) { $('gDesc').value = d.descriptionAr; window.ekgToast('تم توليد الوصف بالذكاء الاصطناعي'); }
        } catch (err) { window.ekgToast(err.message); }
        finally { btn.disabled = false; btn.textContent = orig; }
      });

      $('gameForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('saveGameBtn');
        btn.disabled = true;
        $('uploadProg').style.display = 'block';
        $('uploadBar').style.width = '15%';
        $('uploadMsg').textContent = 'جاري حفظ بيانات اللعبة...';
        try {
          let gid = $('editGameId').value || lastCreatedGameId;
          const tAr = $('gTitleAr').value.trim(); const tEn = ($('gTitleEn').value.trim() || tAr); const slug = tEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || ('game-' + Date.now().toString(36)); const meta = { titleAr: tAr, titleEn: tEn, slug, category: $('gCat').value, descriptionAr: $('gDesc').value, versionTag: $('gVer').value || '1.0.0' };
          if (gid) {
            await window.ekgApi('/api/dev/games/' + gid, { method: 'PUT', body: meta });
          } else {
            const c = await window.ekgApi('/api/dev/games', { method: 'POST', body: meta });
            gid = c.gameId;
            lastCreatedGameId = gid;
            lastVersionId = c.versionId || '';
            $('editGameId').value = gid;
          }
          $('uploadBar').style.width = '40%';
          const coverFile = $('gCover').files[0];
          if (coverFile) {
            $('uploadMsg').textContent = 'جاري رفع صورة الغلاف...';
            const fd = new FormData();
            fd.append('gameId', gid);
            if (compressedCoverBlob) fd.append('file', compressedCoverBlob, 'cover.webp');
            else fd.append('file', new Blob([await coverFile.arrayBuffer()], { type: coverFile.type || 'image/png' }), coverFile.name);
            await uploadFormWithRetry('/api/dev/upload/cover', fd);
          }
          $('uploadBar').style.width = '65%';
          const files = Array.from($('gFiles').files || []);
          const verTag = $('gVer').value || '1.0.0';
          for (let i = 0; i < files.length; i++) {
            const f = files[i];
            $('uploadMsg').textContent = 'رفع ملف ' + (i + 1) + '/' + files.length + ': ' + f.name;
            const fd = new FormData();
            fd.append('gameId', gid);
            if (lastVersionId) fd.append('versionId', lastVersionId);
            fd.append('versionTag', verTag);
            fd.append('file', new Blob([await f.arrayBuffer()], { type: f.type || 'application/octet-stream' }), f.name);
            await uploadFormWithRetry('/api/dev/upload/game-file', fd);
            $('uploadBar').style.width = Math.round(65 + ((i + 1) / files.length) * 35) + '%';
          }
          $('uploadBar').style.width = '100%';
          $('uploadMsg').textContent = 'تم الحفظ بنجاح ✓';
          $('submitReviewBtn').style.display = 'inline-flex';
          window.ekgToast('تم حفظ اللعبة ورفع الملفات بنجاح');
          await loadGames();
        } catch (err) {
          $('uploadMsg').textContent = 'تعذر الإكمال: ' + err.message;
          window.ekgToast(err.message);
        } finally { btn.disabled = false; }
      });

      $('submitReviewBtn').addEventListener('click', async () => {
        const gid = $('editGameId').value || lastCreatedGameId;
        if (!gid) return;
        try {
          await window.ekgApi('/api/dev/games/' + gid + '/submit', { method: 'POST', body: { versionTag: $('gVer').value || '1.0.0' } });
          window.ekgToast('أُرسلت اللعبة للمراجعة اليدوية');
          await loadGames();
          switchTab('games');
        } catch (err) { window.ekgToast(err.message); }
      });

      $('gamesList').addEventListener('click', async (e) => {
        const prev = e.target.closest('[data-prev]');
        if (prev) {
          try {
            const d = await window.ekgApi('/api/dev/games/' + prev.dataset.prev + '/preview');
            $('simTitle').textContent = d.titleAr || 'معاينة';
            $('simFrame').src = d.previewUrl;
            $('simOpenNew').href = d.previewUrl;
            $('simFrame').style.width = '100%';
            $('simFrame').style.height = '520px';
            $('simModal').classList.add('open');
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const ed = e.target.closest('[data-edit]');
        if (ed) {
          const g = myGames.find((x) => x.id === ed.dataset.edit);
          if (!g) return;
          $('editGameId').value = g.id;
          $('formHeading').textContent = 'تعديل: ' + g.title_ar;
          $('gTitleAr').value = g.title_ar || '';
          $('gTitleEn').value = g.title_en || '';
          $('gCat').value = g.category || 'arcade';
          $('gDesc').value = g.description_ar || '';
          $('submitReviewBtn').style.display = 'inline-flex';
          switchTab('upload');
          return;
        }
        const sub = e.target.closest('[data-sub]');
        if (sub) {
          try {
            await window.ekgApi('/api/dev/games/' + sub.dataset.sub + '/submit', { method: 'POST', body: {} });
            window.ekgToast('تم إرسال اللعبة للمراجعة');
            await loadGames();
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const del = e.target.closest('[data-del]');
        if (del && confirm('هل أنت متأكد من حذف هذه اللعبة؟')) {
          try {
            await window.ekgApi('/api/dev/games/' + del.dataset.del, { method: 'DELETE' });
            window.ekgToast('تم حذف اللعبة');
            await loadGames();
          } catch (err) { window.ekgToast(err.message); }
        }
      });

      document.querySelectorAll('[data-devsize]').forEach((b) => {
        b.addEventListener('click', () => {
          const [w, h] = b.dataset.devsize.split('x');
          $('simFrame').style.width = w.includes('%') ? w : w + 'px';
          $('simFrame').style.height = h + 'px';
        });
      });
      $('simCloseBtn').addEventListener('click', () => { $('simModal').classList.remove('open'); $('simFrame').src = 'about:blank'; });

      $('payoutForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/dev/payouts', {
            method: 'POST',
            body: { amountUsd: Number($('poAmt').value), method: $('poMethod').value, destination: $('poDest').value }
          });
          $('payoutForm').reset();
          window.ekgToast('تم إرسال طلب السحب بنجاح');
          await loadEarnings();
        } catch (err) { window.ekgToast(err.message); }
      });

      await Promise.all([loadGames(), loadEarnings()]);
    })();
  `;

  return renderLayout({ title: 'استوديو المطور', active: 'dev', bodyHtml: body, pageScript: script });
}
