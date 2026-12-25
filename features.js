/* ==========================================================================
   Hundred Mile Society — Update 2 Modern Features & Blog Enhancements
   Clean vanilla JS · Zero external dependencies · Reduced-motion safe
   Never touches the Pixabay track inside script.js.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isSubDir = /\/(club|community|events|gallery|pace|blogs|contact)(\/|$)/.test(window.location.pathname);
  const BASE = document.documentElement.dataset.base !== undefined
    ? document.documentElement.dataset.base
    : (isSubDir ? '../' : '');

  /* ------------------------------------------------------------------------
     1. Oversized Kinetic Hero Words (transform/opacity on scroll, rAF gated)
     ------------------------------------------------------------------------ */
  const kineticLines = Array.from(document.querySelectorAll('.hero-kinetic-line'));
  const heroSection = document.querySelector('.hero');

  if (kineticLines.length > 0 && heroSection && !prefersReducedMotion) {
    let ticking = false;

    const updateKinetic = () => {
      ticking = false;
      const rect = heroSection.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      kineticLines.forEach((line, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        const shiftX = progress * 54 * dir;
        const opacity = 0.72 - Math.abs(progress) * 0.25;
        line.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
        line.style.opacity = opacity.toFixed(2);
      });
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateKinetic);
      }
    }, { passive: true });
    updateKinetic();
  }

  /* ------------------------------------------------------------------------
     2. Kinetic Slogan Marquee — pause when off-screen via IntersectionObserver
     ------------------------------------------------------------------------ */
  const sloganBand = document.querySelector('.slogan-band');
  if (sloganBand && !prefersReducedMotion && 'IntersectionObserver' in window) {
    let inView = false;
    const syncSlogan = () => {
      sloganBand.classList.toggle('is-paused', !inView || document.hidden);
    };
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting;
        syncSlogan();
      });
    }, { rootMargin: '80px 0px' });
    obs.observe(sloganBand);
    document.addEventListener('visibilitychange', syncSlogan);
    syncSlogan();
  }

  /* ------------------------------------------------------------------------
     3. Cursor Spotlight Borders & Subtle Magnetic Primary Buttons (Desktop)
     ------------------------------------------------------------------------ */
  if (finePointer && !prefersReducedMotion) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });

    document.querySelectorAll('.btn-primary').forEach((btn) => {
      if (btn.closest('.mobile-join-bar')) return;
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        btn.style.transform = `translate3d(${(relX * 8).toFixed(1)}px, ${(relY * 5 - 1).toFixed(1)}px, 0)`;
      }, { passive: true });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Pace-Group Calculator (5K / 10K / I walk -> honest min/km + HMS group)
     ------------------------------------------------------------------------ */
  const pacePresets = Array.from(document.querySelectorAll('.pace-preset'));
  const paceTimeFields = document.getElementById('paceTimeFields');
  const paceMinInput = document.getElementById('paceMin');
  const paceSecInput = document.getElementById('paceSec');
  const paceMainVal = document.getElementById('paceMainVal');
  const paceMainUnit = document.getElementById('paceMainUnit');
  const paceGroupBadge = document.getElementById('paceGroupBadge');
  const paceDetailLine = document.getElementById('paceDetailLine');
  const paceSplits = document.getElementById('paceSplits');
  const split3k = document.getElementById('split3k');
  const split5k = document.getElementById('split5k');
  const split10k = document.getElementById('split10k');
  const paceGroupCards = Array.from(document.querySelectorAll('.pace-group-card'));

  let paceMode = '5'; // 'walk' | '5' | '10'

  function fmtPace(secondsPerUnit) {
    const mins = Math.floor(secondsPerUnit / 60);
    const secs = Math.round(secondsPerUnit % 60);
    if (secs === 60) return `${mins + 1}:00`;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function highlightPaceGroup(key) {
    paceGroupCards.forEach((card) => {
      card.classList.toggle('is-match', card.dataset.paceGroup === key);
    });
  }

  function updatePace() {
    if (!paceMainVal || !paceGroupBadge || !paceDetailLine) return;

    if (paceMode === 'walk') {
      if (paceTimeFields) paceTimeFields.hidden = true;
      if (paceSplits) paceSplits.hidden = true;
      paceMainVal.textContent = 'Walk';
      if (paceMainUnit) paceMainUnit.textContent = 'your own rhythm';
      paceGroupBadge.textContent = 'Easy · Walkers Welcome';
      paceDetailLine.textContent =
        'Start with the Walk or 3K walk-jog option. No timer needed — everyone shares the same starting line and finishes at the same circle.';
      highlightPaceGroup('walk');
      return;
    }

    if (paceTimeFields) paceTimeFields.hidden = false;
    const distKm = Number(paceMode);
    const mins = Math.max(0, Number(paceMinInput ? paceMinInput.value : 30) || 0);
    const secs = Math.max(0, Math.min(59, Number(paceSecInput ? paceSecInput.value : 0) || 0));
    const totalSec = mins * 60 + secs;

    if (totalSec < distKm * 150) {
      if (paceSplits) paceSplits.hidden = true;
      paceMainVal.textContent = '--:--';
      if (paceMainUnit) paceMainUnit.textContent = 'min / km';
      paceGroupBadge.textContent = 'Check your time';
      paceDetailLine.textContent =
        `Enter a realistic ${distKm}K time (for example ${distKm === 5 ? '25–45' : '50–90'} min), or tap "I walk" above.`;
      highlightPaceGroup('');
      return;
    }

    const secPerKm = totalSec / distKm;
    const secPerMi = secPerKm * 1.60934;
    paceMainVal.textContent = fmtPace(secPerKm);
    if (paceMainUnit) paceMainUnit.textContent = `min / km (${fmtPace(secPerMi)} / mi)`;

    if (paceSplits) paceSplits.hidden = false;
    if (split3k) split3k.textContent = fmtPace(secPerKm * 3);
    if (split5k) split5k.textContent = fmtPace(secPerKm * 5);
    if (split10k) split10k.textContent = fmtPace(secPerKm * 10);

    let badge = 'Easy Group';
    let groupKey = 'easy';
    let copy = '';
    if (secPerKm >= 420) {
      badge = 'Easy Group · 3K / 5K';
      groupKey = 'easy';
      copy = 'A relaxed, conversational pace. Great for 3K or a friendly 5K with walk breaks whenever you like.';
    } else if (secPerKm >= 345) {
      badge = 'Steady Group · 5K / 10K';
      groupKey = 'steady';
      copy = 'Comfortable rhythmic effort — ideal for settling into a social 5K or building steadily toward the 10K option.';
    } else {
      badge = 'Strong Group · 5K / 10K';
      groupKey = 'strong';
      copy = 'Brisk pace for experienced runners — still the same open road and zero pressure to race the morning.';
    }

    paceGroupBadge.textContent = badge;
    paceDetailLine.textContent = copy;
    highlightPaceGroup(groupKey);
  }

  if (pacePresets.length > 0) {
    pacePresets.forEach((btn) => {
      btn.addEventListener('click', () => {
        paceMode = btn.dataset.dist || '5';
        pacePresets.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
        if (paceMode === '5' && paceMinInput && Number(paceMinInput.value) > 55) {
          paceMinInput.value = '30';
          if (paceSecInput) paceSecInput.value = '00';
        } else if (paceMode === '10' && paceMinInput && Number(paceMinInput.value) < 40) {
          paceMinInput.value = '60';
          if (paceSecInput) paceSecInput.value = '00';
        }
        updatePace();
      });
    });

    if (paceMinInput) paceMinInput.addEventListener('input', updatePace);
    if (paceSecInput) paceSecInput.addEventListener('input', updatePace);
    updatePace();
  }

  /* ------------------------------------------------------------------------
     5. Honest Community Before/After Slider (City Road vs Sunrise Trek)
     ------------------------------------------------------------------------ */
  const compareFrame = document.getElementById('compareFrame');
  const compareRange = document.getElementById('compareRange');
  if (compareFrame && compareRange) {
    const syncCompare = () => {
      compareFrame.style.setProperty('--pos', `${compareRange.value}%`);
    };
    compareRange.addEventListener('input', syncCompare);
    syncCompare();
  }

  /* ------------------------------------------------------------------------
     6. North-South Movement Map Schematic (Dahisar / Borivali IC Colony / Kandivali Thakur Village / Malad)
     ------------------------------------------------------------------------ */
  const corridorBtns = Array.from(document.querySelectorAll('.corridor-btn'));
  const corridorStatus = document.getElementById('corridorStatus');
  const corridorTitle = document.getElementById('corridorTitle');
  const corridorDesc = document.getElementById('corridorDesc');
  const corridorLineFill = document.getElementById('corridorLineFill');
  const corridorNodes = Array.from(document.querySelectorAll('[data-corridor-node]'));

  const CORRIDOR_DATA = {
    dahisar: {
      y1: 40,
      y2: 284,
      status: 'North Anchor · Corridor Horizon',
      title: 'Dahisar — Northern stretch ahead',
      desc: 'The northern anchor of our North-West Mumbai corridor map. Future chapter drops and exact meeting points are always announced in WhatsApp first — never invented ahead of time.'
    },
    borivali: {
      y1: 120,
      y2: 284,
      status: 'Chapter 01 · Miles 1–10',
      title: 'Borivali · IC Colony — Incline sessions',
      desc: 'Chapter 01 took root in IC Colony, Borivali — home to our early community rhythm and the Incline Hunt hill sessions. You don’t need Miles 1–10 to show up to the next Mile.'
    },
    kandivali: {
      y1: 120,
      y2: 202,
      status: 'Chapter 02 · Miles 11–20',
      title: 'Kandivali · Thakur Village (East Side)',
      desc: 'Chapter 02 moved into Thakur Village on the east side of Kandivali — adding midweek sessions, returning runners, and new friends walking up solo.'
    },
    malad: {
      y1: 120,
      y2: 284,
      status: 'Active Chapter · Miles 21–30',
      title: 'Malad — Active Chapter Right Now',
      desc: 'Mile 21 brought runners together at Mindspace, Malad West, and Miles 22 & 23 were Malad West community runs with 3K / 5K / 10K options. Exact meeting points drop in WhatsApp before each run.'
    }
  };

  function selectCorridor(key) {
    const data = CORRIDOR_DATA[key];
    if (!data) return;

    corridorBtns.forEach((btn) => {
      const active = btn.dataset.stop === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    corridorNodes.forEach((node) => {
      const active = node.dataset.corridorNode === key;
      node.setAttribute('fill', active ? '#C8F542' : '#191C17');
      node.setAttribute('stroke', active ? '#0A0B0A' : '#C8F542');
      node.setAttribute('r', active ? '11' : '8');
    });

    if (corridorLineFill) {
      corridorLineFill.setAttribute('y1', String(data.y1));
      corridorLineFill.setAttribute('y2', String(data.y2));
    }
    if (corridorStatus) corridorStatus.textContent = data.status;
    if (corridorTitle) corridorTitle.textContent = data.title;
    if (corridorDesc) corridorDesc.textContent = data.desc;
  }

  corridorBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectCorridor(btn.dataset.stop));
  });
  corridorNodes.forEach((node) => {
    node.style.cursor = 'pointer';
    node.addEventListener('click', () => selectCorridor(node.dataset.corridorNode));
  });

  /* ------------------------------------------------------------------------
     6b. Live Month Events Calendar Widget (current month, today highlighted, zero fake run dates)
     ------------------------------------------------------------------------ */
  const calGrid = document.getElementById('calGrid');
  const calMonthTitle = document.getElementById('calMonthTitle');
  const calPrev = document.getElementById('calPrev');
  const calNext = document.getElementById('calNext');
  const calTodayBtn = document.getElementById('calTodayBtn');
  const calStatus = document.getElementById('calStatus');

  if (calGrid && calMonthTitle) {
    const nowDate = new Date();
    const todayY = nowDate.getFullYear();
    const todayM = nowDate.getMonth();
    const todayD = nowDate.getDate();

    let viewYear = todayY;
    let viewMonth = todayM;

    const MONTH_NAMES = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    function renderCalendar() {
      calMonthTitle.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
      calGrid.innerHTML = '';

      const firstDay = new Date(viewYear, viewMonth, 1);
      // Convert JS Sun=0..Sat=6 to Mon=0..Sun=6
      const leadBlanks = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < leadBlanks; i += 1) {
        const blank = document.createElement('div');
        blank.className = 'cal-cell cal-cell--empty';
        blank.setAttribute('aria-hidden', 'true');
        calGrid.appendChild(blank);
      }

      for (let day = 1; day <= daysInMonth; day += 1) {
        const cellDate = new Date(viewYear, viewMonth, day);
        const dow = cellDate.getDay();
        const isWeekend = dow === 0 || dow === 6;
        const isToday = viewYear === todayY && viewMonth === todayM && day === todayD;

        const cell = document.createElement('div');
        cell.className = 'cal-cell';
        cell.setAttribute('role', 'gridcell');
        if (isWeekend) cell.classList.add('cal-cell--weekend');
        if (isToday) {
          cell.classList.add('cal-cell--today');
          cell.setAttribute('aria-current', 'date');
        }

        const num = document.createElement('span');
        num.textContent = String(day);
        cell.appendChild(num);

        if (isToday) {
          const tag = document.createElement('span');
          tag.className = 'cal-cell-tag';
          tag.textContent = 'Today';
          cell.appendChild(tag);
        }

        calGrid.appendChild(cell);
      }

      if (calStatus) {
        const isCurrentMonth = viewYear === todayY && viewMonth === todayM;
        calStatus.textContent = isCurrentMonth
          ? `Today is ${todayD} ${MONTH_NAMES[todayM]} ${todayY}. No hardcoded run dates here — next Mile drops on WhatsApp first.`
          : `Viewing ${MONTH_NAMES[viewMonth]} ${viewYear}. Official runs and café/trek dates are posted on WhatsApp first.`;
      }
    }

    if (calPrev) {
      calPrev.addEventListener('click', () => {
        viewMonth -= 1;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear -= 1;
        }
        renderCalendar();
      });
    }

    if (calNext) {
      calNext.addEventListener('click', () => {
        viewMonth += 1;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear += 1;
        }
        renderCalendar();
      });
    }

    if (calTodayBtn) {
      calTodayBtn.addEventListener('click', () => {
        viewYear = todayY;
        viewMonth = todayM;
        renderCalendar();
      });
    }

    renderCalendar();
  }

  /* ------------------------------------------------------------------------
     7. Countdown to Karun's Nov 2027 100-Mile Ambition (IO-gated ticks)
     ------------------------------------------------------------------------ */
  const countdownEl = document.getElementById('nov2027Countdown');
  if (countdownEl) {
    const cdDays = document.getElementById('cdDays');
    const cdHours = document.getElementById('cdHours');
    const cdMins = document.getElementById('cdMins');
    const cdSecs = document.getElementById('cdSecs');
    const targetMs = new Date('2027-11-01T00:00:00+05:30').getTime();
    let timerId = null;

    const renderCountdown = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      if (cdDays) cdDays.textContent = String(days);
      if (cdHours) cdHours.textContent = String(hours).padStart(2, '0');
      if (cdMins) cdMins.textContent = String(mins).padStart(2, '0');
      if (cdSecs) cdSecs.textContent = String(secs).padStart(2, '0');
    };

    renderCountdown();

    const startTick = () => {
      if (timerId !== null || document.hidden) return;
      renderCountdown();
      timerId = window.setInterval(renderCountdown, 1000);
    };

    const stopTick = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    if ('IntersectionObserver' in window) {
      let visible = false;
      const cdObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          visible = entry.isIntersecting;
          if (visible && !document.hidden) startTick();
          else stopTick();
        });
      });
      cdObs.observe(countdownEl);
      document.addEventListener('visibilitychange', () => {
        if (visible && !document.hidden) startTick();
        else stopTick();
      });
    } else {
      startTick();
    }
  }

  /* ------------------------------------------------------------------------
     8. One-Click .ics Calendar Reminder Download (User-Chosen Date ONLY)
     ------------------------------------------------------------------------ */
  const icsBtn = document.getElementById('downloadIcsBtn');
  const rsvpDate = document.getElementById('rsvpDate');
  const rsvpTime = document.getElementById('rsvpTime');
  const icsStatus = document.getElementById('icsStatus');
  const userNameEl = document.getElementById('rsvpName') || document.getElementById('userName');
  const userDistEl = document.getElementById('rsvpDistance') || document.getElementById('userDistance');

  if (icsBtn && rsvpDate) {
    icsBtn.addEventListener('click', () => {
      const dateVal = (rsvpDate.value || '').trim();
      if (!dateVal) {
        if (icsStatus) {
          icsStatus.textContent = 'Pick the run date announced on WhatsApp first, then tap Add to Calendar.';
        }
        rsvpDate.focus();
        return;
      }

      const [yr, mo, dy] = dateVal.split('-').map(Number);
      const timeVal = (rsvpTime && rsvpTime.value ? rsvpTime.value.trim() : '') || '06:00';
      const [hr, mn] = timeVal.split(':').map(Number);

      const pad = (n) => String(n).padStart(2, '0');
      const startLocal = new Date(yr, mo - 1, dy, hr, mn, 0);
      const endLocal = new Date(startLocal.getTime() + 90 * 60 * 1000);
      const fmtLocal = (d) =>
        `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

      const name = userNameEl && userNameEl.value.trim() ? userNameEl.value.trim() : 'Runner';
      const dist = userDistEl && userDistEl.value.trim() ? userDistEl.value.trim() : '3K / 5K / 10K';
      const uid = `hms-${Date.now()}@hundredmilesociety`;

      const icsLines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Hundred Mile Society//Mumbai Community Run//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${fmtLocal(new Date())}`,
        `DTSTART:${fmtLocal(startLocal)}`,
        `DTEND:${fmtLocal(endLocal)}`,
        `SUMMARY:Hundred Mile Society Run (${dist})`,
        `DESCRIPTION:Personal reminder for ${name}. Check the HMS WhatsApp community for the exact meeting point: https://chat.whatsapp.com/H4h23NOO8UKBHax8T18KpI`,
        'LOCATION:Check WhatsApp community for exact Malad-Dahisar meeting point',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hms-run-reminder-${dateVal}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      if (icsStatus) {
        icsStatus.textContent = `Downloaded reminder for ${dateVal} at ${timeVal}. Verify exact meeting point in WhatsApp.`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Command Palette (Cmd/Ctrl+K) — Works on Homepage & All Blog Pages
     ------------------------------------------------------------------------ */
  const COMMANDS = [
    { label: 'Home & Hero', group: 'Page', href: `${BASE}index.html`, keywords: 'start top hero home' },
    { label: 'At a Glance (Bento Facts)', group: 'Home', href: `${BASE}index.html#bento`, keywords: 'stats numbers 100mi 35kg' },
    { label: 'Next Mile Announcement', group: 'Home', href: `${BASE}index.html#next-run`, keywords: 'next run whatsapp drop' },

    { label: 'Club Overview', group: 'Page', href: `${BASE}club/index.html`, keywords: 'club about philosophy chapters founder' },
    { label: 'Philosophy & Ethos', group: 'Club', href: `${BASE}club/index.html#philosophy`, keywords: 'strangers ethos beginners' },
    { label: 'Chapter Explorer (IC Colony / Thakur Village / Malad)', group: 'Club', href: `${BASE}club/index.html#chapters`, keywords: 'ic colony borivali thakur village malad miles chapter' },
    { label: 'Founder Story (Karun · 35 kg)', group: 'Club', href: `${BASE}club/index.html#founder`, keywords: 'karun aranakkal ultramarathon' },
    { label: 'Countdown to Nov 2027 (100 mi)', group: 'Club', href: `${BASE}club/index.html#countdown`, keywords: 'goal timer ambition 2027' },

    { label: 'Community Overview', group: 'Page', href: `${BASE}community/index.html`, keywords: 'community formats experiences map faq' },
    { label: 'Formats (Run / Social / Trek / Fitness)', group: 'Community', href: `${BASE}community/index.html#formats`, keywords: 'cafe trek conditioning' },
    { label: 'Signature Experiences (6 formats)', group: 'Community', href: `${BASE}community/index.html#experiences`, keywords: 'incline hunt halloween chimi garbett trek food cafe challenges' },
    { label: 'Movement Map (Dahisar ↔ Malad)', group: 'Community', href: `${BASE}community/index.html#journey`, keywords: 'map route ic colony borivali thakur village kandivali malad dahisar north south' },
    { label: 'FAQ', group: 'Community', href: `${BASE}community/index.html#faq`, keywords: 'questions cost free gear' },

    { label: 'Events Overview', group: 'Page', href: `${BASE}events/index.html`, keywords: 'events calendar rsvp ics countdown' },
    { label: 'Events Calendar (Current Month)', group: 'Events', href: `${BASE}events/index.html#events-calendar`, keywords: 'calendar month schedule dates next run' },
    { label: 'RSVP & Add to Calendar (.ics)', group: 'Events', href: `${BASE}events/index.html#rsvp`, keywords: 'rsvp reminder calendar ics download' },

    { label: 'Gallery & Reels', group: 'Page', href: `${BASE}gallery/index.html`, keywords: 'gallery photos reels instagram' },
    { label: 'Auto-Scrolling Photo Gallery', group: 'Gallery', href: `${BASE}gallery/index.html#gallery`, keywords: 'photos marquee faces' },
    { label: 'Same Banner · Two Worlds Slider', group: 'Gallery', href: `${BASE}gallery/index.html#moments`, keywords: 'before after slider compare' },
    { label: 'Reels & Instagram Wall', group: 'Gallery', href: `${BASE}gallery/index.html#reels`, keywords: 'instagram videos reels' },

    { label: 'Pace & First-Run Tools', group: 'Page', href: `${BASE}pace/index.html`, keywords: 'pace calculator finder groups' },
    { label: 'Pace-Group Calculator & Splits', group: 'Pace', href: `${BASE}pace/index.html#pace`, keywords: 'pace time calculator easy steady strong walk splits' },
    { label: 'First-Run Finder', group: 'Pace', href: `${BASE}pace/index.html#finder`, keywords: 'distance quiz beginner 3k 5k 10k' },

    { label: 'All Stories & Field Notes', group: 'Blog', href: `${BASE}blogs/index.html`, keywords: 'blog stories articles' },
    { label: 'Inside the Malad Chapter: Miles 22 & 23', group: 'Blog', href: `${BASE}blogs/malad-chapter-miles-22-23.html`, keywords: 'chapters malad 22 23' },
    { label: '35 kg Lost & One 100-Mile Horizon', group: 'Blog', href: `${BASE}blogs/why-hms-started-karun-35kg.html`, keywords: 'founder karun weight loss' },
    { label: 'Your First Mile: Showing Up Alone', group: 'Blog', href: `${BASE}blogs/first-mile-beginner-guide.html`, keywords: 'guides beginner solo first' },
    { label: 'How Running Helps Your Body', group: 'Blog', href: `${BASE}blogs/how-running-helps-your-body.html`, keywords: 'body mind health sleep heart mood' },
    { label: 'Beyond Sunday: Treks, Cafés & Conditioning', group: 'Blog', href: `${BASE}blogs/beyond-sunday-treks-cafes-conditioning.html`, keywords: 'guides trek cafe strength' },

    { label: 'Contact & Join Form', group: 'Page', href: `${BASE}contact/index.html`, keywords: 'contact join form say hi email whatsapp' },
    { label: 'Join WhatsApp Community', group: 'External', href: 'https://chat.whatsapp.com/H4h23NOO8UKBHax8T18KpI', external: true, keywords: 'whatsapp join group' },
    { label: 'Follow WhatsApp Channel', group: 'External', href: 'https://whatsapp.com/channel/0029VbCa3HE2ZjCjYquxgN3s', external: true, keywords: 'whatsapp channel updates official' },
    { label: 'Open @hundredmilesociety on Instagram', group: 'External', href: 'https://www.instagram.com/hundredmilesociety/', external: true, keywords: 'instagram ig' },
    { label: 'Play "Zinda" vibe on YouTube', group: 'External', href: 'https://www.youtube.com/results?search_query=Zinda+Bhaag+Milkha+Bhaag+official', external: true, keywords: 'music song zinda youtube' },
    { label: 'Email hundredmilesociety@gmail.com', group: 'External', href: 'mailto:hundredmilesociety@gmail.com', external: true, keywords: 'email contact' }
  ];

  let cmdkBackdrop = null;
  let cmdkInput = null;
  let cmdkList = null;
  let cmdkMatches = [];
  let cmdkActiveIdx = 0;

  function ensureCmdk() {
    if (cmdkBackdrop) return;
    cmdkBackdrop = document.createElement('div');
    cmdkBackdrop.className = 'cmdk-backdrop';
    cmdkBackdrop.hidden = true;
    cmdkBackdrop.setAttribute('role', 'dialog');
    cmdkBackdrop.setAttribute('aria-modal', 'true');
    cmdkBackdrop.setAttribute('aria-label', 'Quick search and navigation');

    cmdkBackdrop.innerHTML = `
      <div class="cmdk-dialog">
        <div class="cmdk-input-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/>
            <path d="M20 20l-4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <input type="text" class="cmdk-input" id="cmdkInput" placeholder="Jump to a section, tool, or story..." autocomplete="off" aria-label="Search sections and stories" />
          <button type="button" class="cmdk-close" id="cmdkClose">ESC</button>
        </div>
        <div class="cmdk-list" id="cmdkList" role="listbox"></div>
        <div class="cmdk-foot">
          <span>↑↓ Navigate · Enter Open</span>
          <span>Cmd/Ctrl+K anywhere</span>
        </div>
      </div>
    `;
    document.body.appendChild(cmdkBackdrop);

    cmdkInput = cmdkBackdrop.querySelector('#cmdkInput');
    cmdkList = cmdkBackdrop.querySelector('#cmdkList');
    const closeBtn = cmdkBackdrop.querySelector('#cmdkClose');

    closeBtn.addEventListener('click', closeCmdk);
    cmdkBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdkBackdrop) closeCmdk();
    });
    cmdkInput.addEventListener('input', () => {
      cmdkActiveIdx = 0;
      renderCmdk(cmdkInput.value);
    });
    cmdkInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdkMatches.length) {
          cmdkActiveIdx = (cmdkActiveIdx + 1) % cmdkMatches.length;
          renderCmdkActive();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdkMatches.length) {
          cmdkActiveIdx = (cmdkActiveIdx - 1 + cmdkMatches.length) % cmdkMatches.length;
          renderCmdkActive();
        }
      } else if (e.key === 'Enter' && cmdkMatches[cmdkActiveIdx]) {
        e.preventDefault();
        runCommand(cmdkMatches[cmdkActiveIdx]);
      }
    });
  }

  function renderCmdkActive() {
    if (!cmdkList) return;
    cmdkList.querySelectorAll('.cmdk-item').forEach((el, idx) => {
      const active = idx === cmdkActiveIdx;
      el.classList.toggle('is-active', active);
      if (active) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function runCommand(cmd) {
    closeCmdk();
    if (cmd.external) {
      if (cmd.href.startsWith('mailto:')) {
        window.location.href = cmd.href;
      } else {
        window.open(cmd.href, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    window.location.href = cmd.href;
  }

  function renderCmdk(query) {
    if (!cmdkList) return;
    const q = (query || '').trim().toLowerCase();
    cmdkMatches = q
      ? COMMANDS.filter((c) => `${c.label} ${c.group} ${c.keywords}`.toLowerCase().includes(q))
      : COMMANDS;

    cmdkList.innerHTML = '';
    if (cmdkMatches.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cmdk-empty';
      empty.textContent = `No matches for "${query}". Try "pace", "malad", or "body".`;
      cmdkList.appendChild(empty);
      return;
    }

    cmdkMatches.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmdk-item${idx === cmdkActiveIdx ? ' is-active' : ''}`;
      btn.setAttribute('role', 'option');

      const lbl = document.createElement('span');
      lbl.textContent = cmd.label;
      const grp = document.createElement('span');
      grp.className = 'cmdk-item-group';
      grp.textContent = cmd.group;

      btn.appendChild(lbl);
      btn.appendChild(grp);
      btn.addEventListener('click', () => runCommand(cmd));
      cmdkList.appendChild(btn);
    });
  }

  function openCmdk() {
    ensureCmdk();
    cmdkBackdrop.hidden = false;
    cmdkActiveIdx = 0;
    cmdkInput.value = '';
    renderCmdk('');
    window.requestAnimationFrame(() => cmdkInput.focus());
  }

  function closeCmdk() {
    if (cmdkBackdrop) cmdkBackdrop.hidden = true;
  }

  document.querySelectorAll('[data-open-cmdk]').forEach((btn) => {
    btn.addEventListener('click', openCmdk);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdkBackdrop && !cmdkBackdrop.hidden) closeCmdk();
      else openCmdk();
    } else if (e.key === 'Escape' && cmdkBackdrop && !cmdkBackdrop.hidden) {
      closeCmdk();
    }
  });

  /* ------------------------------------------------------------------------
     10. Blog Listing: Category Filter Chips + Live Search
     ------------------------------------------------------------------------ */
  const blogSearchInput = document.getElementById('blogSearch');
  const blogFilterChips = Array.from(document.querySelectorAll('[data-blog-filter]'));
  const blogFilterCards = Array.from(document.querySelectorAll('[data-blog-card]'));
  const blogCountLabel = document.getElementById('blogCount');
  const blogEmptyState = document.getElementById('blogEmpty');
  const blogResetBtn = document.getElementById('blogResetFilters');

  if (blogFilterCards.length > 0) {
    let activeCat = 'all';

    const applyBlogFilters = () => {
      const q = (blogSearchInput ? blogSearchInput.value : '').trim().toLowerCase();
      let shown = 0;

      blogFilterCards.forEach((card) => {
        const cat = (card.dataset.category || '').toLowerCase();
        const hay = `${card.dataset.search || ''} ${card.textContent || ''}`.toLowerCase();
        const matchCat = activeCat === 'all' || cat === activeCat;
        const matchQ = !q || hay.includes(q);
        const visible = matchCat && matchQ;
        card.hidden = !visible;
        if (visible) shown += 1;
      });

      if (blogCountLabel) {
        blogCountLabel.textContent = shown === 1 ? 'Showing 1 story' : `Showing ${shown} stories`;
      }
      if (blogEmptyState) {
        blogEmptyState.hidden = shown !== 0;
      }
    };

    blogFilterChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        activeCat = (chip.dataset.blogFilter || 'all').toLowerCase();
        blogFilterChips.forEach((c) => {
          const on = c === chip;
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', String(on));
        });
        applyBlogFilters();
      });
    });

    if (blogSearchInput) {
      blogSearchInput.addEventListener('input', applyBlogFilters);
    }

    if (blogResetBtn) {
      blogResetBtn.addEventListener('click', () => {
        activeCat = 'all';
        if (blogSearchInput) blogSearchInput.value = '';
        blogFilterChips.forEach((c) => {
          const on = c.dataset.blogFilter === 'all';
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', String(on));
        });
        applyBlogFilters();
      });
    }

    applyBlogFilters();
  }

  /* ------------------------------------------------------------------------
     11. Reading / Scroll Progress Bar on Every Page (transform: scaleX GPU)
     ------------------------------------------------------------------------ */
  const readProgressBar = document.getElementById('readProgressBar');
  const articleEl = document.querySelector('main > article');

  if (readProgressBar) {
    let pTick = false;
    const updateProgress = () => {
      pTick = false;
      let ratio = 0;
      if (articleEl) {
        const rect = articleEl.getBoundingClientRect();
        const total = Math.max(articleEl.offsetHeight - window.innerHeight * 0.65, 1);
        const passed = Math.max(0, Math.min(total, -rect.top));
        ratio = passed / total;
      } else {
        const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        ratio = Math.max(0, Math.min(1, (window.scrollY || window.pageYOffset) / scrollable));
      }
      readProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    window.addEventListener('scroll', () => {
      if (!pTick) {
        pTick = true;
        window.requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (!pTick) {
        pTick = true;
        window.requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     12. Blog Article: Share Buttons (WhatsApp, X, Copy Link)
     ------------------------------------------------------------------------ */
  const shareWaBtn = document.getElementById('shareWa');
  const shareXBtn = document.getElementById('shareX');
  const shareCopyBtn = document.getElementById('shareCopy');
  const shareStatus = document.getElementById('shareStatus');

  if (shareWaBtn || shareXBtn || shareCopyBtn) {
    const pageUrl = window.location.href;
    const pageTitle = document.title;

    if (shareWaBtn) {
      shareWaBtn.href = `https://wa.me/?text=${encodeURIComponent(`${pageTitle} — ${pageUrl}`)}`;
    }
    if (shareXBtn) {
      shareXBtn.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(pageTitle)}&url=${encodeURIComponent(pageUrl)}`;
    }
    if (shareCopyBtn) {
      shareCopyBtn.addEventListener('click', async () => {
        let copied = false;
        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(pageUrl);
            copied = true;
          } catch (_) {
            copied = false;
          }
        }
        if (!copied) {
          try {
            const temp = document.createElement('textarea');
            temp.value = pageUrl;
            temp.setAttribute('readonly', '');
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            copied = document.execCommand('copy');
            document.body.removeChild(temp);
          } catch (_) {
            copied = false;
          }
        }
        if (shareStatus) {
          shareStatus.textContent = copied ? 'Link copied!' : 'Copy the URL from your browser bar.';
          window.setTimeout(() => {
            if (shareStatus) shareStatus.textContent = '';
          }, 2800);
        }
      });
    }
  }
})();

/* Scroll progress bar — robust iOS/desktop */
(function(){var bar=document.getElementById('readProgressBar');if(!bar)return;
function update(){var doc=document.scrollingElement||document.documentElement;
var max=doc.scrollHeight-window.innerHeight;
var y=window.scrollY||doc.scrollTop||0;
var p=max>0?y/max:0;p=Math.min(1,Math.max(0,p));
bar.style.width=(p*100)+'%';}
var ticking=false;
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(function(){update();ticking=false;});}}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);window.addEventListener('orientationchange',onScroll);
update();setTimeout(update,300);setTimeout(update,1000);})();

/* Scroll fade in/out (Sample 2 style) */
(function(){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var els=document.querySelectorAll('main section, main article, .story-card, .bento-card, .experience-card');
els.forEach(function(el){el.classList.add('scroll-fade');});
var io=new IntersectionObserver(function(entries){entries.forEach(function(e){
e.target.classList.toggle('in-view',e.isIntersecting);});},{threshold:0.12,rootMargin:'0px 0px -40px 0px'});
els.forEach(function(el){io.observe(el);});})();
