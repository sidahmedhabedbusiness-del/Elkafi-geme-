// src/pages/dev.js — El-Kafi Games v6 Developer Studio (Real ZIP Unpacker + Version Manager/Rollback + Analytics + SDK v3 + Telemetry)
import { renderLayout } from '../layout.js';

export function renderDevPage() {
  const body = `
    <div id="devLock" class="card" style="max-width:520px;margin:24px auto;text-align:center;display:none;">
      <h1 style="font-size:21px;font-weight:900;margin-bottom:6px;">استوديو المطورين</h1>
      <p style="font-size:13.5px;color:var(--muted);margin-bottom:14px;">هذه اللوحة متاحة للمطورين المعتمدين فقط. يمكنك تقديم طلب صلاحية مطور من صفحة حسابك.</p>
      <a class="btn btn-primary" href="/account">الانتقال إلى حسابي</a>
    </div>

    <div id="devApp" style="display:none;">
      <div class="row" style="justify-content:space-between;margin-bottom:12px;">
        <div>
          <h1 style="font-size:21px;font-weight:900;">استوديو المطورين</h1>
          <div style="font-size:12.5px;color:var(--muted);">ارفع ملفاتك أو حزمة ZIP، أدِر الإصدارات، وتابع التحليلات والأرباح والأخطاء.</div>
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
        <button class="tab-btn" type="button" data-tab="tools">أدوات الفحص والـ SDK</button>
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
            <input type="hidden" id="editVersionId" />
            <div class="grid-2">
              <div class="field"><label>اسم اللعبة (بالعربية)</label><input class="input" id="gTitleAr" required placeholder="مثال: سباق الكافي" /></div>
              <div class="field"><label>الاسم بالإنجليزية (اختياري)</label><input class="input" id="gTitleEn" placeholder="Al-Kafi Rush" /></div>
            </div>
            <div class="grid-3">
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
              <div class="field">
                <label>اتجاه الشاشة</label>
                <select class="select" id="gOrient">
                  <option value="any">تلقائي (عمودي/أفقي)</option>
                  <option value="portrait">عمودي للهاتف</option>
                  <option value="landscape">أفقي</option>
                </select>
              </div>
              <div class="field"><label>رقم الإصدار</label><input class="input" id="gVer" value="1.0.0" /></div>
            </div>
            <div class="field">
              <div class="row" style="justify-content:space-between;margin-bottom:5px;">
                <label style="margin:0;">وصف اللعبة وطريقة اللعب</label>
                <button class="btn btn-cyan btn-xs" type="button" id="aiDescBtn">✨ توليد الوصف بـ AI</button>
              </div>
              <textarea class="textarea" id="gDesc" placeholder="اشرح للاعب كيف يلعب وأهم مميزات اللعبة..."></textarea>
            </div>

            <div class="grid-2">
              <div class="field">
                <label>صورة الغلاف (تُضغط تلقائياً إلى WebP)</label>
                <input class="input" id="gCover" type="file" accept="image/*" />
                <div id="coverInfo" style="font-size:12px;color:var(--ok);margin-top:5px;"></div>
                <img id="coverPrev" alt="" style="display:none;margin-top:8px;width:100%;max-height:150px;object-fit:cover;border-radius:12px;border:1px solid var(--border);" />
              </div>
              <div class="field">
                <label>ملفات اللعبة (يدعم فك ضغط .zip تلقائياً!)</label>
                <input class="input" id="gFiles" type="file" multiple />
                <div id="preflightOut" style="font-size:12px;margin-top:5px;"></div>
              </div>
            </div>

            <div id="uploadProg" style="display:none;margin:10px 0;">
              <div class="prog-track"><div id="uploadBar" class="prog-fill" style="width:0%;"></div></div>
              <div id="uploadMsg" style="font-size:12px;color:var(--muted);margin-top:4px;"></div>
            </div>

            <div class="row" style="margin-top:10px;">
              <button class="btn btn-primary" type="submit" id="saveGameBtn">حفظ اللعبة ورفع الملفات</button>
              <button class="btn btn-soft" type="button" id="submitReviewBtn" style="display:none;">إرسال للمراجعة اليدوية</button>
            </div>
          </form>
        </div>
      </section>

      <!-- TAB: EARNINGS -->
      <section class="tab-panel" id="tab-earn">
        <div class="card" style="margin-bottom:14px;background:linear-gradient(135deg,rgba(34,197,94,0.08),rgba(56,189,248,0.06));border-color:rgba(34,197,94,0.28);">
          <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h2 style="font-size:16px;font-weight:900;margin:0;">💰 نموذج الربح في الكافي للألعاب</h2>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">نظام شفاف لتقاسم الأرباح بين المطور والمنصة</div>
            </div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span style="padding:4px 10px;border-radius:999px;background:rgba(34,197,94,0.18);color:#4ade80;font-weight:800;font-size:12px;">70% للمطور</span>
              <span style="padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.08);color:var(--muted);font-weight:700;font-size:12px;">30% للمنصة</span>
              <span style="padding:4px 10px;border-radius:999px;background:rgba(251,191,36,0.16);color:#fbbf24;font-weight:800;font-size:12px;">السحب من $10</span>
            </div>
          </div>
          <div class="grid-2" style="gap:10px;margin-bottom:12px;">
            <div style="padding:10px 12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);font-size:12.5px;line-height:1.7;">
              <strong style="display:block;margin-bottom:4px;">مصادر الربح:</strong>
              <div>• <b>إعلانات المكافأة:</b> عند طلب فرصة إضافية داخل اللعبة (الأعلى عائداً).</div>
              <div>• <b>إعلانات البينية و Vignette:</b> بين الجولات وعلى الصفحات.</div>
              <div>• <b>إعلانات البنر:</b> أسفل صفحة اللعب في وضع سطح المكتب.</div>
              <div>• <b>دعم اللاعبين (Tips):</b> كوينز مباشرة من اللاعبين إلى لعبتك.</div>
            </div>
            <div style="padding:10px 12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);font-size:12.5px;">
              <strong style="display:block;margin-bottom:6px;">حاسبة أرباح شهرية تقديرية:</strong>
              <label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px;">عدد جلسات اللعب شهرياً</label>
              <input class="input" id="calcSessions" type="number" min="100" step="500" value="10000" style="margin-bottom:8px;" oninput="window.__ekgCalcRev&&window.__ekgCalcRev()" />
              <div id="calcRevOut" style="font-weight:800;color:#4ade80;font-size:13.5px;">حصتك التقديرية (70%): $10.50 – $31.50 / شهر</div>
              <div style="font-size:11px;color:var(--muted);margin-top:4px;">السحب متاح عبر: بنكيلي، سداد، مصرفي، USDT، PayPal، Wise.</div>
            </div>
          </div>
          <script>
            window.__ekgCalcRev = function () {
              var s = Math.max(0, Number(document.getElementById('calcSessions')?.value || 0));
              var imps = s * 3;
              var low = (imps / 1000) * 0.5 * 0.7;
              var high = (imps / 1000) * 1.5 * 0.7;
              var out = document.getElementById('calcRevOut');
              if (out) out.textContent = 'حصتك التقديرية (70%): $' + low.toFixed(2) + ' – $' + high.toFixed(2) + ' / شهر';
            };
          </script>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="row" style="justify-content:space-between;margin-bottom:10px;">
              <h2 style="font-size:15.5px;font-weight:900;">أرباح الألعاب</h2>
              <button class="btn btn-soft btn-xs" type="button" id="exportCsvBtn">تصدير CSV</button>
            </div>
            <div style="font-size:12px;color:var(--muted);margin-bottom:10px;" id="earnSummaryMeta"></div>
            <div id="earnByGame" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">لا توجد أرباح مسجلة بعد</div></div>
          </div>

          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:10px;">طلب سحب الأرباح</h2>
            <form id="payoutForm">
              <div class="field"><label>المبلغ ($)</label><input class="input" id="poAmt" type="number" step="0.5" min="1" required placeholder="10" /></div>
              <div class="field">
                <label>وسيلة الدفع</label>
                <select class="select" id="poMethod">
                  <option value="bankily">بنكيلي (Bankily)</option>
                  <option value="sedad">سداد (Sedad)</option>
                  <option value="masrvi">مصرفي (Masrvi)</option>
                  <option value="usdt_trc20">USDT (TRC20)</option>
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

      <!-- TAB: TOOLS -->
      <section class="tab-panel" id="tab-tools">
        <div class="card" style="margin-bottom:12px;">
          <div class="row" style="justify-content:space-between;margin-bottom:8px;">
            <h2 style="font-size:15.5px;font-weight:900;">تكامل El-Kafi PlaySDK v3.0</h2>
            <button class="btn btn-primary btn-sm" type="button" id="copySdkTagBtn">نسخ كود SDK</button>
          </div>
          <p style="font-size:12.5px;color:var(--muted);margin-bottom:8px;">ضع هذا السطر داخل <code>&lt;head&gt;</code> لتفعيل الإعلانات، الحفظ السحابي الحقيقي (D1)، لوحات الصدارة، رصد الأعطال، وأزرار اللمس:</p>
          <pre id="sdkTagCode" dir="ltr" style="background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:12px;overflow-x:auto;font-size:12px;color:var(--accent);">&lt;script src="https://games.elkafi.app/play-sdk.js"&gt;&lt;/script&gt;</pre>
          <pre dir="ltr" style="margin-top:8px;background:var(--surface-2);border:1px solid var(--border);border-radius:12px;padding:12px;overflow-x:auto;font-size:11.5px;color:var(--muted);">// Cloud Save (D1)\nawait ElKafiPlaySDK.cloud.set({ level: 3, coins: 150 });\nconst save = await ElKafiPlaySDK.cloud.get();\n// Submit Score (Anti-Cheat)\nawait ElKafiPlaySDK.score.submit(1250);\n// Rewarded Ad\nconst ad = await ElKafiPlaySDK.ad.rewardedBreak();</pre>
        </div>
        <div class="grid-2">
          <div class="card">
            <h2 style="font-size:15.5px;font-weight:900;margin-bottom:6px;">مختبر ضغط الملفات (Gzip)</h2>
            <p style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">اختبر نسبة توفير الحجم الفعلية لملفات HTML/JS/CSS/JSON/SVG.</p>
            <input class="input" id="gzLabInput" type="file" multiple />
            <div id="gzLabOut" style="margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:12.5px;"></div>
          </div>

          <div class="card">
            <div class="row" style="justify-content:space-between;margin-bottom:6px;">
              <h2 style="font-size:15.5px;font-weight:900;">سجل أخطاء التشغيل (Telemetry)</h2>
              <button class="btn btn-danger btn-xs" type="button" id="clearErrBtn" style="display:none;">مسح السجل</button>
            </div>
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
            <button class="btn btn-soft btn-xs" type="button" data-devsize="360x640">هاتف عمودي</button>
            <button class="btn btn-soft btn-xs" type="button" data-devsize="640x360">هاتف أفقي</button>
            <button class="btn btn-soft btn-xs" type="button" data-devsize="100%x520">كمبيوتر</button>
            <a class="btn btn-soft btn-xs" id="simOpenNew" target="_blank" rel="noopener">فتح مباشر</a>
            <button class="btn btn-danger btn-xs" type="button" id="simCloseBtn">إغلاق</button>
          </div>
        </div>
        <div style="display:flex;justify-content:center;background:#000;border-radius:14px;padding:10px;overflow:auto;">
          <iframe id="simFrame" style="width:100%;height:520px;border:0;border-radius:10px;background:#111520;" sandbox="allow-scripts allow-same-origin allow-pointer-lock"></iframe>
        </div>
      </div>
    </div>

    <!-- Version Manager Modal -->
    <div class="modal-bg" id="verModal">
      <div class="modal-box" style="max-width:620px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="verTitle">إدارة الإصدارات</strong>
          <button class="btn btn-soft btn-xs" type="button" id="verCloseBtn">إغلاق</button>
        </div>
        <form id="newVerForm" class="row" style="margin-bottom:12px;">
          <input class="input" id="newVerTag" placeholder="مثال: 1.1.0" required style="flex:1;min-width:120px;" />
          <button class="btn btn-primary btn-sm" type="submit">+ إنشاء إصدار جديد</button>
        </form>
        <div id="verList" style="display:flex;flex-direction:column;gap:8px;"><div class="empty">جاري التحميل...</div></div>
      </div>
    </div>

    <!-- Analytics Modal -->
    <div class="modal-bg" id="anaModal">
      <div class="modal-box" style="max-width:680px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="anaTitle">تحليلات اللعبة</strong>
          <button class="btn btn-soft btn-xs" type="button" id="anaCloseBtn">إغلاق</button>
        </div>
        <div id="anaBody"><div class="empty">جاري التحميل...</div></div>
      </div>
    </div>

    <!-- Pre-flight Audit Modal -->
    <div class="modal-bg" id="auditModal">
      <div class="modal-box" style="max-width:560px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="auditTitle">فحص جاهزية اللعبة</strong>
          <button class="btn btn-soft btn-xs" type="button" id="auditCloseBtn">إغلاق</button>
        </div>
        <div id="auditBody"><div class="empty">جاري الفحص...</div></div>
      </div>
    </div>

    <!-- Per-Game Achievements Modal -->
    <div class="modal-bg" id="achModal">
      <div class="modal-box" style="max-width:600px;">
        <div class="row" style="justify-content:space-between;margin-bottom:10px;">
          <strong id="achTitle">إنجازات اللعبة (PlaySDK v3.1)</strong>
          <button class="btn btn-soft btn-xs" type="button" id="achCloseBtn">إغلاق</button>
        </div>
        <form id="achForm" style="margin-bottom:12px;">
          <div class="grid-2">
            <div class="field"><label>كود الإنجاز (إنجليزي)</label><input class="input" id="gaCode" required placeholder="first_win" /></div>
            <div class="field"><label>اسم الإنجاز (عربي)</label><input class="input" id="gaTitle" required placeholder="أول فوز" /></div>
          </div>
          <div class="grid-3">
            <div class="field"><label>أيقونة</label><input class="input" id="gaIcon" value="🏅" maxlength="8" /></div>
            <div class="field"><label>مكافأة XP</label><input class="input" id="gaXp" type="number" min="5" max="100" value="25" /></div>
            <div class="field"><label>الوصف</label><input class="input" id="gaDesc" placeholder="افتحه عند الفوز" /></div>
          </div>
          <button class="btn btn-primary btn-sm" type="submit">+ إضافة الإنجاز</button>
        </form>
        <div id="gaList" style="display:flex;flex-direction:column;gap:8px;"></div>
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
      let activeVerGameId = '';

      function switchTab(name) {
        document.querySelectorAll('#devTabs .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + name));
      }
      $('devTabs').addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (b) switchTab(b.dataset.tab);
      });
      $('goUploadBtn').addEventListener('click', () => { resetForm(); switchTab('upload'); });

      // Pure-JS ZIP Extractor (Central Directory + DecompressionStream 'deflate-raw', zero external libs!)
      async function extractZip(file) {
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const view = new DataView(buf);
        // Find End of Central Directory (0x06054b50)
        let eocd = -1;
        for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
          if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
        }
        if (eocd === -1) throw new Error('ملف ZIP غير صالح');
        const totalEntries = view.getUint16(eocd + 10, true);
        let cdOffset = view.getUint32(eocd + 16, true);
        const decoder = new TextDecoder();
        const extracted = [];

        for (let i = 0; i < totalEntries; i++) {
          if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
          const method = view.getUint16(cdOffset + 10, true);
          const compSize = view.getUint32(cdOffset + 20, true);
          const nameLen = view.getUint16(cdOffset + 28, true);
          const extraLen = view.getUint16(cdOffset + 30, true);
          const commentLen = view.getUint16(cdOffset + 32, true);
          const localHeaderOffset = view.getUint32(cdOffset + 42, true);
          const rawName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen)).replace(/\\\\/g, '/');
          cdOffset += 46 + nameLen + extraLen + commentLen;

          if (rawName.endsWith('/') || rawName.startsWith('__MACOSX/') || rawName.includes('..')) continue;
          const lNameLen = view.getUint16(localHeaderOffset + 26, true);
          const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
          const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
          const compData = bytes.subarray(dataStart, dataStart + compSize);

          let plainData;
          if (method === 0) {
            plainData = compData.slice().buffer;
          } else if (method === 8) {
            if (typeof DecompressionStream === 'undefined') throw new Error('المتصفح لا يدعم فك ضغط ZIP، ارفع الملفات مباشرة');
            const ds = new DecompressionStream('deflate-raw');
            const w = ds.writable.getWriter();
            w.write(compData);
            w.close();
            plainData = await new Response(ds.readable).arrayBuffer();
          } else {
            continue;
          }
          extracted.push({ relPath: rawName, blob: new Blob([plainData]) });
        }
        // Strip single common root folder if present (e.g., my-game/index.html -> index.html)
        if (extracted.length > 0 && extracted.every((e) => e.relPath.includes('/'))) {
          const firstDir = extracted[0].relPath.split('/')[0] + '/';
          if (extracted.every((e) => e.relPath.startsWith(firstDir))) {
            extracted.forEach((e) => { e.relPath = e.relPath.slice(firstDir.length); });
          }
        }
        return extracted.filter((e) => e.relPath);
      }

      async function uploadFormWithRetry(url, formData, tries = 3) {
        let lastErr;
        for (let i = 0; i < tries; i++) {
          try { return await window.ekgApi(url, { method: 'POST', isForm: true, body: formData }); }
          catch (err) {
            lastErr = err;
            if (err.status && err.status >= 400 && err.status < 500) throw err;
            await new Promise((r) => setTimeout(r, 800 * (i + 1)));
          }
        }
        throw lastErr;
      }

      $('gCover').addEventListener('change', async () => {
        compressedCoverBlob = null;
        const f = $('gCover').files[0];
        if (!f) { $('coverPrev').style.display = 'none'; $('coverInfo').textContent = ''; return; }
        const rawKb = Math.round(f.size / 1024);
        const url = URL.createObjectURL(f);
        $('coverPrev').src = url; $('coverPrev').style.display = 'block';
        try {
          const img = new Image(); img.src = url;
          await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
          const scale = Math.min(1, 960 / img.width);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const blob = await new Promise((res) => c.toBlob(res, 'image/webp', 0.8));
          if (blob && blob.size < f.size) {
            compressedCoverBlob = blob;
            $('coverInfo').textContent = 'تم ضغط الغلاف محلياً: ' + rawKb + ' KB ← ' + Math.round(blob.size / 1024) + ' KB (WebP)';
          } else $('coverInfo').textContent = 'حجم الغلاف: ' + rawKb + ' KB';
        } catch { $('coverInfo').textContent = 'حجم الغلاف: ' + rawKb + ' KB'; }
      });

      $('gFiles').addEventListener('change', () => {
        const files = Array.from($('gFiles').files || []);
        if (!files.length) { $('preflightOut').textContent = ''; return; }
        const hasHtml = files.some((f) => f.name.toLowerCase().endsWith('.html') || f.name.toLowerCase().endsWith('.htm'));
        const hasZip = files.some((f) => f.name.toLowerCase().endsWith('.zip'));
        const totalKb = Math.round(files.reduce((s, f) => s + f.size, 0) / 1024);
        const warns = [];
        if (!hasHtml && !hasZip) warns.push('تنبيه: لا يوجد index.html أو ملف .zip');
        if (totalKb > 25 * 1024) warns.push('تحذير: الحجم يتجاوز 25MB');
        $('preflightOut').style.color = warns.length ? 'var(--warn)' : 'var(--ok)';
        $('preflightOut').textContent = files.length + ' ملف (' + totalKb + ' KB) — ' + (warns.length ? warns.join(' • ') : (hasZip ? 'سيتم فك ضغط ZIP ورفع الملفات تلقائياً ✓' : 'جاهز للرفع بنجاح ✓'));
      });

      $('copySdkTagBtn').addEventListener('click', async () => {
        const tag = $('sdkTagCode').textContent.trim();
        if (navigator.clipboard) await navigator.clipboard.writeText(tag).catch(() => {});
        window.ekgToast('تم نسخ كود El-Kafi PlaySDK v3.0');
      });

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
          w.write(new Uint8Array(buf)); w.close();
          const gz = await new Response(cs.readable).arrayBuffer();
          const pct = buf.byteLength ? Math.round((1 - gz.byteLength / buf.byteLength) * 100) : 0;
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:space-between;padding:7px 10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);';
          row.innerHTML = '<span>' + window.ekgEsc(f.name) + '</span><strong style="color:' + (pct > 0 ? 'var(--ok)' : 'var(--muted)') + ';">' + Math.round(buf.byteLength / 1024) + 'KB → ' + Math.round(gz.byteLength / 1024) + 'KB (' + (pct > 0 ? '-' + pct + '%' : 'ثابت') + ')</strong>';
          out.appendChild(row);
        }
      });

      function statusBadge(st) {
        if (st === 'live') return '<span class="badge badge-ok">منشورة</span>';
        if (st === 'pending_review') return '<span class="badge badge-warn">قيد المراجعة</span>';
        if (st === 'rejected' || st === 'changes_requested') return '<span class="badge badge-danger">تحتاج تعديل</span>';
        if (st === 'suspended') return '<span class="badge badge-danger">موقوفة</span>';
        return '<span class="badge">مسودة</span>';
      }

      async function loadGames() {
        const d = await window.ekgApi('/api/dev/games');
        myGames = d.games || [];
        $('dKpiGames').textContent = myGames.length;
        $('dKpiLive').textContent = myGames.filter((g) => g.status === 'live').length;
        const errSel = $('errGameSel');
        errSel.innerHTML = '<option value="">اختر لعبة...</option>' + myGames.map((g) => '<option value="' + window.ekgEsc(g.id) + '">' + window.ekgEsc(g.title_ar) + (g.open_errors ? ' (' + g.open_errors + ' خطأ)' : '') + '</option>').join('');
        if (!myGames.length) {
          $('gamesList').innerHTML = '<div class="card empty">لم ترفع أي لعبة بعد. اضغط «+ لعبة جديدة» للبدء.</div>';
          return;
        }
        $('gamesList').innerHTML = myGames.map((g) => {
          const note = g.last_feedback || g.feedback_note || '';
          return '<div class="card">' +
            '<div class="row" style="justify-content:space-between;align-items:flex-start;">' +
            '<div class="row" style="flex:1;min-width:220px;">' +
            (g.thumbnail_url ? '<img src="' + window.ekgEsc(g.thumbnail_url) + '" alt="" style="width:76px;height:54px;object-fit:cover;border-radius:12px;background:var(--surface-2);" />' : '<div style="width:76px;height:54px;border-radius:12px;background:var(--surface-2);display:flex;align-items:center;justify-content:center;font-size:22px;">🎮</div>') +
            '<div><div class="row" style="gap:6px;"><strong style="font-size:15px;">' + window.ekgEsc(g.title_ar) + '</strong>' + statusBadge(g.status) +
            (g.open_errors ? '<span class="badge badge-danger">' + g.open_errors + ' خطأ</span>' : '') + '</div>' +
            '<div style="font-size:12px;color:var(--muted);margin-top:2px;">' + (g.plays_count || 0) + ' جلسة' + (g.avg_rating ? ' • ★ ' + Number(g.avg_rating).toFixed(1) : '') + (g.latest_version_tag ? ' • v' + window.ekgEsc(g.latest_version_tag) : '') + '</div></div></div>' +
            '<div class="row">' +
            '<button class="btn btn-soft btn-xs" type="button" data-prev="' + g.id + '">معاينة</button>' +
            '<button class="btn btn-soft btn-xs" type="button" data-ana="' + g.id + '">تحليلات</button>' +
            '<button class="btn btn-soft btn-xs" type="button" data-vers="' + g.id + '">الإصدارات</button>' +
            '<button class="btn btn-cyan btn-xs" type="button" data-audit="' + g.id + '">فحص</button>' +
            '<button class="btn btn-soft btn-xs" type="button" data-gach="' + g.id + '">إنجازات</button>' +
            '<button class="btn btn-soft btn-xs" type="button" data-edit="' + g.id + '">تعديل</button>' +
            (g.status !== 'live' ? '<button class="btn btn-primary btn-xs" type="button" data-sub="' + g.id + '">إرسال للمراجعة</button>' : '') +
            (g.status !== 'live' ? '<button class="btn btn-danger btn-xs" type="button" data-del="' + g.id + '">حذف</button>' : '') +
            '</div></div>' +
            (note ? '<div style="margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.35);font-size:12.5px;"><strong>ملاحظة الإدارة:</strong> ' + window.ekgEsc(note) + '</div>' : '') +
            '</div>';
        }).join('');
      }

      async function loadEarnings() {
        const d = await window.ekgApi('/api/dev/earnings');
        earningsData = d;
        const s = d.summary || {};
        $('dKpiAvail').textContent = '$' + Number(s.availableUsd || 0).toFixed(2);
        $('dKpiImpr').textContent = s.impressions || 0;
        $('earnSummaryMeta').textContent = 'المؤكد للسحب: $' + Number(s.confirmedUsd ?? s.availableUsd ?? 0).toFixed(2) + ' • التقديري (للعرض): $' + Number(s.estimatedUsd || 0).toFixed(2) + ' • دعم اللاعبين: ' + Number(s.tipCoins || 0) + ' كوينز • نسبة المطور: ' + (s.revSharePercent || 70) + '% • الحد الأدنى للسحب: $' + (s.minPayoutUsd || 10);
        const bg = d.byGame || [];
        $('earnByGame').innerHTML = bg.length ? bg.map((r) =>
          '<div class="row" style="justify-content:space-between;padding:8px 10px;border-radius:10px;background:var(--surface-2);">' +
          '<strong>' + window.ekgEsc(r.title_ar) + '</strong><span style="color:var(--accent);font-weight:800;">$' + Number(r.earned_usd || 0).toFixed(2) + ' (' + (r.impressions || 0) + ')</span></div>'
        ).join('') : '<div class="empty">لا توجد أرباح مسجلة بعد</div>';
        const po = d.payouts || [];
        $('payoutHistory').innerHTML = po.map((p) =>
          '<div style="padding:8px 10px;border-radius:10px;background:var(--surface-2);font-size:12px;">' +
          '<div class="row" style="justify-content:space-between;"><span>$' + p.amount_usd + ' • ' + window.ekgEsc(p.method) + ' • ' + window.ekgEsc(p.destination) + '</span><span class="badge badge-gold">' + window.ekgEsc(p.status) + '</span></div>' +
          (p.note ? '<div style="color:var(--muted);margin-top:3px;">ملاحظة: ' + window.ekgEsc(p.note) + '</div>' : '') + '</div>'
        ).join('');
      }

      $('exportCsvBtn').addEventListener('click', () => {
        const rows = (earningsData && earningsData.byGame) || [];
        const lines = ['\\uFEFFاللعبة,الظهورات,الأرباح USD'];
        for (const r of rows) lines.push('"' + String(r.title_ar || '').replace(/"/g, '""') + '",' + (r.impressions || 0) + ',' + Number(r.earned_usd || 0).toFixed(4));
        const blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'elkafi-earnings.csv'; a.click();
      });

      // Telemetry Viewer
      async function loadErrors(gid) {
        if (!gid) { $('errListOut').innerHTML = '<div class="empty">اختر لعبة</div>'; $('clearErrBtn').style.display = 'none'; return; }
        $('clearErrBtn').style.display = 'inline-flex';
        try {
          const d = await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/errors');
          const list = d.errors || [];
          $('errListOut').innerHTML = list.length ? list.map((er) =>
            '<div style="padding:8px 10px;border-radius:10px;background:' + (er.resolved ? 'var(--surface-2)' : 'rgba(248,113,113,.1)') + ';border:1px solid ' + (er.resolved ? 'var(--border)' : 'rgba(248,113,113,.3)') + ';">' +
            '<div class="row" style="justify-content:space-between;"><strong style="color:' + (er.resolved ? 'var(--muted)' : 'var(--danger)') + ';font-size:12px;">' + window.ekgEsc(er.message) + '</strong>' +
            '<span class="badge">' + (er.occurrences || 1) + '×</span></div>' +
            '<div class="row" style="justify-content:space-between;margin-top:4px;font-size:11px;color:var(--muted);">' +
            '<span>' + window.ekgEsc(er.source || '') + (er.line ? ':' + er.line : '') + '</span>' +
            (er.resolved ? '<span class="badge badge-ok">تم الحل</span>' : '<button class="btn btn-ok btn-xs" type="button" data-reserr="' + window.ekgEsc(er.id) + '">تحديد كمحلول</button>') +
            '</div></div>'
          ).join('') : '<div class="empty">ممتاز! لا توجد أخطاء مسجلة لهذه اللعبة.</div>';
        } catch (err) { window.ekgToast(err.message); }
      }
      $('errGameSel').addEventListener('change', () => loadErrors($('errGameSel').value));
      $('errListOut').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-reserr]');
        if (!b) return;
        const gid = $('errGameSel').value;
        await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/errors/' + encodeURIComponent(b.dataset.reserr) + '/resolve', { method: 'POST' });
        loadErrors(gid); loadGames();
      });
      $('clearErrBtn').addEventListener('click', async () => {
        const gid = $('errGameSel').value;
        if (!gid || !confirm('مسح جميع سجلات الأخطاء لهذه اللعبة؟')) return;
        await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/errors', { method: 'DELETE' });
        loadErrors(gid); loadGames();
      });

      function resetForm() {
        $('gameForm').reset();
        $('editGameId').value = '';
        $('editVersionId').value = '';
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
        const btn = $('aiDescBtn'); btn.disabled = true; btn.textContent = 'جاري التوليد...';
        try {
          const d = await window.ekgApi('/api/dev/ai/describe', { method: 'POST', body: { titleAr, category: $('gCat').value } });
          if (d.descriptionAr) { $('gDesc').value = d.descriptionAr; window.ekgToast('تم توليد الوصف بـ AI'); }
        } catch (err) { window.ekgToast(err.message); }
        finally { btn.disabled = false; btn.textContent = '✨ توليد الوصف بـ AI'; }
      });

      $('gameForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('saveGameBtn'); btn.disabled = true;
        $('uploadProg').style.display = 'block';
        $('uploadBar').style.width = '12%';
        $('uploadMsg').textContent = 'جاري حفظ بيانات اللعبة...';
        try {
          let gid = $('editGameId').value;
          let vid = $('editVersionId').value;
          const tAr = $('gTitleAr').value.trim();
          const tEn = $('gTitleEn').value.trim() || tAr;
          const meta = { titleAr: tAr, titleEn: tEn, category: $('gCat').value, orientation: $('gOrient').value, descriptionAr: $('gDesc').value, versionTag: $('gVer').value || '1.0.0' };
          if (gid) {
            await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid), { method: 'PUT', body: meta });
          } else {
            const c = await window.ekgApi('/api/dev/games', { method: 'POST', body: meta });
            gid = c.gameId; vid = c.versionId || '';
            $('editGameId').value = gid; $('editVersionId').value = vid;
          }
          $('uploadBar').style.width = '30%';
          const coverFile = $('gCover').files[0];
          if (coverFile) {
            $('uploadMsg').textContent = 'جاري رفع صورة الغلاف...';
            const fd = new FormData();
            fd.append('gameId', gid);
            if (compressedCoverBlob) fd.append('file', compressedCoverBlob, 'cover.webp');
            else fd.append('file', new Blob([await coverFile.arrayBuffer()], { type: coverFile.type || 'image/png' }), coverFile.name);
            await uploadFormWithRetry('/api/dev/upload/cover', fd);
          }
          $('uploadBar').style.width = '45%';

          const rawFiles = Array.from($('gFiles').files || []);
          const queue = [];
          for (const f of rawFiles) {
            if (f.name.toLowerCase().endsWith('.zip')) {
              $('uploadMsg').textContent = 'جاري فك ضغط ' + f.name + '...';
              const items = await extractZip(f);
              items.forEach((it) => queue.push({ relPath: it.relPath, blob: it.blob }));
            } else {
              queue.push({ relPath: f.name, blob: new Blob([await f.arrayBuffer()], { type: f.type || 'application/octet-stream' }) });
            }
          }
          const verTag = $('gVer').value || '1.0.0';
          for (let i = 0; i < queue.length; i++) {
            const item = queue[i];
            $('uploadMsg').textContent = 'رفع ' + (i + 1) + '/' + queue.length + ': ' + item.relPath;
            const fd = new FormData();
            fd.append('gameId', gid);
            if (vid) fd.append('versionId', vid);
            fd.append('versionTag', verTag);
            fd.append('relPath', item.relPath);
            fd.append('file', item.blob, item.relPath.split('/').pop() || 'file');
            const res = await uploadFormWithRetry('/api/dev/upload/game-file', fd);
            if (res && res.versionId) { vid = res.versionId; $('editVersionId').value = vid; }
            $('uploadBar').style.width = Math.round(45 + ((i + 1) / queue.length) * 55) + '%';
          }
          $('uploadBar').style.width = '100%';
          $('uploadMsg').textContent = queue.length ? ('تم رفع ' + queue.length + ' ملف بنجاح ✓') : 'تم حفظ البيانات بنجاح ✓';
          $('submitReviewBtn').style.display = 'inline-flex';
          window.ekgToast('تم الحفظ ورفع الملفات بنجاح');
          await loadGames();
        } catch (err) {
          $('uploadMsg').textContent = 'تعذر الإكمال: ' + err.message;
          window.ekgToast(err.message);
        } finally { btn.disabled = false; }
      });

      $('submitReviewBtn').addEventListener('click', async () => {
        const gid = $('editGameId').value;
        if (!gid) return;
        try {
          await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/submit', { method: 'POST', body: { versionId: $('editVersionId').value || undefined } });
          window.ekgToast('أُرسلت اللعبة للمراجعة اليدوية');
          await loadGames(); switchTab('games');
        } catch (err) { window.ekgToast(err.message); }
      });

      // Version Manager
      async function openVersions(gid) {
        activeVerGameId = gid;
        const g = myGames.find((x) => x.id === gid);
        $('verTitle').textContent = 'إصدارات: ' + (g ? g.title_ar : '');
        $('verModal').classList.add('open');
        $('verList').innerHTML = '<div class="empty">جاري التحميل...</div>';
        const d = await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/versions');
        const list = d.versions || [];
        $('verList').innerHTML = list.length ? list.map((v) => {
          const isActive = v.id === d.activeVersionId;
          return '<div class="card" style="padding:12px;"><div class="row" style="justify-content:space-between;">' +
            '<div><strong>v' + window.ekgEsc(v.version_tag) + '</strong> ' + statusBadge(v.status === 'approved' ? 'live' : v.status) + (isActive ? ' <span class="badge badge-cyan">النشط حالياً</span>' : '') +
            '<div style="font-size:11.5px;color:var(--muted);">' + (v.bundle_size_kb || 0) + ' KB • ' + window.ekgTimeAgo(v.created_at) + '</div></div>' +
            '<div class="row">' +
            '<button class="btn btn-soft btn-xs" type="button" data-vprev="' + v.id + '">معاينة</button>' +
            '<button class="btn btn-soft btn-xs" type="button" data-vup="' + v.id + '" data-vtag="' + window.ekgEsc(v.version_tag) + '">رفع ملفات</button>' +
            (v.status === 'draft' ? '<button class="btn btn-primary btn-xs" type="button" data-vsub="' + v.id + '">إرسال</button>' : '') +
            (v.status === 'approved' && !isActive ? '<button class="btn btn-ok btn-xs" type="button" data-vroll="' + v.id + '">تراجع لهذا</button>' : '') +
            '</div></div>' +
            (v.review_note ? '<div style="margin-top:6px;font-size:12px;color:var(--muted);">ملاحظة المراجع: ' + window.ekgEsc(v.review_note) + '</div>' : '') + '</div>';
        }).join('') : '<div class="empty">لا توجد إصدارات</div>';
      }
      $('newVerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/dev/games/' + encodeURIComponent(activeVerGameId) + '/versions', { method: 'POST', body: { versionTag: $('newVerTag').value } });
          $('newVerTag').value = '';
          window.ekgToast('تم إنشاء إصدار جديد');
          openVersions(activeVerGameId);
        } catch (err) { window.ekgToast(err.message); }
      });
      $('verList').addEventListener('click', async (e) => {
        const vp = e.target.closest('[data-vprev]');
        if (vp) {
          const d = await window.ekgApi('/api/dev/games/' + encodeURIComponent(activeVerGameId) + '/preview?versionId=' + encodeURIComponent(vp.dataset.vprev));
          $('simTitle').textContent = d.titleAr + ' v' + d.versionTag;
          $('simFrame').src = d.previewUrl; $('simOpenNew').href = d.previewUrl;
          $('simModal').classList.add('open'); return;
        }
        const vu = e.target.closest('[data-vup]');
        if (vu) {
          const g = myGames.find((x) => x.id === activeVerGameId);
          $('verModal').classList.remove('open');
          if (g) {
            $('editGameId').value = g.id; $('editVersionId').value = vu.dataset.vup;
            $('gTitleAr').value = g.title_ar || ''; $('gTitleEn').value = g.title_en || '';
            $('gCat').value = g.category || 'arcade'; $('gOrient').value = g.orientation || 'any';
            $('gDesc').value = g.description_ar || ''; $('gVer').value = vu.dataset.vtag || '1.0.0';
            $('formHeading').textContent = 'رفع ملفات: ' + g.title_ar + ' (v' + vu.dataset.vtag + ')';
            $('submitReviewBtn').style.display = 'inline-flex';
            switchTab('upload');
          }
          return;
        }
        const vs = e.target.closest('[data-vsub]');
        if (vs) {
          await window.ekgApi('/api/dev/games/' + encodeURIComponent(activeVerGameId) + '/submit', { method: 'POST', body: { versionId: vs.dataset.vsub } });
          window.ekgToast('تم إرسال الإصدار للمراجعة'); openVersions(activeVerGameId); loadGames(); return;
        }
        const vr = e.target.closest('[data-vroll]');
        if (vr && confirm('العودة إلى هذا الإصدار المعتمد فوراً؟')) {
          await window.ekgApi('/api/dev/games/' + encodeURIComponent(activeVerGameId) + '/rollback', { method: 'POST', body: { versionId: vr.dataset.vroll } });
          window.ekgToast('تم التراجع إلى الإصدار بنجاح'); openVersions(activeVerGameId);
        }
      });
      $('verCloseBtn').addEventListener('click', () => $('verModal').classList.remove('open'));

      // Analytics Modal with SVG Chart
      async function openAnalytics(gid) {
        $('anaModal').classList.add('open');
        $('anaBody').innerHTML = '<div class="empty">جاري التحميل...</div>';
        const d = await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/analytics');
        $('anaTitle').textContent = 'تحليلات: ' + (d.game ? d.game.title_ar : '');
        const daily = d.daily || [];
        const maxP = Math.max(1, ...daily.map((x) => Number(x.plays || 0)));
        const bars = daily.map((x, i) => {
          const h = Math.max(4, Math.round((Number(x.plays || 0) / maxP) * 90));
          const xPos = i * (100 / Math.max(1, daily.length));
          return '<rect x="' + (xPos + 0.6) + '%" y="' + (100 - h) + '" width="' + Math.max(2, (88 / Math.max(1, daily.length))) + '%" height="' + h + '" rx="4" fill="#d4a853"><title>' + x.day + ': ' + x.plays + ' جلسة</title></rect>';
        }).join('');
        const devHtml = (d.devices || []).map((dv) => '<span class="badge">' + (dv.device_type === 'mobile' ? '📱 هاتف' : '💻 كمبيوتر') + ': ' + dv.c + '</span>').join('');
        const avgSec = Number(d.avgSessionSec || 0);
        const avgFmt = avgSec >= 60 ? (Math.floor(avgSec / 60) + 'د ' + (avgSec % 60) + 'ث') : (avgSec ? (avgSec + 'ث') : '—');
        $('anaBody').innerHTML =
          '<div class="kpi-grid" style="grid-template-columns:repeat(2,1fr);">' +
          '<div class="kpi"><div class="kpi-val">' + (d.game.plays_count || 0) + '</div><div class="kpi-lbl">إجمالي الجلسات</div></div>' +
          '<div class="kpi"><div class="kpi-val">' + avgFmt + '</div><div class="kpi-lbl">متوسط مدة اللعب</div></div>' +
          '<div class="kpi"><div class="kpi-val">' + (d.rankedPlayers || 0) + '</div><div class="kpi-lbl">لاعبون في الصدارة</div></div>' +
          '<div class="kpi"><div class="kpi-val">' + (d.avgRating ? d.avgRating.toFixed(1) : '—') + '</div><div class="kpi-lbl">التقييم (' + (d.ratingsCount || 0) + ')</div></div>' +
          '<div class="kpi" style="grid-column:span 2;"><div class="kpi-val" style="color:' + (d.openErrors ? 'var(--danger)' : 'var(--ok)') + ';">' + (d.openErrors || 0) + '</div><div class="kpi-lbl">أخطاء مفتوحة</div></div></div>' +
          '<div class="card" style="padding:12px;margin-bottom:10px;"><strong style="font-size:13px;">الجلسات خلال آخر 14 يوماً</strong>' +
          (daily.length ? '<svg viewBox="0 0 100 105" preserveAspectRatio="none" style="width:100%;height:120px;margin-top:8px;">' + bars + '</svg>' : '<div class="empty">لا توجد بيانات يومية بعد</div>') +
          '</div><div class="row">' + (devHtml || '<span class="badge">لا توجد بيانات أجهزة بعد</span>') + '</div>';
      }
      $('anaCloseBtn').addEventListener('click', () => $('anaModal').classList.remove('open'));

      let activeAchGameId = '';
      async function openAudit(gid) {
        $('auditModal').classList.add('open');
        $('auditBody').innerHTML = '<div class="empty">جاري فحص ملفات اللعبة في R2...</div>';
        try {
          const d = await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/audit');
          const clr = d.score >= 80 ? 'var(--ok)' : (d.score >= 50 ? 'var(--warn)' : 'var(--danger)');
          $('auditBody').innerHTML =
            '<div style="text-align:center;margin-bottom:12px;"><div style="font-size:38px;font-weight:900;color:' + clr + ';">' + d.score + '%</div>' +
            '<div style="font-size:12px;color:var(--muted);">درجة الجاهزية • ' + (d.fileCount || 0) + ' ملف في R2</div></div>' +
            '<div style="display:flex;flex-direction:column;gap:7px;">' + (d.checks || []).map((c) =>
              '<div class="row" style="justify-content:space-between;padding:8px 11px;border-radius:10px;background:var(--surface-2);">' +
              '<div><strong style="font-size:13px;">' + (c.ok ? '✅ ' : '⚠️ ') + window.ekgEsc(c.label) + '</strong>' +
              (!c.ok && c.hint ? '<div style="font-size:11px;color:var(--muted);">' + window.ekgEsc(c.hint) + '</div>' : '') + '</div></div>'
            ).join('') + '</div>';
        } catch (err) { $('auditBody').innerHTML = '<div class="empty">' + window.ekgEsc(err.message) + '</div>'; }
      }
      $('auditCloseBtn').addEventListener('click', () => $('auditModal').classList.remove('open'));

      async function openGameAchievements(gid) {
        activeAchGameId = gid;
        $('achModal').classList.add('open');
        const d = await window.ekgApi('/api/dev/games/' + encodeURIComponent(gid) + '/achievements').catch(() => ({ achievements: [] }));
        const list = d.achievements || [];
        $('gaList').innerHTML = list.length ? list.map((a) =>
          '<div class="row" style="justify-content:space-between;padding:8px 11px;border-radius:10px;background:var(--surface-2);">' +
          '<div><strong>' + a.icon + ' ' + window.ekgEsc(a.title_ar) + '</strong> <span class="badge">' + window.ekgEsc(a.code) + '</span> <span class="badge badge-gold">+' + a.xp_reward + ' XP</span>' +
          '<div style="font-size:11px;color:var(--muted);">ElKafiPlaySDK.achievements.unlock(\\'' + window.ekgEsc(a.code) + '\\')</div></div>' +
          '<button class="btn btn-danger btn-xs" type="button" data-gadel="' + window.ekgEsc(a.id) + '">حذف</button></div>'
        ).join('') : '<div class="empty">لا توجد إنجازات مخصصة لهذه اللعبة بعد</div>';
      }
      $('achCloseBtn').addEventListener('click', () => $('achModal').classList.remove('open'));
      $('achForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.ekgApi('/api/dev/games/' + encodeURIComponent(activeAchGameId) + '/achievements', {
            method: 'POST', body: { code: $('gaCode').value, titleAr: $('gaTitle').value, icon: $('gaIcon').value, xpReward: Number($('gaXp').value), descriptionAr: $('gaDesc').value }
          });
          $('achForm').reset(); $('gaIcon').value = '🏅'; $('gaXp').value = '25';
          window.ekgToast('تم إضافة الإنجاز'); openGameAchievements(activeAchGameId);
        } catch (err) { window.ekgToast(err.message); }
      });
      $('gaList').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-gadel]');
        if (!b) return;
        await window.ekgApi('/api/dev/games/' + encodeURIComponent(activeAchGameId) + '/achievements/' + encodeURIComponent(b.dataset.gadel), { method: 'DELETE' });
        openGameAchievements(activeAchGameId);
      });

      $('gamesList').addEventListener('click', async (e) => {
        const aud = e.target.closest('[data-audit]');
        if (aud) { openAudit(aud.dataset.audit); return; }
        const gac = e.target.closest('[data-gach]');
        if (gac) { openGameAchievements(gac.dataset.gach); return; }
        const prev = e.target.closest('[data-prev]');
        if (prev) {
          try {
            const d = await window.ekgApi('/api/dev/games/' + encodeURIComponent(prev.dataset.prev) + '/preview');
            $('simTitle').textContent = d.titleAr || 'معاينة';
            $('simFrame').src = d.previewUrl; $('simOpenNew').href = d.previewUrl;
            $('simFrame').style.width = '100%'; $('simFrame').style.height = '520px';
            $('simModal').classList.add('open');
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const ana = e.target.closest('[data-ana]');
        if (ana) { openAnalytics(ana.dataset.ana); return; }
        const vers = e.target.closest('[data-vers]');
        if (vers) { openVersions(vers.dataset.vers); return; }
        const ed = e.target.closest('[data-edit]');
        if (ed) {
          const g = myGames.find((x) => x.id === ed.dataset.edit);
          if (!g) return;
          $('editGameId').value = g.id;
          $('editVersionId').value = g.latest_version_id || '';
          $('formHeading').textContent = 'تعديل: ' + g.title_ar;
          $('gTitleAr').value = g.title_ar || '';
          $('gTitleEn').value = g.title_en || '';
          $('gCat').value = g.category || 'arcade';
          $('gOrient').value = g.orientation || 'any';
          $('gVer').value = g.latest_version_tag || '1.0.0';
          $('gDesc').value = g.description_ar || '';
          $('submitReviewBtn').style.display = 'inline-flex';
          switchTab('upload');
          return;
        }
        const sub = e.target.closest('[data-sub]');
        if (sub) {
          try {
            await window.ekgApi('/api/dev/games/' + encodeURIComponent(sub.dataset.sub) + '/submit', { method: 'POST', body: {} });
            window.ekgToast('تم إرسال اللعبة للمراجعة'); await loadGames();
          } catch (err) { window.ekgToast(err.message); }
          return;
        }
        const del = e.target.closest('[data-del]');
        if (del && confirm('هل أنت متأكد من حذف هذه اللعبة؟')) {
          try {
            await window.ekgApi('/api/dev/games/' + encodeURIComponent(del.dataset.del), { method: 'DELETE' });
            window.ekgToast('تم حذف اللعبة'); await loadGames();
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
          await window.ekgApi('/api/dev/payouts', { method: 'POST', body: { amountUsd: Number($('poAmt').value), method: $('poMethod').value, destination: $('poDest').value } });
          $('payoutForm').reset();
          window.ekgToast('تم إرسال طلب السحب بنجاح'); await loadEarnings();
        } catch (err) { window.ekgToast(err.message); }
      });

      await Promise.all([loadGames(), loadEarnings()]);
    })();
  `;

  return renderLayout({ title: 'استوديو المطور', active: 'dev', bodyHtml: body, pageScript: script });
}
