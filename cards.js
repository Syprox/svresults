/* Доповнює картки .sv-results .work: медаль, рівень нагороди, блок керівника */
(function () {
  const TIERS = [
    ['grandpri', 'tier-gp', '♛', 'Гран-прі'],
    ['first-place', 'tier-1', 'І', 'місце'],
    ['second-place', 'tier-2', 'ІІ', 'місце'],
    ['third-place', 'tier-3', 'ІІІ', 'місце']
  ];
  const COLORS = ['#5b2a86', '#c8102e', '#f4b400', '#8b3dff'];

  function confetti(card) {
    for (let i = 0; i < 18; i++) {
      const bit = document.createElement('i');
      bit.className = 'confetti';
      bit.style.background = COLORS[i % COLORS.length];
      bit.style.setProperty('--x', (Math.random() * -200 + 40) + 'px');
      bit.style.setProperty('--y', (Math.random() * 180 - 20) + 'px');
      card.appendChild(bit);
      setTimeout(() => bit.remove(), 1000);
    }
  }

  function mentorBlock(desc) {
    const teacher = desc.querySelector('.teacher');
    const school = desc.querySelector('.school');
    // прибираємо окремі абзаци «Керівник:» і «Заклад:»
    desc.querySelectorAll('p').forEach(p => {
      if (/^(Керівник|Заклад):$/.test(p.textContent.trim())) p.remove();
    });
    const wrap = document.createElement('div');
    wrap.className = 'mentor';
    const box = document.createElement('div');
    [[teacher, 'Керівник'], [school, 'Заклад освіти']].forEach(([p, label]) => {
      if (!p || !p.textContent.trim()) { if (p) p.remove(); return; }
      const b = document.createElement('b');
      b.textContent = label;
      p.prepend(b);
      box.appendChild(p);
    });
    if (box.children.length) { wrap.appendChild(box); desc.appendChild(wrap); }
  }

  let count = 0;

  // видима частина вікна: без закріплених шапки/підвалу та меж прокручуваних блоків
  function visibleArea(card) {
    let top = 0, bottom = document.documentElement.clientHeight;
    [1, bottom - 2].forEach((y, atBottom) => {
      document.elementsFromPoint(window.innerWidth / 2, y).forEach(el => {
        if (card.contains(el)) return;
        for (let n = el; n && n !== document.body; n = n.parentElement) {
          if (!/fixed|sticky/.test(getComputedStyle(n).position)) continue;
          const r = n.getBoundingClientRect();
          if (r.height < bottom / 3) {
            if (atBottom) bottom = Math.min(bottom, r.top);
            else top = Math.max(top, r.bottom);
          }
          break;
        }
      });
    });
    for (let n = card.parentElement; n && n !== document.body; n = n.parentElement) {
      if (getComputedStyle(n).overflowY === 'visible') continue;
      const r = n.getBoundingClientRect();
      top = Math.max(top, r.top);
      bottom = Math.min(bottom, r.bottom);
    }
    return { top: top + 24, bottom: bottom - 16 }; // 24px — запас для медалі
  }

  // картка росте вгору і вниз у межах вікна, а її місце в сітці не змінюється
  function setOpen(card, open) {
    const btn = card.querySelector('.more');
    const details = card.querySelector('.details');
    Object.assign(card.style, { alignSelf: '', height: '', marginTop: '', marginBottom: '' });
    const before = card.offsetHeight;
    details.hidden = !open;
    card.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Згорнути' : 'Докладніше';
    if (!open) return;

    card.style.alignSelf = 'start';
    const extra = Math.max(0, card.offsetHeight - before);
    const area = visibleArea(card);
    const rect = card.getBoundingClientRect(); // відступів ще немає, тому верх картки на своєму місці
    // порівну, але так, щоб не вийти за низ, а насамперед — за верх
    const up = Math.min(
      Math.max(extra / 2, rect.top + before + extra - area.bottom),
      rect.top - area.top
    );
    card.style.height = before + extra + 'px';
    card.style.marginTop = -up + 'px';
    card.style.marginBottom = up - extra + 'px';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      card.animate(
        [{ clipPath: `inset(${Math.max(0, up)}px -60px ${Math.max(0, extra - up)}px -60px)` },
         { clipPath: 'inset(-60px)' }],
        { duration: 300, easing: 'ease-out' }
      );
    }
  }

  const closeAll = except => document.querySelectorAll('.sv-results .work.is-open')
    .forEach(c => c !== except && setOpen(c, false));

  // усе, крім назви та ПІБ, ховаємо у віконце під карткою
  function collapse(card, desc) {
    const extra = [...desc.children].filter(el => !el.matches('.title, .participant'));
    if (!extra.length) return;
    const box = document.createElement('div');
    box.className = 'details';
    box.id = 'sv-details-' + (++count);
    box.hidden = true;
    box.append(...extra);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'more';
    btn.textContent = 'Докладніше';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', box.id);
    btn.addEventListener('click', () => {
      const open = box.hidden;
      closeAll(card);
      setOpen(card, open);
    });
    desc.append(btn, box);
  }

  // натискання поза карткою або Esc закриває віконце
  document.addEventListener('click', e => closeAll(e.target.closest('.work')));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.sv-results .work.is-open');
    if (open) { setOpen(open, false); open.querySelector('.more').focus(); }
  });

  // після зміни ширини вікна розміри треба рахувати заново
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth !== width) { width = window.innerWidth; closeAll(); }
  });

  function enhance(card) {
    if (card.dataset.svReady) return;
    card.dataset.svReady = '1';

    const place = card.querySelector('.place');
    const tier = place && TIERS.find(t => place.classList.contains(t[0]));
    if (tier) {
      card.classList.add(tier[1]);
      const medal = document.createElement('button');
      medal.type = 'button';
      medal.className = 'medal';
      medal.setAttribute('aria-label', place.textContent.trim() + ': запустити конфеті');
      medal.innerHTML = '<span>' + tier[2] + '</span><small>' + tier[3] + '</small>';
      medal.addEventListener('click', () => confetti(card));
      card.prepend(medal);
    }

    const desc = card.querySelector('.description');
    if (desc) {
      // перші три абзаци без класу: назва, техніка, матеріали
      const plain = [...desc.querySelectorAll('p:not([class])')]
        .filter(p => !/:$/.test(p.textContent.trim()));
      ['title', 'technique', 'materials'].forEach((name, i) => plain[i] && plain[i].classList.add(name));
      const title = desc.querySelector('.title');
      if (title) desc.prepend(title);
      mentorBlock(desc);
      collapse(card, desc);
    }

    // чіткіша мініатюра замість w200
    const img = card.querySelector('.image img');
    if (img) {
      img.loading = 'lazy';
      img.src = img.getAttribute('src').replace(/sz=w200\b/, 'sz=w600');
    }
  }

  const run = () => document.querySelectorAll('.sv-results .work').forEach(enhance);

  function start() {
    run();
    // картки, які з’являються на сторінці пізніше
    new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
