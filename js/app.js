class GameApp {
  constructor() {
    this.game = new Game();
    this.ui = new UI(this.game);
    this.init();
  }

  init() {
    this.game.load();
    this.bindEvents();

    if (this.game.isNewPlayer) {
      this.ui.showWelcome((name) => {
        this.game.startNewGame(name);
        this.ui.showTutorial(() => this.ui.render());
        this.ui.render();
      });
    }

    this.ui.render();
  }

  bindEvents() {
    document.getElementById('btn-next-day').addEventListener('click', () => this.nextDay());
    document.getElementById('btn-reset').addEventListener('click', () => this.resetGame());
    document.getElementById('btn-lang').addEventListener('click', () => this.toggleLang());
    document.getElementById('btn-tutorial').addEventListener('click', () => this.ui.showTutorial());
    document.getElementById('player-name').addEventListener('click', () => this.promptChangeName());
    document.getElementById('btn-short-toggle').addEventListener('click', () => this.toggleShortSelling());
    document.getElementById('btn-loan').addEventListener('click', () => this.takeLoan());
    document.getElementById('btn-pay-debt').addEventListener('click', () => this.payDebt());
    document.getElementById('btn-copy-seed').addEventListener('click', () => this.copySeed());
    document.getElementById('btn-import-seed').addEventListener('click', () => this.importSeed());
  }

  t() { return I18N[this.game.lang]; }

  toggleShortSelling() {
    this.game.toggleShortSelling();
    this.ui.render();
  }

  filterAssets(category) {
    this.game.setAssetCategory(category);
    this.ui.render();
  }

  toggleLang() {
    this.game.toggleLang();
    this.ui.render();
  }

  promptChangeName() {
    const t = this.t();
    this.ui.showModal(t.namePromptTitle, t.namePromptText, true, this.game.player.name, (newName) => {
      if (this.game.setName(newName)) this.ui.render();
    });
  }

  takeLoan() {
    const t = this.t();
    const input = document.getElementById('input-loan');
    const amount = parseInt(input.value, 10);
    const result = this.game.takeLoan(amount);
    if (result.success) { this.ui.render(); this.ui.showModal("BANCO", t.loanApproved); }
    else this.ui.showModal("ERRO", t.errInvalidLoan);
  }

  payDebt() {
    const t = this.t();
    const result = this.game.payDebt();
    if (result.success) this.ui.render();
    else this.ui.showModal("ERRO", result.reason === 'no_debt' ? t.errNoDebt : t.debtWarning);
  }

  nextDay() {
    const t = this.t();
    const { promotion, event, outcome } = this.game.nextDay();
    this.ui.render();

    if (promotion) {
      this.ui.showModal(t.promotionTitle, `${t.promotionMsg} ${promotion.title[this.game.lang]}!`, false, '', () => {
        if (event) this.showLifeEventModal(event);
      });
      return;
    }

    if (event) { this.showLifeEventModal(event); return; }

    if (outcome === 'bankrupt') {
      this.ui.showModal(t.bankruptTitle, t.bankruptMsg, false, null, () => this.resetGame(true));
    } else if (outcome === 'win') {
      this.ui.showModal(t.winTitle, `${t.winMsg}${this.game.day}${t.daysText}`);
    }
  }

  showLifeEventModal(event) {
    const t = this.t();
    const sign = event.cost > 0 ? '-' : '+';
    this.ui.showModal(t.lifeEventTitle, `${event.text} (${sign}$${Math.abs(event.cost)})`);
  }

  // --- Ações de Mercado ---

  getQty(assetId) {
    const input = document.getElementById(`input-${assetId}`);
    const val = parseInt(input.value, 10);
    return (isNaN(val) || val <= 0) ? 1 : val;
  }

  notifyClamp(result) {
    if (result.clamped) {
      const t = this.t();
      this.ui.showModal(t.ok, `${t.clampedNotice} (${result.actualAmount})`);
    }
  }

  buy(assetId) {
    const t = this.t();
    const result = this.game.buy(assetId, this.getQty(assetId));
    if (result.success) { this.ui.render(); this.notifyClamp(result); }
    else this.ui.showModal("ERRO", t.errInsufficientCash);
  }

  sell(assetId) {
    const t = this.t();
    const result = this.game.sell(assetId, this.getQty(assetId));
    if (result.success) { this.ui.render(); this.notifyClamp(result); }
    else this.ui.showModal("ERRO", t.errInsufficientAssets);
  }

  short(assetId) {
    const t = this.t();
    const result = this.game.short(assetId, this.getQty(assetId));
    if (result.success) { this.ui.render(); this.notifyClamp(result); }
    else this.ui.showModal("ERRO", t.errLeverageLimit);
  }

  cover(assetId) {
    const t = this.t();
    const result = this.game.cover(assetId, this.getQty(assetId));
    if (result.success) { this.ui.render(); this.notifyClamp(result); }
    else this.ui.showModal("ERRO", t.errInsufficientShort);
  }

  // Fecha a posição toda de uma vez (não precisa de ir procurar o ativo no mercado)
  closePosition(assetId, isShort) {
    const result = isShort
      ? this.game.cover(assetId, Number.MAX_SAFE_INTEGER)
      : this.game.sell(assetId, Number.MAX_SAFE_INTEGER);
    if (result.success) this.ui.render();
  }

  buyCourse(courseId) {
    const t = this.t();
    const result = this.game.buyCourse(courseId);
    if (result.success) this.ui.render();
    else this.ui.showModal("ERRO", t.errInsufficientCash);
  }

  buyLuxury(luxId) {
    const t = this.t();
    const result = this.game.buyLuxury(luxId);
    if (result.success) this.ui.render();
    else this.ui.showModal("ERRO", t.errInsufficientCash);
  }

  sellLuxury(luxId) {
    const t = this.t();
    const item = CONFIG.LUXURY.find(l => l.id === luxId);
    if (!item) return;
    const resaleValue = Math.round(item.cost * CONFIG.LUXURY_RESALE_RATE * 100) / 100;

    this.ui.showModal(t.sellLuxuryTitle, `${t.sellLuxuryConfirm} "${item.name[this.game.lang]}" ${t.sellLuxuryFor} $${resaleValue.toFixed(2)}?`, false, null, () => {
      const result = this.game.sellLuxury(luxId);
      if (result.success) this.ui.render();
    }, { showCancel: true, okText: t.sell, cancelText: t.close });
  }

  // --- Presets de quantidade (botões de lote 1 / 10 / 100 / MAX) ---

  setQty(assetId, qty) {
    const input = document.getElementById(`input-${assetId}`);
    if (input) input.value = Math.max(1, qty);
  }

  setMaxQty(assetId) {
    const input = document.getElementById(`input-${assetId}`);
    if (!input) return;
    const asset = this.game.marketEngine.getAsset(assetId);
    const price = asset.priceHistory[asset.priceHistory.length - 1];
    const p = this.game.player;

    let maxQty;
    if (!this.game.isShortSellingActive) {
      // O mesmo campo serve para Comprar e Vender: mostra o maior dos dois
      // máximos válidos. buy()/sell() ajustam automaticamente ao que for possível.
      const maxBuy = p.getMaxBuyable(price);
      const maxSell = p.getMaxSellable(assetId);
      maxQty = Math.max(maxBuy, maxSell);
    } else {
      const maxShort = p.getMaxShortable(price, this.game.marketEngine);
      const maxCover = p.getMaxCoverable(assetId);
      maxQty = Math.max(maxShort, maxCover);
    }
    input.value = Math.max(1, maxQty);
  }

  // --- Seed (Import/Export) ---

  copySeed() {
    const t = this.t();
    const output = document.getElementById('seed-output');
    output.value = this.game.exportSeed() || '';
    output.focus();
    output.select();

    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(output.value).then(
        () => this.ui.showModal(t.ok, t.seedCopiedMsg),
        () => this.fallbackCopy(output)
      );
      return;
    }
    copied = this.fallbackCopy(output);
    if (copied) this.ui.showModal(t.ok, t.seedCopiedMsg);
  }

  fallbackCopy(textarea) {
    try {
      return document.execCommand('copy');
    } catch (e) {
      return false;
    }
  }

  importSeed() {
    const t = this.t();
    const input = document.getElementById('seed-input');
    const seedStr = input.value.trim();
    if (!seedStr) return;

    this.ui.showModal(t.seedImportTitle, t.seedImportConfirm, false, null, () => {
      const result = this.game.importSeed(seedStr);
      if (result.success) {
        this.ui.render();
        this.ui.showModal(t.ok, t.seedImportSuccess);
      } else {
        this.ui.showModal("ERRO", t.seedImportError);
      }
    }, { showCancel: true, okText: t.seedImportBtn, cancelText: t.close });
  }

  // --- Abas ---

  switchTab(tab) {
    this.game.switchTab(tab);
    document.getElementById('tab-portfolio').classList.toggle('hidden', tab !== 'portfolio');
    document.getElementById('tab-bank').classList.toggle('hidden', tab !== 'bank');
    document.getElementById('tab-lifestyle').classList.toggle('hidden', tab !== 'lifestyle');
    document.getElementById('tab-profile').classList.toggle('hidden', tab !== 'profile');
    document.getElementById('tab-portfolio-btn').classList.toggle('active-tab', tab === 'portfolio');
    document.getElementById('tab-bank-btn').classList.toggle('active-tab', tab === 'bank');
    document.getElementById('tab-lifestyle-btn').classList.toggle('active-tab', tab === 'lifestyle');
    document.getElementById('tab-profile-btn').classList.toggle('active-tab', tab === 'profile');
    this.ui.render();
  }

  resetGame(skipConfirm = false) {
    const t = this.t();
    const doReset = () => { this.game.resetGame(); window.location.reload(); };
    if (skipConfirm) { doReset(); return; }
    this.ui.showModal(t.btnReset, t.confirmReset, false, null, doReset, {
      showCancel: true, okText: t.btnReset, cancelText: t.close
    });
  }
}

const app = new GameApp();
