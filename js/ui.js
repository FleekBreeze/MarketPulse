class UI {
  constructor(game) {
    this.game = game;
  }

  render() {
    const game = this.game;
    const t = I18N[game.lang];
    const p = game.player;
    const nw = p.calculateNetWorth(game.marketEngine);

    // Textos estáticos i18n
    document.getElementById('label-trader').innerText = t.trader + ":";
    document.getElementById('label-day').innerText = t.day + ":";
    document.getElementById('label-cash').innerText = t.cash + ":";
    document.getElementById('label-networth').innerText = t.networth + ":";
    document.getElementById('label-job').innerText = t.job + ":";
    document.getElementById('label-salary').innerText = t.salary + ":";
    document.getElementById('btn-next-day').innerText = t.btnNextDay;
    document.getElementById('btn-reset').innerText = t.btnReset;
    document.getElementById('btn-tutorial').innerText = t.btnTutorial;
    document.getElementById('title-news').innerText = t.titleNews;
    document.getElementById('title-stats').innerText = t.titleStats;
    document.getElementById('title-market').innerText = t.titleMarket;
    document.getElementById('tab-portfolio-btn').innerText = t.tabPortfolio;
    document.getElementById('tab-bank-btn').innerText = t.tabBank;
    document.getElementById('tab-lifestyle-btn').innerText = t.tabLifestyle;
    document.getElementById('tab-profile-btn').innerText = t.tabProfile;
    document.getElementById('btn-lang').innerText = game.lang === 'pt' ? '🌐 PT' : '🌐 EN';

    // Cabeçalho
    document.getElementById('player-name').innerText = p.name;
    document.getElementById('current-day').innerText = game.day;
    document.getElementById('player-cash').innerText = `$${p.cash.toFixed(2)}`;
    document.getElementById('player-networth').innerText = `$${nw.toFixed(2)}`;
    document.getElementById('player-job').innerText = p.getJob().title[game.lang];
    document.getElementById('player-salary').innerText = `+$${p.getJob().salary.toFixed(2)}/turno`;

    const debtStatus = document.getElementById('debt-status');
    if (p.bankDebt > 0) {
      debtStatus.innerText = `(${t.debt} $${p.bankDebt.toFixed(2)})`;
      debtStatus.classList.remove('hidden');
    } else debtStatus.classList.add('hidden');

    // Short toggle
    const shortBtn = document.getElementById('btn-short-toggle');
    shortBtn.innerText = game.isShortSellingActive ? 'ON' : 'OFF';
    shortBtn.classList.toggle('short-active', game.isShortSellingActive);
    shortBtn.classList.toggle('short-inactive', !game.isShortSellingActive);

    this.renderNews();
    this.renderAchievements();
    this.renderMarket();
    this.renderPortfolio();
    this.renderBank();
    this.renderLifestyleLists();
    this.renderProfile();
    this.renderSeedSection();

    setTimeout(() => this.drawNetWorthChart(), 0);
  }

  renderNews() {
    const game = this.game;
    const newsContainer = document.getElementById('news-feed');
    newsContainer.innerHTML = '';
    if (game.newsEngine.currentNews && game.newsEngine.currentNews.length > 0) {
      game.newsEngine.currentNews.forEach(news => {
        const card = document.createElement('div');
        card.className = 'news-card';
        const newsText = typeof news.text === 'object' ? news.text[game.lang] : news.text;
        card.innerHTML = `<div class="type">[${news.type}]</div><div>${newsText}</div>`;
        newsContainer.appendChild(card);
      });
    } else {
      newsContainer.innerHTML = `<p style="color:#565f89; font-size:8px;">Sem notícias no momento.</p>`;
    }
  }

  renderAchievements() {
    const game = this.game;
    const achContainer = document.getElementById('achievements-container');
    achContainer.innerHTML = '';
    CONFIG.ACHIEVEMENTS.forEach(ach => {
      const isUnlocked = game.player.unlockedAchievements.includes(ach.id);
      const achCard = document.createElement('div');
      achCard.className = `achievement-card ${isUnlocked ? 'unlocked' : ''}`;
      achCard.innerHTML = `<div><strong>${ach.title}</strong><p>${ach.desc}</p></div>`;
      achContainer.appendChild(achCard);
    });
  }

  renderAssetCategoryFilters() {
    const game = this.game;
    const t = I18N[game.lang];
    const labels = t.assetCategoryLabels || {};
    const container = document.getElementById('asset-category-filters');
    if (!container) return;
    container.innerHTML = '';

    const categories = ['all', ...(CONFIG.ASSET_CATEGORY_ORDER || [])];
    categories.forEach(cat => {
      // Só mostra a categoria se existir pelo menos um ativo dessa categoria (ou for "all")
      if (cat !== 'all' && !CONFIG.ASSETS.some(a => a.category === cat)) return;
      const btn = document.createElement('button');
      btn.className = `pixel-btn micro-btn category-filter-btn ${game.activeAssetCategory === cat ? 'active-filter' : ''}`;
      btn.innerText = labels[cat] || cat;
      btn.onclick = () => app.filterAssets(cat);
      container.appendChild(btn);
    });
  }

  renderMarket() {
    const game = this.game;
    const t = I18N[game.lang];
    const marketContainer = document.getElementById('market-list');
    marketContainer.innerHTML = '';

    this.renderAssetCategoryFilters();

    const assetsToShow = !game.activeAssetCategory
      ? []
      : game.activeAssetCategory === 'all'
        ? game.marketEngine.assets
        : game.marketEngine.assets.filter(a => a.category === game.activeAssetCategory);

    if (assetsToShow.length === 0) {
      marketContainer.innerHTML = `<p style="color:#565f89">${game.activeAssetCategory ? t.noAssets : t.selectCategoryPrompt}</p>`;
      return;
    }

    assetsToShow.forEach(asset => {
      const prices = asset.priceHistory;
      const currentPrice = prices[prices.length - 1];
      const prevPrice = prices.length > 1 ? prices[prices.length - 2] : currentPrice;
      const diff = currentPrice - prevPrice;
      const card = document.createElement('div');
      card.className = 'asset-card';

      const hasTrend = game.activeEffects.some(e => e.assetId === asset.id);
      const trendBadge = hasTrend ? `<span class="trend-badge" title="${t.trendActiveTitle}">〜</span>` : '';

      let actionsHTML = '';
      if (!game.isShortSellingActive) {
        actionsHTML = `
          <button class="pixel-btn success" onclick="app.buy('${asset.id}')">${t.buy}</button>
          <button class="pixel-btn danger" onclick="app.sell('${asset.id}')">${t.sell}</button>
        `;
      } else {
        actionsHTML = `
          <button class="pixel-btn danger" style="opacity: 0.8" onclick="app.short('${asset.id}')">${t.short}</button>
          <button class="pixel-btn primary" onclick="app.cover('${asset.id}')">${t.cover}</button>
        `;
      }

      card.innerHTML = `
        <div class="asset-header">
          <strong>${asset.name}${trendBadge}</strong>
          <span class="${diff >= 0 ? 'price-up' : 'price-down'}">${diff >= 0 ? '▲' : '▼'} $${currentPrice.toFixed(2)}</span>
        </div>
        <canvas id="chart-${asset.id}" class="sparkline-canvas" width="220" height="35"></canvas>
        <div class="asset-actions">
          <div class="qty-control">
            <input type="number" id="input-${asset.id}" value="1" min="1" class="pixel-input">
            <div class="qty-presets">
              <button class="pixel-btn micro-btn" onclick="app.setQty('${asset.id}', 1)">1</button>
              <button class="pixel-btn micro-btn" onclick="app.setQty('${asset.id}', 10)">10</button>
              <button class="pixel-btn micro-btn" onclick="app.setQty('${asset.id}', 100)">100</button>
              <button class="pixel-btn micro-btn warning" onclick="app.setMaxQty('${asset.id}')">MAX</button>
            </div>
          </div>
          <div class="action-btns">
            ${actionsHTML}
          </div>
        </div>
      `;
      marketContainer.appendChild(card);
      setTimeout(() => this.drawSparkline(`chart-${asset.id}`, asset.priceHistory), 0);
    });
  }

  renderPortfolio() {
    const game = this.game;
    const t = I18N[game.lang];
    const p = game.player;
    const portfolioContainer = document.getElementById('portfolio-list');
    portfolioContainer.innerHTML = '';
    let hasHoldings = false;

    for (const assetId of Object.keys(p.portfolio)) {
      const item = p.getPortfolioItem(assetId);
      if (item.amount > 0) {
        hasHoldings = true;
        const asset = game.marketEngine.getAsset(assetId);
        const currentPrice = asset.priceHistory[asset.priceHistory.length - 1];
        const totalVal = item.amount * currentPrice;
        const costBasis = item.amount * item.avgPrice;
        const pnl = totalVal - costBasis;
        const pnlPercent = item.avgPrice > 0 ? ((currentPrice - item.avgPrice) / item.avgPrice) * 100 : 0;
        const pnlClass = pnl >= 0 ? 'price-up' : 'price-down';
        const pnlSign = pnl >= 0 ? '+' : '';

        const card = document.createElement('div');
        card.className = 'asset-card';
        card.innerHTML = `
          <div class="asset-header"><strong>${asset.name}</strong><span>${t.owned}: ${item.amount} un.</span></div>
          <div class="portfolio-group-info">
            <div>${t.avgPrice}: <strong>$${item.avgPrice.toFixed(2)}</strong> | ${t.currentPrice}: <strong>$${currentPrice.toFixed(2)}</strong></div>
            <div>${t.totalVal}: <strong style="color:var(--yellow-color)">$${totalVal.toFixed(2)}</strong></div>
            <div>${t.pnl}: <strong class="${pnlClass}">${pnlSign}$${pnl.toFixed(2)} (${pnlSign}${pnlPercent.toFixed(1)}%)</strong></div>
          </div>
          <button class="pixel-btn danger close-position-btn" onclick="app.closePosition('${assetId}', false)">${t.closePosition}</button>
        `;
        portfolioContainer.appendChild(card);
      }
    }

    for (const assetId of Object.keys(p.shortPositions)) {
      const item = p.getShortItem(assetId);
      if (item.amount > 0) {
        hasHoldings = true;
        const asset = game.marketEngine.getAsset(assetId);
        const currentPrice = asset.priceHistory[asset.priceHistory.length - 1];
        const totalVal = item.amount * currentPrice;
        const pnl = (item.avgPrice - currentPrice) * item.amount;
        const pnlPercent = item.avgPrice > 0 ? ((item.avgPrice - currentPrice) / item.avgPrice) * 100 : 0;
        const pnlClass = pnl >= 0 ? 'price-up' : 'price-down';
        const pnlSign = pnl >= 0 ? '+' : '';

        const card = document.createElement('div');
        card.className = 'asset-card';
        card.style.borderColor = 'var(--red-color)';
        card.innerHTML = `
          <div class="asset-header"><strong>${asset.name} (${t.short})</strong><span>${t.cover}: ${item.amount} un.</span></div>
          <div class="portfolio-group-info">
            <div>${t.avgShortPrice}: <strong>$${item.avgPrice.toFixed(2)}</strong> | ${t.currentPrice}: <strong>$${currentPrice.toFixed(2)}</strong></div>
            <div>${t.totalVal}: <strong style="color:var(--red-color)">$${totalVal.toFixed(2)}</strong></div>
            <div>${t.pnl}: <strong class="${pnlClass}">${pnlSign}$${pnl.toFixed(2)} (${pnlSign}${pnlPercent.toFixed(1)}%)</strong></div>
          </div>
          <button class="pixel-btn primary close-position-btn" onclick="app.closePosition('${assetId}', true)">${t.closePosition}</button>
        `;
        portfolioContainer.appendChild(card);
      }
    }

    if (!hasHoldings) portfolioContainer.innerHTML = `<p style="color:#565f89">${t.noAssets}</p>`;
  }

  renderBank() {
    const game = this.game;
    const t = I18N[game.lang];
    document.getElementById('label-bank-actions').innerText = t.bankActions;
    document.getElementById('btn-loan').innerText = t.loan;
    document.getElementById('btn-pay-debt').innerText = t.payDebt;
    document.getElementById('bank-debt-display').innerText = `$${game.player.bankDebt.toFixed(2)}`;
    document.getElementById('input-loan').max = Math.max(0, game.player.getLoanLimit() - game.player.bankDebt);
  }

  renderLifestyleLists() {
    const game = this.game;
    const t = I18N[game.lang];
    const p = game.player;

    const dailyCost = p.calculateDailyMaintenance();
    const costColor = dailyCost > 0 ? 'var(--red-color)' : 'var(--green-color)';
    const costSign = dailyCost > 0 ? '-' : '+';
    document.getElementById('lifestyle-expenses-text').innerHTML =
      `${t.maintenance}: <strong style="color:${costColor}">${costSign}$${Math.abs(dailyCost).toFixed(2)}/turno</strong>`;

    const eduContainer = document.getElementById('education-list');
    eduContainer.innerHTML = '';
    CONFIG.COURSES.forEach(c => {
      const isDone = p.completedCourses.includes(c.id);
      const card = document.createElement('div');
      card.className = 'lifestyle-card';
      card.innerHTML = `<div><strong>${c.name[game.lang]}</strong> - $${c.cost}</div><button class="pixel-btn ${isDone ? '' : 'primary'}" ${isDone ? 'disabled' : ''} onclick="app.buyCourse('${c.id}')">${isDone ? t.courseCompleted : t.buy}</button>`;
      eduContainer.appendChild(card);
    });

    const luxContainer = document.getElementById('luxury-list');
    luxContainer.innerHTML = '';
    const categoryLabels = t.lifeCategoryLabels || {};
    const categoryOrder = CONFIG.LUXURY_CATEGORY_ORDER || [];

    // Agrupa os itens por categoria, preservando a ordem definida em LUXURY_CATEGORY_ORDER.
    // Itens sem categoria (ou com uma categoria desconhecida) caem em "outros".
    const grouped = {};
    CONFIG.LUXURY.forEach(l => {
      const cat = (l.category && categoryOrder.includes(l.category)) ? l.category : 'outros';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(l);
    });

    categoryOrder.forEach(cat => {
      const items = grouped[cat];
      if (!items || items.length === 0) return;

      const header = document.createElement('div');
      header.className = 'lifestyle-category-header';
      header.innerText = categoryLabels[cat] || cat;
      luxContainer.appendChild(header);

      items.forEach(l => {
        const isOwned = p.ownedLuxury.includes(l.id);
        const card = document.createElement('div');
        card.className = 'lifestyle-card';
        const maintText = l.maintenance > 0
          ? `<span style="color:var(--red-color)">-$${l.maintenance}/T</span>`
          : l.maintenance < 0
            ? `<span style="color:var(--green-color)">+$${Math.abs(l.maintenance)}/T</span>`
            : '';

        let actionHTML;
        if (isOwned) {
          const resaleValue = Math.round(l.cost * CONFIG.LUXURY_RESALE_RATE * 100) / 100;
          actionHTML = `<button class="pixel-btn danger" onclick="app.sellLuxury('${l.id}')">${t.sell} ($${resaleValue.toFixed(0)})</button>`;
        } else {
          actionHTML = `<button class="pixel-btn success" onclick="app.buyLuxury('${l.id}')">${t.buy}</button>`;
        }

        card.innerHTML = `<div><strong>${l.name[game.lang]}</strong> - $${l.cost}${maintText ? ` (${maintText})` : ''}</div>${actionHTML}`;
        luxContainer.appendChild(card);
      });
    });
  }

  renderProfile() {
    const game = this.game;
    const t = I18N[game.lang];
    const p = game.player;
    const nw = p.calculateNetWorth(game.marketEngine);
    const container = document.getElementById('profile-content');
    if (!container) return;

    const progress = CareerManager.getProgress(p);
    let careerHTML;
    if (!progress) {
      careerHTML = `<p class="profile-line">${t.profileTopTier}</p>`;
    } else {
      const courseState = progress.hasCourse ? t.profileDone : t.profilePending;
      const timeState = progress.timeReady ? t.profileDone : t.profilePending;
      careerHTML = `
        <p class="profile-line"><span>${t.profileNextTier}:</span> <strong>${progress.nextTitle[game.lang]}</strong></p>
        <p class="profile-line"><span>${t.profileCourseNeeded}:</span> <strong>${courseState}</strong></p>
        <p class="profile-line"><span>${t.profileTimeNeeded}:</span> <strong>${p.daysAtCurrentJob}/${progress.minDaysAtTier} ${timeState}</strong></p>
      `;
    }

    const achCount = p.unlockedAchievements.length;
    const achTotal = CONFIG.ACHIEVEMENTS.length;

    const pnlClass = p.totalRealizedPnL >= 0 ? 'price-up' : 'price-down';
    const pnlSign = p.totalRealizedPnL >= 0 ? '+' : '';
    const lifeClass = p.totalLifeEventCost <= 0 ? 'price-up' : 'price-down';
    const lifeSign = p.totalLifeEventCost > 0 ? '-' : '+';

    container.innerHTML = `
      <h3>${t.profileTitle}</h3>
      <p class="profile-line"><span>${t.profileCurrentNW}:</span> <strong style="color:var(--yellow-color)">$${nw.toFixed(2)}</strong></p>
      <p class="profile-line"><span>${t.profileMaxNW}:</span> <strong style="color:var(--yellow-color)">$${p.maxNetWorth.toFixed(2)}</strong></p>
      <p class="profile-line"><span>${t.profileRealizedPnL}:</span> <strong class="${pnlClass}">${pnlSign}$${Math.abs(p.totalRealizedPnL).toFixed(2)}</strong></p>
      <p class="profile-line"><span>${t.profileShortProfit}:</span> <strong class="${p.totalShortProfit >= 0 ? 'price-up' : 'price-down'}">$${p.totalShortProfit.toFixed(2)}</strong></p>
      <p class="profile-line"><span>${t.profileDividends}:</span> <strong class="price-up">+$${p.totalDividendsEarned.toFixed(2)}</strong></p>
      <p class="profile-line"><span>${t.profileInterestPaid}:</span> <strong class="price-down">-$${p.totalInterestPaid.toFixed(2)}</strong></p>
      <p class="profile-line"><span>${t.profileLifeEvents}:</span> <strong class="${lifeClass}">${lifeSign}$${Math.abs(p.totalLifeEventCost).toFixed(2)}</strong></p>
      <p class="profile-line"><span>${t.profileDaysPlayed}:</span> <strong>${game.day}</strong></p>
      <hr class="pixel-hr">
      <h3>${t.profileCareerProgress}</h3>
      ${careerHTML}
      <hr class="pixel-hr">
      <p class="profile-line"><span>${t.profileAchievements}:</span> <strong>${achCount}/${achTotal}</strong></p>
    `;
  }

  renderSeedSection() {
    const game = this.game;
    const t = I18N[game.lang];

    document.getElementById('label-seed-title').innerText = t.seedTitle;
    document.getElementById('label-seed-hint').innerText = t.seedHint;
    document.getElementById('btn-copy-seed').innerText = t.seedCopyBtn;
    document.getElementById('label-seed-import-title').innerText = t.seedImportTitle;
    document.getElementById('seed-input').placeholder = t.seedImportPlaceholder;
    document.getElementById('btn-import-seed').innerText = t.seedImportBtn;

    const output = document.getElementById('seed-output');
    // Não sobrescrever enquanto o campo de output tiver o foco (evita interromper uma seleção/cópia manual)
    if (document.activeElement !== output) {
      output.value = game.exportSeed() || '';
    }
  }

  drawNetWorthChart() {
    const canvas = document.getElementById('networth-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width, height = canvas.height;
    const history = this.game.player.netWorthHistory;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#16161e";
    ctx.fillRect(0, 0, width, height);
    if (history.length < 2) return;

    const max = Math.max(...history, 1000);
    const min = Math.min(...history, 0);
    const range = (max - min) || 1;
    ctx.beginPath();
    ctx.strokeStyle = '#7aa2f7';
    ctx.lineWidth = 3;
    const step = width / (history.length - 1);
    history.forEach((val, index) => {
      const x = index * step;
      const y = height - ((val - min) / range) * (height - 20) - 10;
      if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    if (min < 0) {
      ctx.beginPath();
      ctx.strokeStyle = 'var(--red-color)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      const zeroY = height - ((0 - min) / range) * (height - 20) - 10;
      ctx.moveTo(0, zeroY); ctx.lineTo(width, zeroY); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  drawSparkline(canvasId, history) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width, height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    if (history.length < 2) return;
    const max = Math.max(...history), min = Math.min(...history);
    const range = (max - min) || 1;
    ctx.beginPath();
    ctx.strokeStyle = history[history.length - 1] >= history[0] ? '#9ece6a' : '#f7768e';
    ctx.lineWidth = 2;
    const step = width / (history.length - 1);
    history.forEach((val, index) => {
      const x = index * step;
      const y = height - ((val - min) / range) * (height - 8) - 4;
      if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // --- Modais ---

  showModal(title, msg, showInput = false, defaultVal = '', callback = null, options = {}) {
    const t = I18N[this.game.lang];
    const modal = document.getElementById('pixel-modal');
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-message').innerText = msg;
    const inputContainer = document.getElementById('modal-input-container');
    const input = document.getElementById('modal-input');
    if (showInput) { inputContainer.classList.remove('hidden'); input.value = defaultVal; }
    else { inputContainer.classList.add('hidden'); }
    modal.classList.remove('hidden');

    const okBtn = document.getElementById('modal-btn-ok');
    const newOkBtn = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOkBtn, okBtn);
    newOkBtn.innerText = options.okText || t.ok;
    newOkBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
      if (callback) callback(showInput ? input.value : true);
    });

    const cancelBtn = document.getElementById('modal-btn-cancel');
    const newCancelBtn = cancelBtn.cloneNode(true);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    if (options.showCancel) {
      newCancelBtn.classList.remove('hidden');
      newCancelBtn.innerText = options.cancelText || t.close;
      newCancelBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        if (options.onCancel) options.onCancel();
      });
    } else {
      newCancelBtn.classList.add('hidden');
    }
  }

  showWelcome(onStart) {
    const t = I18N[this.game.lang];
    document.getElementById('welcome-title').innerText = t.welcomeTitle;
    document.getElementById('welcome-text').innerText = t.welcomeText;
    const input = document.getElementById('welcome-name-input');
    input.placeholder = t.welcomeNamePlaceholder;
    input.value = '';
    const startBtn = document.getElementById('welcome-start-btn');
    startBtn.innerText = t.start;

    const modal = document.getElementById('welcome-modal');
    modal.classList.remove('hidden');

    const newBtn = startBtn.cloneNode(true);
    startBtn.parentNode.replaceChild(newBtn, startBtn);
    const finish = () => {
      modal.classList.add('hidden');
      onStart(input.value);
    };
    newBtn.addEventListener('click', finish);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(); });
  }

  showTutorial(onFinish) {
    const t = I18N[this.game.lang];
    const steps = t.tutorialSteps;
    let index = 0;

    const modal = document.getElementById('tutorial-modal');
    const titleEl = document.getElementById('tutorial-step-title');
    const textEl = document.getElementById('tutorial-step-text');
    const progressEl = document.getElementById('tutorial-progress');
    const skipBtn = document.getElementById('tutorial-skip-btn');
    const backBtn = document.getElementById('tutorial-back-btn');
    const nextBtn = document.getElementById('tutorial-next-btn');

    skipBtn.innerText = t.skipTutorial;
    backBtn.innerText = t.back;

    const renderStep = () => {
      titleEl.innerText = steps[index].title;
      textEl.innerText = steps[index].text;
      progressEl.innerText = `${index + 1} / ${steps.length}`;
      backBtn.classList.toggle('hidden', index === 0);
      nextBtn.innerText = index === steps.length - 1 ? t.gotIt : t.next;
    };

    const close = () => { modal.classList.add('hidden'); if (onFinish) onFinish(); };

    // Clona botões para remover listeners antigos de execuções anteriores
    const newSkip = skipBtn.cloneNode(true); skipBtn.parentNode.replaceChild(newSkip, skipBtn);
    const newBack = backBtn.cloneNode(true); backBtn.parentNode.replaceChild(newBack, backBtn);
    const newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);

    newSkip.addEventListener('click', close);
    newBack.addEventListener('click', () => { if (index > 0) { index--; renderStep(); } });
    newNext.addEventListener('click', () => {
      if (index < steps.length - 1) { index++; renderStep(); } else { close(); }
    });

    renderStep();
    modal.classList.remove('hidden');
  }
}
