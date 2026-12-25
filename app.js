(() => {
  'use strict';

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EPS = 1e-9;

  function renderTex(el, tex, display) {
    if (!el) return;
    if (!window.katex) { el.textContent = tex; return; }
    try {
      katex.render(tex, el, {
        displayMode: display !== false,
        throwOnError: false,
        strict: 'ignore'
      });
    } catch (error) {
      el.textContent = tex;
    }
  }

  function renderStaticMath() {
    if (!window.renderMathInElement) return;
    renderMathInElement(document.body, {
      delimiters: [
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
      throwOnError: false,
      strict: 'ignore'
    });
  }

  /* ===== reveal and scroll progress ===== */
  function initReveal() {
    const els = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(el => {
      const siblings = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
      const index = siblings.indexOf(el);
      if (index > 0) el.style.setProperty('--reveal-delay', String(Math.min(index, 5) * 65) + 'ms');
      io.observe(el);
    });
  }

  function initScroll() {
    const bar = $('#scrollBar');
    if (!bar) return;
    let raf = 0;
    function paint() {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.width = (ratio * 100) + '%';
    }
    function schedule() {
      if (raf) return;
      raf = window.requestAnimationFrame(paint);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    paint();
  }

  /* ===== derivation steps ===== */
  const steps = [
    {
      title: '目标：把二阶递推拆开',
      desc: '面对 <span class="term">a<sub>n+2</sub> = p a<sub>n+1</sub> + q a<sub>n</sub></span>，先不猜通项。我们想找一种拆分，让新数列变成等比数列。',
      hint: '不是先猜公式，而是先设计一个能降阶的结构。',
      status: '构造特征方程',
      formulas: [
        { label: '研究对象', tex: 'a_{n+2}=p\\,a_{n+1}+q\\,a_n', tone: 'main' },
        { label: '适用前提', tex: 'q\\neq 0,\\quad x^2-px-q=0\\text{ 有实根}', tone: 'soft' }
      ]
    },
    {
      title: '先设一个拆分',
      desc: '如果能让相邻两项的差式成等比，二阶递推就降成了一阶。设：',
      hint: '左边出现同一个差式 a<sub>n+1</sub> − αa<sub>n</sub>，右边只是把它乘了 β。',
      status: '构造特征方程',
      formulas: [
        { label: '设', tex: 'a_{n+2}-\\alpha a_{n+1}=\\beta(a_{n+1}-\\alpha a_n)', tone: 'main' }
      ]
    },
    {
      title: '展开，对照系数',
      desc: '把右边展开，按照 a<sub>n+1</sub> 和 a<sub>n</sub> 的系数逐项对齐。',
      hint: '对照原来的 p、q，就会得到两根的和与积。',
      status: '构造特征方程',
      formulas: [
        { label: '展开右侧', tex: 'a_{n+2}=(\\alpha+\\beta)a_{n+1}-\\alpha\\beta a_n', tone: 'main' },
        { label: '对照原递推', tex: '\\alpha+\\beta=p,\\qquad \\alpha\\beta=-q', tone: 'soft' }
      ]
    },
    {
      title: '特征方程出现了',
      desc: 'α、β 的和是 p，积是 −q；它们正好是二次方程的两个根。',
      hint: '这个方程是为了让拆分成立而构造的，不是额外假设。',
      status: '构造特征方程',
      formulas: [
        { label: '两根关系', tex: '(x-\\alpha)(x-\\beta)=0', tone: 'main' },
        { label: '特征方程', tex: 'x^2-px-q=0', tone: 'soft' }
      ]
    },
    {
      title: '两根不等，得到两支等比数列',
      desc: '由第 2 步，差式是等比数列。把 α、β 互换，又得到另一支。两支等比数列，就是通项的两个积木。',
      hint: '这里用到了 α ≠ β；如果两根相等，这两支会变成同一支，后面单独处理。',
      status: '证明通项',
      formulas: [
        { label: '第一支（公比 β）', tex: 'u_n=a_{n+1}-\\alpha a_n=(a_2-\\alpha a_1)\\beta^{n-1}', tone: 'main' },
        { label: '第二支（公比 α）', tex: 'v_n=a_{n+1}-\\beta a_n=(a_2-\\beta a_1)\\alpha^{n-1}', tone: 'soft' }
      ]
    },
    {
      title: '两式相减，解出 aₙ',
      desc: 'u<sub>n</sub> − v<sub>n</sub> 恰好剩下 (β − α)a<sub>n</sub>。',
      hint: '因为两根不等，α − β 不为 0，可以放心除以它。',
      status: '证明通项',
      formulas: [
        { label: '相减', tex: 'a_n=\\frac{u_n-v_n}{\\beta-\\alpha}', tone: 'main' },
        { label: '整理', tex: 'a_n=C\\alpha^{n-1}+D\\beta^{n-1}', tone: 'soft' }
      ]
    },
    {
      title: '用前两项钉住常数',
      desc: '通项里有两个待定常数。把 n=1,2 代入，就能用 a<sub>1</sub>、a<sub>2</sub> 定出它们。',
      hint: 'α − β ≠ 0，所以这组方程有唯一解；C、D 不用死记，重新解一次也很快。',
      status: '证明通项',
      formulas: [
        { label: '代入 n=1,2', tex: '\\begin{cases}C+D=a_1\\\\ C\\alpha+D\\beta=a_2\\end{cases}', tone: 'main' },
        { label: '解得', tex: 'C=\\frac{a_2-\\beta a_1}{\\alpha-\\beta},\\qquad D=\\frac{\\alpha a_1-a_2}{\\alpha-\\beta}', tone: 'soft' }
      ]
    },
    {
      title: '代回验证，并收尾',
      desc: 'α、β 满足特征方程，所以两支解都满足原递推；C、D 又保证前两项一致。递推式会唯一决定后面的每一项，因此这就是原数列的通项。',
      hint: '验证 + 初值 + 唯一性，证明闭环。',
      status: '证明通项',
      formulas: [
        { label: '验证', tex: 'C\\alpha^{n-1}+D\\beta^{n-1}\\text{ 满足原递推}', tone: 'main' },
        { label: '收尾', tex: 'n=1,2\\text{ 匹配}\\quad\\Longrightarrow\\quad\\text{唯一}', tone: 'soft' }
      ]
    },
    {
      title: '如果两根相等：少了一支独立解',
      desc: '若 α = β = r，两支等比解会重合成同一支。此时作换元：设 a<sub>n</sub> = b<sub>n</sub>r<sup>n−1</sup>。',
      hint: '这里要求 r ≠ 0；q = 0 的退化情形在实验台单独处理。',
      status: '处理重根',
      formulas: [
        { label: '两根相等', tex: '\\alpha=\\beta=r,\\qquad p=2r,\\qquad q=-r^2', tone: 'main' },
        { label: '换元', tex: 'a_n=b_n r^{n-1}', tone: 'soft' }
      ]
    },
    {
      title: 'bₙ 是等差数列，所以多了个 n',
      desc: '把 a<sub>n</sub> = b<sub>n</sub>r<sup>n−1</sup> 代回，整理后相邻差相等。b<sub>n</sub> 是等差数列，通项里自然出现 n。',
      hint: '这就是多出来的 n 的来历：不是硬凑，而是换元后的等差数列决定的。',
      status: '处理重根',
      formulas: [
        { label: '代回', tex: 'b_{n+2}-b_{n+1}=b_{n+1}-b_n', tone: 'main' },
        { label: '结论', tex: 'a_n=(A+Bn)r^{n-1}', tone: 'soft' },
        { label: '前两项', tex: 'A+B=a_1,\\qquad (A+2B)r=a_2', tone: 'soft' }
      ]
    }
  ];

  function initDerive() {
    const prev = $('#derivePrev');
    const next = $('#deriveNext');
    const autoBtn = $('#deriveAuto');
    const autoLabel = $('#autoLabel');
    const dots = $('#stepDots');
    const count = $('#stepCount');
    const title = $('#stepTitle');
    const desc = $('#stepDesc');
    const hint = $('#stepHint');
    const formulas = $('#stepFormulas');
    const bar = $('#deriveBar');
    const status = $('#deriveStatus');
    const shell = $('#derive');
    if (!prev || !next || !dots || !formulas) return;

    let current = 0;
    let autoTimer = null;

    dots.innerHTML = steps.map((_, index) => {
      return '<button type="button" class="step-dot" data-step="' + index + '" aria-label="第 ' + (index + 1) + ' 步"></button>';
    }).join('');

    function dotNodes() { return $$('.step-dot', dots); }

    function animateIn() {
      if (reduceMotion || !Element.prototype.animate) return;
      const targets = [title, desc, hint, formulas];
      targets.forEach((el, index) => {
        el.animate([
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 360, delay: index * 35, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
      });
    }

    function setStep(index, animate) {
      const safe = Math.max(0, Math.min(steps.length - 1, index));
      current = safe;
      const step = steps[safe];
      count.textContent = String(safe + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
      title.textContent = step.title;
      desc.innerHTML = step.desc;
      hint.innerHTML = step.hint || '';
      status.textContent = step.status || '';
      prev.disabled = safe === 0;
      next.disabled = safe === steps.length - 1;
      bar.style.width = ((safe + 1) / steps.length * 100) + '%';

      formulas.innerHTML = '';
      step.formulas.forEach(item => {
        const card = document.createElement('div');
        card.className = 'eq-card ' + (item.tone === 'soft' ? 'eq-soft' : 'eq-main');
        const label = document.createElement('div');
        label.className = 'eq-label';
        label.textContent = item.label || '';
        const body = document.createElement('div');
        body.className = 'eq-body';
        card.appendChild(label);
        card.appendChild(body);
        renderTex(body, item.tex, true);
        formulas.appendChild(card);
      });

      dotNodes().forEach((dot, i) => {
        dot.classList.toggle('active', i === safe);
        dot.classList.toggle('done', i < safe);
        if (i === safe) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      });

      if (animate !== false) animateIn();
    }

    function stopAuto() {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
      autoBtn.setAttribute('aria-pressed', 'false');
      autoLabel.textContent = '自动演示';
    }

    function startAuto() {
      stopAuto();
      if (current >= steps.length - 1) setStep(0);
      autoBtn.setAttribute('aria-pressed', 'true');
      autoLabel.textContent = '暂停演示';
      autoTimer = window.setInterval(() => {
        if (current >= steps.length - 1) {
          stopAuto();
          return;
        }
        setStep(current + 1);
        if (current >= steps.length - 1) stopAuto();
      }, 4600);
    }

    prev.addEventListener('click', () => { stopAuto(); setStep(current - 1); });
    next.addEventListener('click', () => { stopAuto(); setStep(current + 1); });
    autoBtn.addEventListener('click', () => {
      if (autoTimer) stopAuto();
      else startAuto();
    });
    dots.addEventListener('click', event => {
      const target = event.target.closest('.step-dot');
      if (!target) return;
      stopAuto();
      setStep(Number(target.dataset.step));
    });

    function deriveInView() {
      if (!shell) return false;
      const rect = shell.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.82 && rect.bottom > window.innerHeight * 0.16;
    }

    document.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      if (!deriveInView()) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stopAuto();
        setStep(current + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stopAuto();
        setStep(current - 1);
      }
    });

    setStep(0, false);
  }

  /* ===== interactive lab ===== */
  function initLab() {
    const pRange = $('#pRange');
    const qRange = $('#qRange');
    const a1Input = $('#a1Input');
    const a2Input = $('#a2Input');
    const pOut = $('#pOut');
    const qOut = $('#qOut');
    const presets = $$('.preset');
    const quadEquation = $('#quadEquation');
    const deltaBadge = $('#deltaBadge');
    const caseBadge = $('#caseBadge');
    const rootCount = $('#rootCount');
    const rootsOutput = $('#rootsOutput');
    const generalTerm = $('#generalTerm');
    const constantsLine = $('#constantsLine');
    const verify = $('#verify');
    const caseNote = $('#caseNote');
    const sequenceRow = $('#sequenceRow');
    const decompTable = $('#decompTable');
    const parabolaSvg = $('#parabolaSvg');
    if (!pRange || !qRange || !a1Input || !a2Input || !parabolaSvg) return;

    const state = {
      p: Number(pRange.value),
      q: Number(qRange.value),
      a1: Number(a1Input.value),
      a2: Number(a2Input.value)
    };
    let frame = 0;

    function fmt(value, digits) {
      const d = digits === undefined ? 3 : digits;
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
      if (Math.abs(value) < 1e-10) return '0';
      if (Math.abs(value) >= 1e7) return value.toExponential(2).replace('e+', 'e');
      return String(Number(value.toFixed(d)));
    }

    function fmtOut(value) {
      return fmt(value).replace('-', '−');
    }

    function signed(value, digits) {
      return (value < 0 ? '−' : '') + fmt(Math.abs(value), digits);
    }

    function quadEqTex(p, q) {
      let out = 'x^2';
      const linear = -p;
      const constant = -q;
      if (Math.abs(linear) > EPS) {
        out += (linear > 0 ? '+' : '-') + (Math.abs(linear) === 1 ? '' : fmt(Math.abs(linear))) + 'x';
      }
      if (Math.abs(constant) > EPS) {
        out += (constant > 0 ? '+' : '-') + fmt(Math.abs(constant));
      }
      return out + '=0';
    }

    function baseTex(base) {
      if (Math.abs(base - 1) < EPS) return '1';
      if (Math.abs(base + 1) < EPS) return '\\left(-1\\right)';
      if (base < 0) return '\\left(' + fmt(base, 3) + '\\right)';
      return fmt(base, 3);
    }

    function branchPart(coef, base) {
      if (Math.abs(coef) < 1e-10) return null;
      const negative = coef < 0;
      const abs = Math.abs(coef);
      let text = '';
      if (Math.abs(abs - 1) > 1e-9) text += fmt(abs, 3) + '\\cdot ';
      text += baseTex(base) + '^{n-1}';
      return { text: text, negative: negative };
    }

    function combineParts(parts) {
      let out = '';
      parts.forEach(part => {
        if (!part) return;
        if (!out) out = (part.negative ? '-' : '') + part.text;
        else out += (part.negative ? '-' : '+') + part.text;
      });
      return out || '0';
    }

    function repeatedTex(model) {
      const A = model.A;
      const B = model.B;
      const r = model.r;
      const hasA = Math.abs(A) > 1e-10;
      const hasB = Math.abs(B) > 1e-10;
      if (!hasA && !hasB) return '0';
      let poly = '';
      if (!hasB) {
        poly = fmt(A, 3);
      } else {
        const inner = [];
        if (hasA) inner.push(fmt(A, 3));
        inner.push((B < 0 ? '-' : (hasA ? '+' : '')) + (Math.abs(Math.abs(B) - 1) < 1e-9 ? '' : fmt(Math.abs(B), 3) + '\\cdot ') + 'n');
        poly = '\\left(' + inner.join('') + '\\right)';
      }
      const power = baseTex(r) + '^{n-1}';
      if (poly === '1') return power;
      return poly + '\\cdot ' + power;
    }

    function formulaTerm(model, n) {
      if (model.caseType === 'distinct') {
        return model.C * Math.pow(model.alpha, n - 1) + model.D * Math.pow(model.beta, n - 1);
      }
      if (model.caseType === 'repeated') {
        return (model.A + model.B * n) * Math.pow(model.r, n - 1);
      }
      if (model.caseType === 'deg') {
        if (n === 1) return model.a1;
        return Math.pow(model.p, n - 2) * model.a2;
      }
      return NaN;
    }

    function analyze(p, q, a1, a2) {
      const terms = [a1, a2];
      for (let i = 2; i < 10; i += 1) terms.push(p * terms[i - 1] + q * terms[i - 2]);
      const delta = p * p + 4 * q;
      const qZero = Math.abs(q) < EPS;
      const model = { p: p, q: q, a1: a1, a2: a2, terms: terms, delta: delta, qZero: qZero, caseType: 'complex' };

      if (qZero) {
        model.caseType = 'deg';
        model.alpha = 0;
        model.beta = p;
        model.roots = [0, p];
      } else if (delta > EPS) {
        model.caseType = 'distinct';
        model.alpha = (p + Math.sqrt(delta)) / 2;
        model.beta = (p - Math.sqrt(delta)) / 2;
        model.C = (a2 - model.beta * a1) / (model.alpha - model.beta);
        model.D = a1 - model.C;
        model.roots = [model.alpha, model.beta];
      } else if (delta >= -EPS) {
        model.caseType = 'repeated';
        model.r = p / 2;
        model.B = a2 / model.r - a1;
        model.A = a1 - model.B;
        model.roots = [model.r];
      } else {
        model.caseType = 'complex';
        model.roots = [];
      }

      if (model.caseType !== 'complex') {
        model.verifyOk = true;
        for (let n = 1; n <= 10; n += 1) {
          const actual = terms[n - 1];
          const predicted = formulaTerm(model, n);
          if (!Number.isFinite(predicted) || Math.abs(predicted - actual) > 1e-7 * Math.max(1, Math.abs(actual), Math.abs(predicted))) {
            model.verifyOk = false;
            break;
          }
        }
      }
      return model;
    }

    function caseLabel(model) {
      if (model.caseType === 'distinct') return { text: '两根不等', cls: 'case-distinct', count: '2 个实根' };
      if (model.caseType === 'repeated') return { text: '两根相等（重根）', cls: 'case-repeated', count: '1 个实根（二重）' };
      if (model.caseType === 'deg') return { text: 'q = 0 · 退化为等比', cls: 'case-degenerate', count: model.p === 0 ? '两根都为 0' : '根 0 与 p' };
      return { text: '无实根', cls: 'case-complex', count: '0 个实根' };
    }

    function renderParabola(model) {
      const p = model.p;
      const q = model.q;
      const W = 440;
      const H = 300;
      const padL = 48;
      const padR = 18;
      const padT = 20;
      const padB = 36;
      let center = p / 2;
      let half = 3.6;

      if (model.caseType === 'distinct') {
        center = (model.alpha + model.beta) / 2;
        half = Math.max(3.2, Math.abs(model.alpha - model.beta) / 2 + 1.8);
      } else if (model.caseType === 'repeated') {
        center = model.r;
        half = 3.2;
      } else if (model.caseType === 'deg') {
        center = p / 2;
        half = Math.max(3.2, Math.abs(p) / 2 + 1.8);
      }

      const xmin = center - half;
      const xmax = center + half;
      const count = 96;
      const pts = [];
      let ymin = 0;
      let ymax = 0;
      for (let i = 0; i <= count; i += 1) {
        const x = xmin + (xmax - xmin) * i / count;
        const y = x * x - p * x - q;
        pts.push({ x: x, y: y });
        ymin = Math.min(ymin, y);
        ymax = Math.max(ymax, y);
      }
      const yPad = Math.max((ymax - ymin) * 0.12, 0.6);
      ymin -= yPad;
      ymax += yPad;

      function X(x) { return padL + (x - xmin) / (xmax - xmin) * (W - padL - padR); }
      function Y(y) { return H - padB - (y - ymin) / (ymax - ymin) * (H - padT - padB); }

      const curve = pts.map((pt, i) => (i === 0 ? 'M' : 'L') + X(pt.x).toFixed(2) + ' ' + Y(pt.y).toFixed(2)).join(' ');
      const yZero = Y(0);
      const parts = [];
      parts.push('<defs><linearGradient id="curveGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9683d"></stop><stop offset="1" stop-color="#2d7c78"></stop></linearGradient></defs>');
      parts.push('<line class="axis" x1="' + padL + '" y1="' + yZero.toFixed(2) + '" x2="' + (W - padR) + '" y2="' + yZero.toFixed(2) + '"></line>');
      if (xmin < 0 && xmax > 0) {
        parts.push('<line class="axis" x1="' + X(0).toFixed(2) + '" y1="' + padT + '" x2="' + X(0).toFixed(2) + '" y2="' + (H - padB) + '"></line>');
      }
      parts.push('<path class="curve" d="' + curve + '"></path>');
      parts.push('<text class="axis-label" x="' + (W - padR + 4) + '" y="' + (yZero + 4).toFixed(2) + '">x</text>');
      parts.push('<text class="axis-label" x="' + (padL - 12) + '" y="' + (padT + 10) + '">y</text>');

      function addMarker(x, label, cls, below) {
        const px = X(x);
        const labelY = below ? yZero + 23 : yZero - 12;
        parts.push('<circle class="root-marker ' + cls + '" cx="' + px.toFixed(2) + '" cy="' + yZero.toFixed(2) + '" r="5.5"></circle>');
        parts.push('<text class="root-label ' + cls + '" x="' + px.toFixed(2) + '" y="' + labelY.toFixed(2) + '" text-anchor="middle">' + label + '</text>');
      }

      let summary = '抛物线 y=x^2-' + p + 'x-' + q + '，横轴无交点';
      if (model.caseType === 'distinct') {
        const px1 = X(model.alpha);
        const px2 = X(model.beta);
        const close = Math.abs(px1 - px2) < 54;
        addMarker(model.alpha, 'α', 'a', close);
        addMarker(model.beta, 'β', 'b', false);
        summary = '抛物线 y=x^2-' + p + 'x-' + q + '，横轴交点为 α 和 β';
      } else if (model.caseType === 'repeated') {
        addMarker(model.r, 'r', 'r', false);
        summary = '抛物线 y=x^2-' + p + 'x-' + q + '，横轴有一个二重交点 r';
      } else if (model.caseType === 'deg') {
        if (Math.abs(model.p) < EPS) {
          addMarker(0, '0', 'r', false);
          summary = '抛物线 y=x^2，横轴交点 0';
        } else {
          addMarker(0, '0', 'a', false);
          addMarker(model.p, 'p', 'b', Math.abs(model.p) < 1.2);
          summary = '抛物线 y=x^2-' + p + 'x，横轴交点为 0 与 p';
        }
      } else {
        parts.push('<text class="no-root-text" x="' + (W - padR) + '" y="' + (padT + 14) + '" text-anchor="end">无实根</text>');
      }

      parts.push('<path class="guide" d="M' + (padL + 2) + ' ' + (yZero.toFixed(2)) + ' L' + (W - padR - 2) + ' ' + yZero.toFixed(2) + '"></path>');
      parabolaSvg.innerHTML = parts.join('');
      parabolaSvg.setAttribute('aria-label', summary);
    }

    function renderDecomp(model) {
      if (model.caseType === 'complex') {
        decompTable.innerHTML = '<div class="decomp-empty">Δ &lt; 0，没有实特征根，因此没有两支实等比解的拆分。</div>';
        return;
      }
      if (model.caseType === 'deg') {
        const extra = Math.abs(model.p) < EPS
          ? ' 这里 p=0，所以从第三项起数列全为 0。'
          : ' 从第二项起，每项等于前一项乘 p。';
        decompTable.innerHTML = '<div class="decomp-empty"><strong>q=0</strong>：特征根为 0 与 p，数列从第二项起直接成等比，不需要两支解相加。' + extra + '</div>';
        return;
      }

      const ns = [1, 2, 3, 4, 5, 6];
      let rows = [];
      if (model.caseType === 'distinct') {
        const aVals = ns.map(n => model.C * Math.pow(model.alpha, n - 1));
        const bVals = ns.map(n => model.D * Math.pow(model.beta, n - 1));
        const sumVals = ns.map((n) => formulaTerm(model, n));
        rows = [
          { label: 'α 分支', cls: 'branch-a', vals: aVals },
          { label: 'β 分支', cls: 'branch-b', vals: bVals },
          { label: '相加', cls: 'sum', vals: sumVals }
        ];
      } else if (model.caseType === 'repeated') {
        const aVals = ns.map(n => model.A * Math.pow(model.r, n - 1));
        const bVals = ns.map(n => model.B * n * Math.pow(model.r, n - 1));
        const sumVals = ns.map((n) => formulaTerm(model, n));
        rows = [
          { label: 'A·rⁿ⁻¹', cls: 'r', vals: aVals },
          { label: 'B·n·rⁿ⁻¹', cls: 'r', vals: bVals },
          { label: '相加', cls: 'sum', vals: sumVals }
        ];
      }

      let html = '<div class="decomp-scroll"><div class="decomp-grid">';
      html += '<div class="decomp-cell decomp-head decomp-rowlabel">n</div>';
      ns.forEach(n => { html += '<div class="decomp-cell decomp-head">' + n + '</div>'; });
      rows.forEach(row => {
        html += '<div class="decomp-cell decomp-rowlabel ' + row.cls + '">' + row.label + '</div>';
        row.vals.forEach(v => { html += '<div class="decomp-cell">' + fmt(v, 4) + '</div>'; });
      });
      html += '</div></div>';
      decompTable.innerHTML = html;
    }

    function updateLab() {
      frame = 0;
      const model = analyze(state.p, state.q, state.a1, state.a2);
      const label = caseLabel(model);

      pOut.textContent = fmtOut(state.p);
      qOut.textContent = fmtOut(state.q);
      renderTex(quadEquation, quadEqTex(state.p, state.q), false);

      deltaBadge.textContent = 'Δ = ' + fmt(model.delta, 2);
      deltaBadge.className = 'delta-badge ' + (model.delta > EPS ? 'pos' : (model.delta >= -EPS ? 'zero' : 'neg'));
      caseBadge.textContent = label.text;
      caseBadge.className = 'case-badge ' + label.cls;
      rootCount.textContent = label.count;

      if (model.caseType === 'distinct') {
        renderTex(rootsOutput, '\\alpha\\approx ' + fmt(model.alpha, 3) + ',\\qquad \\beta\\approx ' + fmt(model.beta, 3), false);
        const term = combineParts([branchPart(model.C, model.alpha), branchPart(model.D, model.beta)]);
        renderTex(generalTerm, 'a_n\\approx ' + term, false);
        constantsLine.textContent = '由 a₁=' + fmt(state.a1, 2) + '，a₂=' + fmt(state.a2, 2) + ' 解得 C≈' + signed(model.C, 3) + '，D≈' + signed(model.D, 3) + '。';
        caseNote.textContent = '两根都不为 0（q≠0），两支等比数列都成立；α−β≠0，常数唯一。';
      } else if (model.caseType === 'repeated') {
        renderTex(rootsOutput, 'r\\approx ' + fmt(model.r, 3), false);
        renderTex(generalTerm, 'a_n\\approx ' + repeatedTex(model), false);
        constantsLine.textContent = '由 a₁=' + fmt(state.a1, 2) + '，a₂=' + fmt(state.a2, 2) + ' 解得 A≈' + signed(model.A, 3) + '，B≈' + signed(model.B, 3) + '。';
        caseNote.textContent = 'r≠0；通项里的 n 来自换元后的等差数列 bₙ。';
      } else if (model.caseType === 'deg') {
        const rootText = Math.abs(model.p) < EPS ? 'x_1=x_2=0' : 'x_1=0,\\qquad x_2=' + fmt(model.p, 3);
        renderTex(rootsOutput, rootText, false);
        let pieces = 'a_n=\\begin{cases}' + fmt(state.a1, 3) + ',&n=1\\\\';
        if (Math.abs(model.p) < EPS) {
          pieces += fmt(state.a2, 3) + ',&n=2\\\\0,&n\\ge3\\end{cases}';
        } else {
          pieces += fmt(state.a2, 3) + '\\cdot ' + baseTex(model.p) + '^{n-2},&n\\ge2\\end{cases}';
        }
        renderTex(generalTerm, pieces, false);
        constantsLine.textContent = 'a₁ 只在第一项；从第二项起，每项乘 p。' + (Math.abs(model.p) < EPS ? ' 这里 p=0，所以第三项起全是 0。' : '');
        caseNote.textContent = 'q=0 时特征根为 0 和 p，递推从 a_{n+2}=p a_{n+1} 开始，不能直接套两根不等的常数公式。';
      } else {
        renderTex(rootsOutput, '\\alpha,\\beta=\\frac{' + fmt(state.p, 3) + '\\pm i\\sqrt{' + fmt(-model.delta, 3) + '}}{2}', false);
        generalTerm.textContent = '—';
        constantsLine.textContent = '没有实特征根，不展开实通项公式。';
        caseNote.textContent = 'Δ<0：特征方程没有实根，但递推仍能生成实数项；这类数列的通项需要复数根与三角形式。';
      }

      if (model.caseType === 'complex') {
        verify.className = 'verify warn';
        verify.textContent = '已按递推生成前 10 项；无实根公式。';
      } else if (model.verifyOk) {
        verify.className = 'verify ok';
        verify.textContent = '✓ 前 10 项与通项公式一致。';
      } else {
        verify.className = 'verify bad';
        verify.textContent = '前 10 项核对有差异。';
      }

      renderParabola(model);
      renderDecomp(model);

      let chips = '';
      model.terms.forEach((value, index) => {
        chips += '<div class="seq-chip" style="animation-delay:' + (index * 24) + 'ms"><span class="seq-index">a<sub>' + (index + 1) + '</sub></span><strong' + (value < -EPS ? ' class="negative"' : '') + '>' + fmt(value, 4) + '</strong></div>';
      });
      sequenceRow.innerHTML = chips;

      presets.forEach(btn => {
        const matches = Math.abs(Number(btn.dataset.p) - state.p) < EPS &&
          Math.abs(Number(btn.dataset.q) - state.q) < EPS &&
          Math.abs(Number(btn.dataset.a1) - state.a1) < EPS &&
          Math.abs(Number(btn.dataset.a2) - state.a2) < EPS;
        btn.classList.toggle('active', matches);
      });
    }

    function scheduleUpdate() {
      if (frame) return;
      frame = window.requestAnimationFrame(updateLab);
    }

    function syncControls() {
      pRange.value = String(state.p);
      qRange.value = String(state.q);
      a1Input.value = String(state.a1);
      a2Input.value = String(state.a2);
      pOut.textContent = fmtOut(state.p);
      qOut.textContent = fmtOut(state.q);
    }

    pRange.addEventListener('input', () => { state.p = Number(pRange.value); scheduleUpdate(); });
    qRange.addEventListener('input', () => { state.q = Number(qRange.value); scheduleUpdate(); });

    function bindNumberInput(input, key) {
      input.addEventListener('input', () => {
        if (input.value === '') return;
        const value = Number(input.value);
        if (Number.isFinite(value)) {
          state[key] = value;
          scheduleUpdate();
        }
      });
      input.addEventListener('blur', () => {
        if (input.value === '' || !Number.isFinite(Number(input.value))) {
          input.value = String(state[key]);
        } else {
          state[key] = Math.max(-20, Math.min(20, Number(input.value)));
          input.value = String(state[key]);
          updateLab();
        }
      });
    }
    bindNumberInput(a1Input, 'a1');
    bindNumberInput(a2Input, 'a2');

    presets.forEach(btn => {
      btn.addEventListener('click', () => {
        state.p = Number(btn.dataset.p);
        state.q = Number(btn.dataset.q);
        state.a1 = Number(btn.dataset.a1);
        state.a2 = Number(btn.dataset.a2);
        syncControls();
        updateLab();
      });
    });

    syncControls();
    updateLab();
  }

  /* ===== quiz ===== */
  function initQuiz() {
    const list = $('#quizList');
    if (!list) return;
    const items = [
      {
        question: '两根不相等，α = 3，β = 2。通项应该先设成什么形式？',
        options: [
          { html: 'C·3<sup>n−1</sup> + D·2<sup>n−1</sup>', correct: true },
          { html: '(A + Bn)·2<sup>n−1</sup>' },
          { html: 'C·3<sup>n</sup> + D·2<sup>n</sup>' },
          { html: '3<sup>n−1</sup> + 2<sup>n−1</sup>' }
        ],
        why: '两根不等时有两个独立的等比解，先引入两个待定常数 C、D，再用 a₁、a₂ 定它们。'
      },
      {
        question: 'r = 2 是二重根，a₁ = 1，a₂ = 4。通项是？',
        options: [
          { html: '2<sup>n−1</sup>' },
          { html: 'n·2<sup>n−1</sup>', correct: true },
          { html: '(n+1)·2<sup>n−1</sup>' },
          { html: '2<sup>n</sup>' }
        ],
        why: '设 aₙ = (A + Bn)·2<sup>n−1</sup>。由 A+B=1、(A+2B)·2=4 得 B=1、A=0，所以 aₙ = n·2<sup>n−1</sup>。'
      },
      {
        question: '当 q = 0 时，递推变成 aₙ₊₂ = p·aₙ₊₁。下面哪种处理正确？',
        options: [
          { html: '从第二项起是公比为 p 的等比数列：aₙ = p<sup>n−2</sup>a₂（n≥2）', correct: true },
          { html: '直接套两根不等的公式，忽略根 0 的项即可' },
          { html: '这时一定是二重根' },
          { html: '这样的递推没有通项' }
        ],
        why: 'q=0 时 aₙ₊₂ = p·aₙ₊₁，数列从 a₂ 起直接成等比。a₁ 不受这个关系约束，单独保留。'
      }
    ];

    list.innerHTML = items.map((item, index) => {
      const options = item.options.map((option, optionIndex) => {
        return '<button type="button" class="quiz-option" data-option="' + optionIndex + '">' + option.html + '</button>';
      }).join('');
      return '<article class="quiz-item" data-item="' + index + '">' +
        '<div class="quiz-head"><span class="quiz-number">Q' + (index + 1) + '</span><h3 class="quiz-question">' + item.question + '</h3></div>' +
        '<div class="quiz-options">' + options + '</div>' +
        '<div class="quiz-feedback" role="status" hidden></div>' +
      '</article>';
    }).join('');

    $$('.quiz-item', list).forEach((article, index) => {
      const item = items[index];
      const feedback = $('.quiz-feedback', article);
      const buttons = $$('.quiz-option', article);
      buttons.forEach((button, optionIndex) => {
        button.addEventListener('click', () => {
          const option = item.options[optionIndex];
          if (article.classList.contains('solved')) return;
          if (option.correct) {
            article.classList.add('solved');
            button.classList.add('correct');
            buttons.forEach((other, i) => {
              other.disabled = true;
              if (i !== optionIndex) other.classList.add('muted');
            });
            feedback.hidden = false;
            feedback.className = 'quiz-feedback';
            feedback.innerHTML = '<strong>对。</strong>' + item.why;
          } else {
            button.classList.add('wrong');
            button.disabled = true;
            feedback.hidden = false;
            feedback.className = 'quiz-feedback hint';
            feedback.innerHTML = '再想想：这个形式跟当前根的情况不匹配。';
          }
        });
      });
    });
  }

  function boot() {
    renderStaticMath();
    initReveal();
    initScroll();
    initDerive();
    initLab();
    initQuiz();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
