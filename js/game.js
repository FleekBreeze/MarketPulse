class Game {
  constructor() {
    this.day = 1;
    this.lang = 'pt';
    this.isShortSellingActive = false;
    this.activeTab = 'portfolio';
    this.activeAssetCategory = null;
    this.newsEngine = new NewsEngine();
    this.marketEngine = new MarketEngine(CONFIG.ASSETS);
    this.player = new Player();
    this.isNewPlayer = true; // true se não havia nenhum save (para mostrar o modal de boas-vindas)
    this.lastPromotion = null;
    this.lastLifeEvent = null;
    this.activeEffects = []; // Ecos de notícias anteriores ainda a produzir efeito: { assetId, impact, decay, daysLeft }
  }

  load() {
    const saved = Storage.load();
    if (!saved) {
      this.isNewPlayer = true;
      this.newsEngine.generateDailyNews();
      return;
    }
    this.isNewPlayer = false;
    this.applySaveData(saved);
    this.newsEngine.generateDailyNews();
  }

  applySaveData(saved) {
    this.day = saved.day || 1;
    this.lang = saved.lang || 'pt';

    const p = saved.player || {};
    this.player.name = p.name || "Trader";
    this.player.cash = typeof p.cash === 'number' ? p.cash : CONFIG.INITIAL_CASH;
    this.player.bankDebt = p.bankDebt || 0;
    this.player.portfolio = p.portfolio || {};
    this.player.shortPositions = p.shortPositions || {};
    this.player.jobIndex = p.jobIndex || 0;
    this.player.daysAtCurrentJob = p.daysAtCurrentJob || 0;
    this.player.completedCourses = p.completedCourses || [];
    this.player.ownedLuxury = p.ownedLuxury || [];
    this.player.netWorthHistory = p.netWorthHistory || [this.player.cash];
    this.player.unlockedAchievements = p.unlockedAchievements || [];

    // Estatísticas — com defaults seguros para saves antigos (retrocompatibilidade)
    this.player.maxNetWorth = typeof p.maxNetWorth === 'number' ? p.maxNetWorth : this.player.cash;
    this.player.totalRealizedPnL = p.totalRealizedPnL || 0;
    this.player.totalShortProfit = p.totalShortProfit || 0;
    this.player.totalDividendsEarned = p.totalDividendsEarned || 0;
    this.player.totalInterestPaid = p.totalInterestPaid || 0;
    this.player.totalLifeEventCost = p.totalLifeEventCost || 0;
    this.player.everHadBigDebt = p.everHadBigDebt || (this.player.bankDebt > 1000);
    this.player.firstTradeDone = p.firstTradeDone || false;

    this.activeEffects = Array.isArray(saved.activeEffects) ? saved.activeEffects : [];

    // Repõe os preços dos ativos aos valores exatos do save; ativos desconhecidos (ex. seed
    // de uma versão futura com novos ativos) são simplesmente ignorados.
    this.marketEngine.assets.forEach(a => { a.priceHistory = [a.basePrice]; });
    if (saved.assets) {
      saved.assets.forEach(sAsset => {
        const a = this.marketEngine.getAsset(sAsset.id);
        if (a && Array.isArray(sAsset.priceHistory) && sAsset.priceHistory.length > 0) {
          a.priceHistory = sAsset.priceHistory;
        }
      });
    }
  }

  buildSaveData() {
    const p = this.player;
    return {
      day: this.day, lang: this.lang,
      player: {
        name: p.name, cash: p.cash, bankDebt: p.bankDebt,
        portfolio: p.portfolio, shortPositions: p.shortPositions,
        jobIndex: p.jobIndex, daysAtCurrentJob: p.daysAtCurrentJob,
        completedCourses: p.completedCourses, ownedLuxury: p.ownedLuxury,
        netWorthHistory: p.netWorthHistory, unlockedAchievements: p.unlockedAchievements,
        maxNetWorth: p.maxNetWorth, totalRealizedPnL: p.totalRealizedPnL,
        totalShortProfit: p.totalShortProfit, totalDividendsEarned: p.totalDividendsEarned,
        totalInterestPaid: p.totalInterestPaid, totalLifeEventCost: p.totalLifeEventCost,
        everHadBigDebt: p.everHadBigDebt, firstTradeDone: p.firstTradeDone
      },
      assets: this.marketEngine.assets.map(a => ({ id: a.id, priceHistory: a.priceHistory })),
      activeEffects: this.activeEffects
    };
  }

  save() {
    Storage.save(this.buildSaveData());
  }

  /** Gera um código de texto ("seed") que representa o estado atual do jogo. */
  exportSeed() {
    return Storage.encodeSeed(this.buildSaveData());
  }

  /**
   * Importa um código de seed, substituindo o progresso atual.
   * Devolve { success: true } ou { success: false, reason: 'invalid_seed' }.
   */
  importSeed(seedStr) {
    const data = Storage.decodeSeed(seedStr);
    if (!data) return { success: false, reason: 'invalid_seed' };

    this.applySaveData(data);
    this.isNewPlayer = false;
    this.newsEngine.generateDailyNews();
    this.save();
    return { success: true };
  }

  startNewGame(name) {
    this.player.name = (name && name.trim()) ? name.trim() : "Trader";
    this.isNewPlayer = false;
    this.checkAchievements();
    this.save();
  }

  toggleLang() {
    this.lang = this.lang === 'pt' ? 'en' : 'pt';
    this.save();
  }

  toggleShortSelling() {
    this.isShortSellingActive = !this.isShortSellingActive;
  }

  setAssetCategory(category) {
    this.activeAssetCategory = category;
  }

  setName(newName) {
    if (newName && newName.trim() !== '') {
      this.player.name = newName.trim();
      this.save();
      return true;
    }
    return false;
  }

  // --- Ações do jogador (todas gravam o jogo automaticamente) ---

  buy(assetId, amount) {
    const asset = this.marketEngine.getAsset(assetId);
    const price = asset.priceHistory[asset.priceHistory.length - 1];
    const result = this.player.buyAsset(assetId, amount, price);
    if (result.success) { this.checkAchievements(); this.save(); }
    return result;
  }

  sell(assetId, amount) {
    const asset = this.marketEngine.getAsset(assetId);
    const price = asset.priceHistory[asset.priceHistory.length - 1];
    const result = this.player.sellAsset(assetId, amount, price);
    if (result.success) { this.checkAchievements(); this.save(); }
    return result;
  }

  short(assetId, amount) {
    const asset = this.marketEngine.getAsset(assetId);
    const price = asset.priceHistory[asset.priceHistory.length - 1];
    const result = this.player.shortAsset(assetId, amount, price, this.marketEngine);
    if (result.success) { this.checkAchievements(); this.save(); }
    return result;
  }

  cover(assetId, amount) {
    const asset = this.marketEngine.getAsset(assetId);
    const price = asset.priceHistory[asset.priceHistory.length - 1];
    const result = this.player.coverAsset(assetId, amount, price);
    if (result.success) { this.checkAchievements(); this.save(); }
    return result;
  }

  takeLoan(amount) {
    const result = this.player.takeLoan(amount);
    if (result.success) this.save();
    return result;
  }

  payDebt() {
    const result = this.player.payDebt();
    if (result.success) { this.checkAchievements(); this.save(); }
    return result;
  }

  buyCourse(courseId) {
    const result = this.player.buyCourse(courseId);
    if (result.success) this.save();
    return result;
  }

  buyLuxury(luxId) {
    const result = this.player.buyLuxury(luxId);
    if (result.success) this.save();
    return result;
  }

  sellLuxury(luxId) {
    const result = this.player.sellLuxury(luxId);
    if (result.success) this.save();
    return result;
  }

  /**
   * Agrega o impacto de hoje de todos os ecos pendentes (notícias anteriores com efeito
   * prolongado), e já prepara/deixa a lista pronta para o dia seguinte (decai o impacto,
   * reduz os dias restantes, remove os que expiraram).
   */
  consumeLingeringEffects() {
    const aggregated = {};
    this.activeEffects.forEach(effect => {
      aggregated[effect.assetId] = (aggregated[effect.assetId] || 0) + effect.impact;
    });

    this.activeEffects = this.activeEffects
      .map(effect => ({ ...effect, impact: effect.impact * effect.decay, daysLeft: effect.daysLeft - 1 }))
      .filter(effect => effect.daysLeft > 0 && Math.abs(effect.impact) > 0.001);

    return aggregated;
  }

  /**
   * A partir das notícias que acabaram de ter efeito hoje, agenda ecos para os dias seguintes
   * quando a notícia for verdadeira e tiver "durationDays" > 1 (eventos estruturais, não choques
   * pontuais). O impacto de hoje já foi aplicado via a notícia em si — o eco começa já decaído.
   */
  scheduleLingeringEffects(newsList) {
    newsList.forEach(news => {
      if (!news.isTrue) return;
      const duration = news.durationDays || 1;
      if (duration <= 1) return;
      const decay = news.decay || 0.5;

      Object.keys(news.impacts).forEach(assetId => {
        this.activeEffects.push({
          assetId,
          impact: news.impacts[assetId] * decay,
          decay,
          daysLeft: duration - 1
        });
      });
    });
  }

  // --- Progressão do turno ---
  nextDay() {
    const p = this.player;

    // 1. Salário, custo de vida e juro do banco
    const salary = p.getJob().salary;
    const livingCost = p.calculateDailyMaintenance();
    const bankInterest = Math.round(p.bankDebt * CONFIG.BANK_INTEREST_RATE * 100) / 100;
    p.totalInterestPaid += bankInterest;
    const netDailyCash = salary - livingCost - bankInterest;
    p.cash += netDailyCash;
    p.daysAtCurrentJob++;

    // 2. Dividendos
    CONFIG.ASSETS.forEach(assetConfig => {
      if (assetConfig.dividend && this.day % assetConfig.dividendInterval === 0) {
        const item = p.getPortfolioItem(assetConfig.id);
        if (item.amount > 0) {
          const asset = this.marketEngine.getAsset(assetConfig.id);
          const price = asset.priceHistory[asset.priceHistory.length - 1];
          const dividendVal = Math.round(item.amount * price * assetConfig.dividend * 100) / 100;
          p.cash += dividendVal;
          p.totalDividendsEarned += dividendVal;
        }
      }
    });

    // 3. Mercado (notícias de hoje + ecos de notícias anteriores ainda a desvanecer)
    const lingering = this.consumeLingeringEffects();
    this.marketEngine.updatePrices(this.newsEngine.currentNews, lingering);
    this.scheduleLingeringEffects(this.newsEngine.currentNews);

    // 4. Novas notícias
    this.newsEngine.generateDailyNews();

    // 5. Evento de vida aleatório
    this.lastLifeEvent = LifeManager.rollLifeEvent(p, this.lang);
    if (this.lastLifeEvent) {
      p.cash -= this.lastLifeEvent.cost;
      p.totalLifeEventCost += this.lastLifeEvent.cost;
    }

    this.day++;

    // 6. Progressão de carreira
    this.lastPromotion = CareerManager.checkPromotion(p);

    // 7. Estatísticas, histórico e conquistas
    const netWorth = p.updateStats(this.marketEngine);
    p.netWorthHistory.push(netWorth);
    if (p.netWorthHistory.length > 60) p.netWorthHistory.shift();
    this.checkAchievements();
    this.save();

    // 8. Condições de fim de jogo
    let outcome = null;
    if (p.cash < 0 && netWorth < 0) outcome = 'bankrupt';
    else if (netWorth >= CONFIG.WIN_NET_WORTH) outcome = 'win';

    return { netWorth, event: this.lastLifeEvent, promotion: this.lastPromotion, outcome };
  }

  checkAchievements() {
    const p = this.player;
    const nw = p.calculateNetWorth(this.marketEngine);
    const unlock = (id) => { if (!p.unlockedAchievements.includes(id)) p.unlockedAchievements.push(id); };

    if (p.firstTradeDone) unlock("first_trade");
    if (nw >= 1000) unlock("first_mil");
    if (nw >= 10000) unlock("first_tenmil");
    if (nw >= 100000) unlock("first_hunmil");
    if (nw >= 1000000) unlock("first_million");
    if (nw >= 10000000) unlock("first_tenmillion");
    if (p.jobIndex > 0) unlock("job_promo");
    if (p.totalShortProfit >= 250) unlock("short_win");
    if (p.totalShortProfit >= 2500) unlock("short_win_big");
    if (p.everHadBigDebt && p.bankDebt === 0) unlock("phoenix");
    if (nw >= CONFIG.WIN_NET_WORTH) unlock("retired");
  }

  switchTab(tab) {
    this.activeTab = tab;
  }

  resetGame() {
    Storage.clear();
  }
}