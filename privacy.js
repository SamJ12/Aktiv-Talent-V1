(() => {
  'use strict';
  const key = 'aktivtalent-privacy-v1', portalKey = 'aktivtalent-v1-portal';
  const sixMonths = 180 * 86400000;
  const read = (name) => { try { return localStorage.getItem(name); } catch { return null; } };
  const remove = (name) => { try { localStorage.removeItem(name); } catch {} };
  let saved;
  try { saved = JSON.parse(read(key)); } catch {}
  if (!(saved && Number.isFinite(saved.until) && saved.until > Date.now() &&
        typeof saved.fonts === 'boolean' && typeof saved.portal === 'boolean')) {
    if (saved) remove(key);
    saved = null;
  }
  if (!saved?.portal) remove(portalKey);
  function applyFonts() {
    if (!document.documentElement.hasAttribute('data-privacy-main')) return;
    const current = document.getElementById('aktivtalent-google-fonts');
    if (!saved?.fonts) { current?.remove(); return; }
    if (current) return;
    const link = document.createElement('link');
    link.id = 'aktivtalent-google-fonts';
    link.rel = 'stylesheet';
    link.referrerPolicy = 'no-referrer';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap';
    document.head.append(link);
  }
  applyFonts();
  window.aktivTalentPrivacy = Object.freeze({ canSavePortal: () => saved?.portal === true && saved.until > Date.now() });

  const copy = {
    de: ['Cookie-Einstellungen', 'Du entscheidest, welche optionalen Dienste AktivTalent verwenden darf. Die Website funktioniert auch ohne sie.',
      'Notwendig', 'Immer aktiv', 'Wir merken uns deine Cookie-Auswahl und die von dir gewählte Sprache in diesem Browser.',
      'Externe Schriftarten', 'Lädt Schriftarten von Google Fonts. Dabei erhält Google deine IP-Adresse; Daten können in die USA übermittelt werden. Ohne Einwilligung nutzen wir Systemschriftarten.',
      'Bewerberportal merken', 'Speichert Profil, Termin und Dokumentenstatus bis zu 30 Tage in diesem Browser. Keine Dokumentdateien. Auf gemeinsam genutzten Geräten ausgeschaltet lassen.',
      'Nur notwendige', 'Alle akzeptieren', 'Auswahl speichern', 'Datenschutz', 'Impressum', 'Schließen'],
    en: ['Cookie settings', 'Choose which optional services AktivTalent can use. The website works without them.',
      'Essential', 'Always active', 'We remember your cookie choices and the language you select in this browser.',
      'External fonts', 'Loads fonts from Google Fonts. Google receives your IP address and data may be transferred to the US. Without consent, we use system fonts.',
      'Remember candidate portal', 'Saves your profile, appointment and document status in this browser for up to 30 days. No document files. Leave off on shared devices.',
      'Essential only', 'Accept all', 'Save choices', 'Privacy notice', 'Legal notice', 'Close'],
    ar: ['إعدادات ملفات تعريف الارتباط', 'اختر الخدمات الاختيارية التي تسمح لـ AktivTalent باستخدامها. يعمل الموقع بدونها.',
      'ضرورية', 'مفعّلة دائمًا', 'نحفظ اختيارك لإعدادات الخصوصية واللغة التي تختارها في هذا المتصفح.',
      'الخطوط الخارجية', 'يتم تحميل الخطوط من Google Fonts، فتتلقى Google عنوان IP الخاص بك وقد تُنقل البيانات إلى الولايات المتحدة. دون موافقتك نستخدم خطوط النظام.',
      'تذكّر بيانات بوابة المتقدمين', 'يحفظ ملفك وموعدك وحالة المستندات في هذا المتصفح لمدة تصل إلى 30 يومًا، دون حفظ ملفات المستندات. اترك هذا الخيار معطلاً على الأجهزة المشتركة.',
      'الضرورية فقط', 'قبول الكل', 'حفظ الاختيارات', 'بيان الخصوصية', 'الإشعار القانوني', 'إغلاق']
  };
  function mount() {
    const dialog = document.createElement('dialog');
    dialog.className = 'at-privacy';
    dialog.setAttribute('aria-labelledby', 'at-privacy-title');
    dialog.setAttribute('aria-describedby', 'at-privacy-description');
    dialog.setAttribute('data-noi18n', '');
    dialog.innerHTML = `
      <button type="button" class="at-privacy-close" data-privacy-close>×</button>
      <h2 id="at-privacy-title" data-privacy-text="0"></h2>
      <p id="at-privacy-description" data-privacy-text="1"></p>
      <div class="at-privacy-row"><strong data-privacy-text="2"></strong><small data-privacy-text="3"></small>
        <p data-privacy-text="4"></p></div>
      <div class="at-privacy-row"><label for="at-privacy-fonts" data-privacy-text="5"></label>
        <input id="at-privacy-fonts" type="checkbox" role="switch" aria-describedby="at-privacy-fonts-info">
        <p id="at-privacy-fonts-info" data-privacy-text="6"></p></div>
      <div class="at-privacy-row"><label for="at-privacy-portal" data-privacy-text="7"></label>
        <input id="at-privacy-portal" type="checkbox" role="switch" aria-describedby="at-privacy-portal-info">
        <p id="at-privacy-portal-info" data-privacy-text="8"></p></div>
      <div class="at-privacy-actions">
        <button type="button" data-choice="reject" data-privacy-text="9" autofocus></button>
        <button type="button" data-choice="accept" data-privacy-text="10"></button>
        <button type="button" data-choice="save" data-privacy-text="11"></button>
      </div>
      <nav class="at-privacy-links" aria-label="Rechtliche Informationen"><a href="./datenschutz.html" data-privacy-text="12"></a><a href="./impressum.html" data-privacy-text="13"></a></nav>`;
    document.body.append(dialog);
    const fonts = dialog.querySelector('#at-privacy-fonts');
    const portal = dialog.querySelector('#at-privacy-portal');
    const close = dialog.querySelector('[data-privacy-close]');
    let opener;
    function translate() {
      const language = document.documentElement.lang;
      const strings = copy[language] || copy.de;
      dialog.dir = language === 'ar' ? 'rtl' : 'ltr';
      dialog.querySelectorAll('[data-privacy-text]').forEach((el) => { el.textContent = strings[el.dataset.privacyText]; });
      close.setAttribute('aria-label', strings[14]);
      if (document.body.hasAttribute('data-privacy-prompt')) {
        document.querySelectorAll('[data-open-privacy]').forEach((el) => { el.textContent = strings[0]; });
      }
    }
    function open(trigger) {
      if (dialog.open) return;
      translate();
      opener = trigger;
      fonts.checked = saved?.fonts === true;
      portal.checked = saved?.portal === true;
      dialog.showModal();
    }
    function choose(fontsAllowed, portalAllowed) {
      const hadFonts = saved?.fonts === true;
      saved = { fonts: fontsAllowed, portal: portalAllowed, until: Date.now() + sixMonths };
      try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
      if (!portalAllowed) remove(portalKey);
      applyFonts();
      dialog.close();
      if (hadFonts && !fontsAllowed && document.documentElement.hasAttribute('data-privacy-main')) location.reload();
    }
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-open-privacy]');
      if (trigger) open(trigger);
    });
    dialog.addEventListener('click', (event) => {
      const choice = event.target.closest('[data-choice]')?.dataset.choice;
      if (choice === 'reject') choose(false, false);
      if (choice === 'accept') choose(true, true);
      if (choice === 'save') choose(fonts.checked, portal.checked);
      if (event.target === close) dialog.close();
    });
    dialog.addEventListener('close', () => opener?.focus());
    new MutationObserver(translate).observe(document.documentElement, { attributeFilter: ['lang'] });
    translate();
    if (!saved && document.body.hasAttribute('data-privacy-prompt')) open();
  }
  document.addEventListener('DOMContentLoaded', mount, { once: true });
})();

