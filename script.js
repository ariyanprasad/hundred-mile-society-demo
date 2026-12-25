/* ==========================================================================
   Hundred Mile Society — Interactive Script
   Clean vanilla JS · Zero external dependencies · Reduced-motion safe
   ========================================================================== */

(() => {
  'use strict';

  const WA_JOIN_URL = 'https://chat.whatsapp.com/H4h23NOO8UKBHax8T18KpI';
  const HMS_EMAIL = 'hundredmilesociety@gmail.com';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Enable progressive reveal styles only when JS is confirmed running
  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. Web Audio API: Subtle Tap SFX + Soft Dawn Ambient (muted by default)
     ------------------------------------------------------------------------ */
  const soundToggle = document.getElementById('soundToggle');
  const soundLabel = soundToggle ? soundToggle.querySelector('.sound-label') : null;
  let audioCtx = null;
  let ambientGain = null;
  let ambientStarted = false;
  let soundEnabled = false;

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return null;
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function startAmbientBed(ctx) {
    if (ambientStarted) return;
    ambientStarted = true;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    ambientGain = master;

    // Gentle warm low-pass filtered chord (subtle dawn breeze feel)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);
    filter.connect(master);

    const freqs = [110, 164.81, 220]; // A2, E3, A3 open fifth warmth
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = i === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      oscGain.gain.setValueAtTime(i === 0 ? 0.16 : 0.08, ctx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
    });

    // Very subtle slow filter drift
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    lfoGain.gain.setValueAtTime(75, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    // Original copyright-free running beat (~152 BPM cadence pulse),
    // generated live with Web Audio — no sampled/copyrighted music.
    const beatGain = ctx.createGain();
    beatGain.gain.setValueAtTime(0.5, ctx.currentTime);
    beatGain.connect(master);
    const stepDur = 60 / 152 / 2; // eighth notes at running cadence
    const bassNotes = [110, 110, 130.81, 110, 98, 98, 146.83, 164.81];
    let step = 0;
    let nextTime = ctx.currentTime + 0.1;
    function scheduleBeat() {
      while (nextTime < ctx.currentTime + 0.35) {
        const t = nextTime;
        if (step % 2 === 0) { // footfall kick on the beat
          const kick = ctx.createOscillator(); const kg = ctx.createGain();
          kick.type = 'sine';
          kick.frequency.setValueAtTime(150, t);
          kick.frequency.exponentialRampToValueAtTime(48, t + 0.11);
          kg.gain.setValueAtTime(0.55, t);
          kg.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
          kick.connect(kg); kg.connect(beatGain); kick.start(t); kick.stop(t + 0.15);
        } else { // soft breath/hat offbeat
          const hat = ctx.createOscillator(); const hg = ctx.createGain();
          hat.type = 'triangle'; hat.frequency.setValueAtTime(5200, t);
          hg.gain.setValueAtTime(0.035, t);
          hg.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
          hat.connect(hg); hg.connect(beatGain); hat.start(t); hat.stop(t + 0.05);
        }
        if (step % 4 === 0) { // driving bass note
          const bass = ctx.createOscillator(); const bg = ctx.createGain();
          bass.type = 'triangle';
          bass.frequency.setValueAtTime(bassNotes[(step / 4) % bassNotes.length], t);
          bg.gain.setValueAtTime(0.16, t);
          bg.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 3.4);
          bass.connect(bg); bg.connect(beatGain); bass.start(t); bass.stop(t + stepDur * 3.6);
        }
        step += 1; nextTime += stepDur;
      }
    }
    scheduleBeat();
    setInterval(scheduleBeat, 120);
  }

  function playTapSfx() {
    if (!soundEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.055);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  function setSoundState(enabled) {
    soundEnabled = enabled;
    if (!soundToggle) return;
    soundToggle.setAttribute('aria-pressed', String(enabled));
    soundToggle.setAttribute(
      'aria-label',
      enabled ? 'Mute subtle sound and ambient audio' : 'Enable subtle sound and ambient audio'
    );
    if (soundLabel) {
      soundLabel.textContent = enabled ? 'Sound on' : 'Sound off';
    }

    if (enabled) {
      const ctx = ensureAudioContext();
      if (ctx) {
        startAmbientBed(ctx);
        if (ambientGain) {
          ambientGain.gain.cancelScheduledValues(ctx.currentTime);
          ambientGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.8);
        }
        playTapSfx();
      }
    } else if (audioCtx && ambientGain) {
      ambientGain.gain.cancelScheduledValues(audioCtx.currentTime);
      ambientGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
    }
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      setSoundState(!soundEnabled);
    });
  }

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-sfx="tap"]');
    if (target && target !== soundToggle) {
      playTapSfx();
    }
  });

  /* ------------------------------------------------------------------------
     2. Split-Panel Intro Curtain (auto-opens, skippable, reduced-motion safe)
     ------------------------------------------------------------------------ */
  const introCurtain = document.getElementById('introCurtain');
  const introSkip = document.getElementById('introSkip');
  let introClosed = false;

  function dismissIntro(instant = false) {
    if (!introCurtain || introClosed) return;
    introClosed = true;
    try {
      sessionStorage.setItem('hmsIntroSeen', '1');
    } catch (_) {
      // Ignore storage errors in restricted browsing modes
    }

    if (instant || prefersReducedMotion) {
      introCurtain.classList.add('is-done');
      return;
    }

    introCurtain.classList.add('is-opening');
    window.setTimeout(() => {
      introCurtain.classList.add('is-done');
    }, 800);
  }

  if (introCurtain) {
    let seen = false;
    try {
      seen = sessionStorage.getItem('hmsIntroSeen') === '1';
    } catch (_) {
      seen = false;
    }

    if (prefersReducedMotion || seen) {
      dismissIntro(true);
    } else {
      window.setTimeout(() => dismissIntro(false), 680);
    }

    if (introSkip) {
      introSkip.addEventListener('click', () => dismissIntro(false));
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !introClosed) {
        dismissIntro(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll State, Mobile Drawer & Sticky Mobile Join Bar
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileJoinBar = document.getElementById('mobileJoinBar');

  function updateScrollUI() {
    const y = window.scrollY || window.pageYOffset;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 24);
    }
    if (mobileJoinBar) {
      mobileJoinBar.classList.toggle('is-visible', y > 420);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  function closeMobileMenu() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileDrawer.hidden = true;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      menuToggle.setAttribute('aria-label', expanded ? 'Open menu' : 'Close menu');
      mobileDrawer.hidden = expanded;
      playTapSfx();
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('click', (e) => {
      if (!mobileDrawer.hidden && !siteHeader.contains(e.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        closeMobileMenu();
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveals (safety timeout guarantees zero blank sections)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  function revealAll() {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));

    // Safety fallback for fast jumps or short viewports
    window.setTimeout(revealAll, 1600);
  }

  /* ------------------------------------------------------------------------
     4b. Pause Off-Screen Marquee Lanes (performance only — no pause button)
     ------------------------------------------------------------------------ */
  const marqueeWrap = document.querySelector('.marquee-wrap');
  if (marqueeWrap && !prefersReducedMotion) {
    let marqueeInView = false;

    const syncMarqueePlayState = () => {
      marqueeWrap.classList.toggle('is-paused', !marqueeInView || document.hidden);
    };

    if ('IntersectionObserver' in window) {
      const marqueeObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            marqueeInView = entry.isIntersecting;
            syncMarqueePlayState();
          });
        },
        { rootMargin: '120px 0px' }
      );
      marqueeObs.observe(marqueeWrap);
    } else {
      marqueeInView = true;
    }

    document.addEventListener('visibilitychange', syncMarqueePlayState);
    syncMarqueePlayState();
  }

  /* ------------------------------------------------------------------------
     5. Gentle Counters (never start at 0 — HTML always holds real values)
     ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll('[data-count-target]');
  if (!prefersReducedMotion && counters.length > 0 && 'IntersectionObserver' in window) {
    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.countTarget);
          const start = Number(el.dataset.countStart);
          if (!Number.isFinite(target) || !Number.isFinite(start) || start <= 0) {
            obs.unobserve(el);
            return;
          }

          const duration = 900;
          const t0 = performance.now();

          function tick(now) {
            const p = Math.min((now - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(start + (target - start) * eased));
            if (p < 1) {
              requestAnimationFrame(tick);
            } else {
              el.textContent = String(target);
            }
          }

          requestAnimationFrame(tick);
          obs.unobserve(el);
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach((c) => counterObs.observe(c));
  }

  /* ------------------------------------------------------------------------
     6. Interactive Chapter Explorer (accessible tablist + progress fill)
     ------------------------------------------------------------------------ */
  const chapterTabs = Array.from(document.querySelectorAll('.chapter-tab'));
  const chapterPanels = Array.from(document.querySelectorAll('.chapter-panel'));
  const trackFill = document.getElementById('chapterTrackFill');
  const trackWidths = ['10%', '20%', '30%'];

  function activateChapter(index) {
    chapterTabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });

    chapterPanels.forEach((panel, i) => {
      const active = i === index;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    if (trackFill && trackWidths[index]) {
      trackFill.style.width = trackWidths[index];
    }
  }

  chapterTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateChapter(index));

    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = (index + 1) % chapterTabs.length;
      if (e.key === 'ArrowLeft') next = (index - 1 + chapterTabs.length) % chapterTabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = chapterTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        activateChapter(next);
        chapterTabs[next].focus();
        playTapSfx();
      }
    });
  });

  // Ensure initial track state matches active Malad chapter (Miles 21-30)
  activateChapter(2);

  /* ------------------------------------------------------------------------
     7. First-Run Finder (2 simple questions -> Walk / 3K / 5K / 10K)
     ------------------------------------------------------------------------ */
  const finderState = { level: 'walk', vibe: 'easy' };
  const resultDistance = document.getElementById('resultDistance');
  const resultTitle = document.getElementById('resultTitle');
  const resultDesc = document.getElementById('resultDesc');

  const RECOMMENDATIONS = {
    'walk:easy': {
      distance: 'Walk',
      title: 'Start easy and soak up the morning.',
      desc: 'Walk the route at a relaxed pace, meet a few people, and finish at the same circle as everyone else. Zero pressure to jog a single step until you feel like it.'
    },
    'walk:stretch': {
      distance: '3K',
      title: 'Try a walk-jog 3K at your own rhythm.',
      desc: 'Alternate comfortable walking with short easy jogs whenever it feels good. The 3K option is built specifically so first-timers feel right at home.'
    },
    'walk:steady': {
      distance: '3K',
      title: 'Join the 3K group and build a habit.',
      desc: 'Keep it short, steady, and encouraging. Finishing your first 3K with people around you makes showing up next time much easier.'
    },
    'jog:easy': {
      distance: '3K',
      title: 'Easy, conversational 3K miles.',
      desc: 'Move comfortably without chasing the clock. You can chat, walk a stretch whenever you want, and still have energy left for the post-run circle.'
    },
    'jog:stretch': {
      distance: '5K',
      title: 'Go for a friendly run-walk 5K.',
      desc: 'If you already jog a little, a relaxed 5K with walking breaks is a great gentle stretch — no pressure to hold a continuous run.'
    },
    'jog:steady': {
      distance: '5K',
      title: 'Find your groove on the 5K route.',
      desc: 'A balanced morning distance where you can settle into a steady effort while sharing the road with a welcoming mix of paces.'
    },
    'five:easy': {
      distance: '5K',
      title: 'Cruise an unhurried social 5K.',
      desc: 'Use the 5K option to keep things light, chat with new runners, and enjoy the morning instead of staring at splits.'
    },
    'five:stretch': {
      distance: '10K',
      title: 'Step up to the 10K option.',
      desc: 'Feeling ready to add distance? Take on the 10K at an easy, honest pace — walk-break friendly and supported along the same morning.'
    },
    'five:steady': {
      distance: '5K / 10K',
      title: 'Pick your mood at the starting line.',
      desc: 'Choose a crisp 5K or settle into the 10K depending on how your legs feel that morning. Both share the same community meetup.'
    },
    'long:easy': {
      distance: '10K',
      title: 'Bank easy time on feet with the 10K.',
      desc: 'Keep the heart rate friendly and treat the morning as a relaxed base run alongside the society crew.'
    },
    'long:stretch': {
      distance: '10K',
      title: 'Long-range 10K with the morning pack.',
      desc: 'Our longer community option fits right into bigger goals — whether you are eyeing a half marathon, full marathon, or your own hundred.'
    },
    'long:steady': {
      distance: '10K',
      title: 'Steady 10K miles on the same road.',
      desc: 'Run strong while staying connected to the wider circle — different starting lines, one society from start to finish.'
    }
  };

  function updateFinderResult() {
    if (!resultDistance || !resultTitle || !resultDesc) return;
    const key = `${finderState.level}:${finderState.vibe}`;
    const rec = RECOMMENDATIONS[key] || RECOMMENDATIONS['walk:easy'];
    resultDistance.textContent = rec.distance;
    resultTitle.textContent = rec.title;
    resultDesc.textContent = rec.desc;
  }

  document.querySelectorAll('.choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.q;
      const val = btn.dataset.val;
      if (!q || !val) return;
      finderState[q] = val;

      document.querySelectorAll(`.choice-pill[data-q="${q}"]`).forEach((sibling) => {
        const selected = sibling === btn;
        sibling.classList.toggle('is-selected', selected);
        sibling.setAttribute('aria-pressed', String(selected));
      });

      updateFinderResult();
    });
  });

  /* ------------------------------------------------------------------------
     8. FAQ Accordion (smooth grid-row transitions, keyboard friendly)
     ------------------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Join / Say Hello Form (validated -> honest WhatsApp + Email flow)
     ------------------------------------------------------------------------ */
  const joinForm = document.getElementById('joinForm');
  const formSuccess = document.getElementById('formSuccess');
  const nameInput = document.getElementById('userName');
  const distanceSelect = document.getElementById('userDistance');
  const messageInput = document.getElementById('userMessage');
  const nameError = document.getElementById('nameError');
  const distanceError = document.getElementById('distanceError');
  const previewMessage = document.getElementById('previewMessage');
  const copyAndOpenWa = document.getElementById('copyAndOpenWa');
  const emailFallbackLink = document.getElementById('emailFallbackLink');
  const resetFormBtn = document.getElementById('resetFormBtn');
  const copyStatus = document.getElementById('copyStatus');
  let preparedGreeting = '';

  function clearErrors() {
    if (nameError) nameError.textContent = '';
    if (distanceError) distanceError.textContent = '';
    if (nameInput) nameInput.removeAttribute('aria-invalid');
    if (distanceSelect) distanceSelect.removeAttribute('aria-invalid');
  }

  if (joinForm && formSuccess) {
    joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      const name = (nameInput.value || '').trim();
      const distance = (distanceSelect.value || '').trim();
      const note = (messageInput.value || '').trim();
      let valid = true;

      if (!name) {
        nameError.textContent = 'Please add your first name so we know who to say hi to.';
        nameInput.setAttribute('aria-invalid', 'true');
        nameInput.focus();
        valid = false;
      }

      if (!distance) {
        distanceError.textContent = 'Pick a starting distance (or choose "Not sure yet").';
        distanceSelect.setAttribute('aria-invalid', 'true');
        if (valid) distanceSelect.focus();
        valid = false;
      }

      if (!valid) return;

      const lines = [
        `Hey Hundred Mile Society! I'm ${name}.`,
        `Thinking of joining the next Mile (${distance}).`
      ];
      if (note) {
        lines.push(note);
      }
      lines.push('Looking forward to saying hi at the starting line.');

      preparedGreeting = lines.join('\n');
      previewMessage.textContent = preparedGreeting;

      const subject = encodeURIComponent(`Hi from ${name} — Hundred Mile Society`);
      const body = encodeURIComponent(preparedGreeting);
      emailFallbackLink.href = `mailto:${HMS_EMAIL}?subject=${subject}&body=${body}`;

      copyStatus.textContent = '';
      joinForm.hidden = true;
      formSuccess.hidden = false;
    });

    if (copyAndOpenWa) {
      copyAndOpenWa.addEventListener('click', async () => {
        let copied = false;
        if (navigator.clipboard && window.isSecureContext && preparedGreeting) {
          try {
            await navigator.clipboard.writeText(preparedGreeting);
            copied = true;
          } catch (_) {
            copied = false;
          }
        } else if (preparedGreeting) {
          try {
            const temp = document.createElement('textarea');
            temp.value = preparedGreeting;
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

        copyStatus.textContent = copied
          ? 'Copied! Opening the WhatsApp community — paste your intro once you join.'
          : 'Opening the WhatsApp community — feel free to copy the message above.';

        window.open(WA_JOIN_URL, '_blank', 'noopener,noreferrer');
      });
    }

    if (resetFormBtn) {
      resetFormBtn.addEventListener('click', () => {
        formSuccess.hidden = true;
        joinForm.hidden = false;
        copyStatus.textContent = '';
        nameInput.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Footer Year
     ------------------------------------------------------------------------ */
  const footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }
})();
