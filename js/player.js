class Player {
  constructor() {
    this.name = "Trader";
    this.cash = CONFIG.INITIAL_CASH;
    this.bankDebt = 0;
    this.portfolio = {}; // { assetId: { amount: N, avgPrice: P } }
    this.shortPositions = {}; // { assetId: { amount: N, avgPrice: P } }
    this.jobIndex = 0;
    this.daysAtCurrentJob = 0;
    this.completedCourses = [];
    this.ownedLuxury = [];
    this.netWorthHistory = [CONFIG.INITIAL_CASH];
    this.unlockedAchievements = [];

    // --- Estatísticas de Perfil ---
    this.maxNetWorth = CONFIG.INITIAL_CASH;
    this.totalRealizedPnL = 0;      // Ganhos/perdas realizados a comprar/vender/short/cobrir
    this.totalShortProfit = 0;      // Só o lado dos shorts (para a conquista "short_win")
    this.totalDividendsEarned = 0;
    this.totalInterestPaid = 0;
    this.totalLifeEventCost = 0;    // Positivo = gasto líquido, negativo = ganho líquido
    this.everHadBigDebt = false;    // Já teve dívida > 1000 (para a conquista "phoenix")
    this.firstTradeDone = false;
  }

  getJob() { return CONFIG.CAREER_TIERS[this.jobIndex]; }

  getPortfolioItem(assetId) {
    const item = this.portfolio[assetId];
    if (!item) return { amount: 0, avgPrice: 0 };
    if (typeof item === 'number') return { amount: item, avgPrice: 0 };
    return item;
  }

  getShortItem(assetId) {
    const item = this.shortPositions[assetId];
    if (!item) return { amount: 0, avgPrice: 0 };
    if (typeof item === 'number') return { amount: item, avgPrice: 0 };
    return item;
  }

  calculateDailyMaintenance() {
    return LifeManager.dailyLivingCost(this);
  }

  getLoanLimit() { return CONFIG.JOB_LOAN_LIMITS[this.jobIndex]; }

  takeLoan(amount) {
    const limit = this.getLoanLimit();
    amount = Math.floor(amount);
    if (amount >= 1 && (this.bankDebt + amount) <= limit) {
      this.bankDebt += amount;
      this.cash += amount;
      if (this.bankDebt > 1000) this.everHadBigDebt = true;
      return { success: true };
    }
    return { success: false, reason: 'invalid' };
  }

  payDebt() {
    if (this.bankDebt <= 0) return { success: false, reason: 'no_debt' };
    if (this.cash >= this.bankDebt) {
      this.cash -= this.bankDebt;
      this.bankDebt = 0;
      return { success: true };
    }
    return { success: false, reason: 'insufficient_cash' };
  }

  // --- Ajuda a determinar quantidades máximas sensatas (usado pelos botões de lote) ---
  getMaxBuyable(price) {
    if (!price || price <= 0) return 0;
    return Math.max(0, Math.floor(this.cash / price));
  }

  getMaxSellable(assetId) {
    return this.getPortfolioItem(assetId).amount;
  }

  getMaxShortable(price, marketEngine) {
    if (!price || price <= 0) return 0;
    const netWorth = this.calculateNetWorth(marketEngine);
    const currentExposure = this.getTotalShortExposure(marketEngine);
    const maxExposure = Math.max(0, netWorth) * CONFIG.MAX_SHORT_LEVERAGE;
    const remainingExposure = Math.max(0, maxExposure - currentExposure);
    return Math.floor(remainingExposure / price);
  }

  getMaxCoverable(assetId) {
    return this.getShortItem(assetId).amount;
  }

  getTotalShortExposure(marketEngine) {
    let total = 0;
    for (const assetId of Object.keys(this.shortPositions)) {
      const item = this.getShortItem(assetId);
      const asset = marketEngine.getAsset(assetId);
      if (asset && item.amount > 0) {
        total += item.amount * asset.priceHistory[asset.priceHistory.length - 1];
      }
    }
    return total;
  }

  // --- Comprar Ativo (clampa automaticamente ao máximo possível em vez de falhar) ---
  buyAsset(assetId, amount, price) {
    amount = Math.floor(amount);
    if (!amount || amount <= 0 || !price || price <= 0) return { success: false, reason: 'invalid_amount' };

    const maxAffordable = this.getMaxBuyable(price);
    if (maxAffordable <= 0) return { success: false, reason: 'insufficient_cash' };
    const actualAmount = Math.min(amount, maxAffordable);

    const cost = actualAmount * price;
    this.cash -= cost;
    const current = this.getPortfolioItem(assetId);
    const newAmount = current.amount + actualAmount;
    const newAvgPrice = ((current.amount * current.avgPrice) + cost) / newAmount;
    this.portfolio[assetId] = { amount: newAmount, avgPrice: newAvgPrice };
    this.firstTradeDone = true;

    return { success: true, actualAmount, clamped: actualAmount < amount };
  }

  // --- Vender Ativo ---
  sellAsset(assetId, amount, price) {
    amount = Math.floor(amount);
    const current = this.getPortfolioItem(assetId);
    if (!amount || amount <= 0 || current.amount <= 0) return { success: false, reason: 'nothing_to_sell' };

    const actualAmount = Math.min(amount, current.amount);
    const proceeds = actualAmount * price;
    const realized = (price - current.avgPrice) * actualAmount;

    this.cash += proceeds;
    this.totalRealizedPnL += realized;

    const newAmount = current.amount - actualAmount;
    if (newAmount > 0) {
      this.portfolio[assetId] = { amount: newAmount, avgPrice: current.avgPrice };
    } else {
      delete this.portfolio[assetId];
    }
    this.firstTradeDone = true;

    return { success: true, actualAmount, realized, clamped: actualAmount < amount };
  }

  // --- Venda a Descoberto (Short Selling), agora com limite de alavancagem ---
  shortAsset(assetId, amount, price, marketEngine) {
    amount = Math.floor(amount);
    if (!amount || amount <= 0 || !price || price <= 0) return { success: false, reason: 'invalid_amount' };

    const maxShortable = this.getMaxShortable(price, marketEngine);
    if (maxShortable <= 0) return { success: false, reason: 'leverage_limit' };
    const actualAmount = Math.min(amount, maxShortable);

    const gain = actualAmount * price;
    this.cash += gain;
    const current = this.getShortItem(assetId);
    const newAmount = current.amount + actualAmount;
    const newAvgPrice = ((current.amount * current.avgPrice) + gain) / newAmount;
    this.shortPositions[assetId] = { amount: newAmount, avgPrice: newAvgPrice };
    this.firstTradeDone = true;

    return { success: true, actualAmount, clamped: actualAmount < amount };
  }

  // --- Cobrir Posição em Short ---
  coverAsset(assetId, amount, price) {
    amount = Math.floor(amount);
    const current = this.getShortItem(assetId);
    if (!amount || amount <= 0 || current.amount <= 0) return { success: false, reason: 'nothing_to_cover' };

    const maxByCash = this.getMaxBuyable(price);
    const actualAmount = Math.min(amount, current.amount, Math.max(maxByCash, 0));
    if (actualAmount <= 0) return { success: false, reason: 'insufficient_cash' };

    const cost = actualAmount * price;
    const realized = (current.avgPrice - price) * actualAmount;

    this.cash -= cost;
    this.totalRealizedPnL += realized;
    this.totalShortProfit += realized;

    const newAmount = current.amount - actualAmount;
    if (newAmount > 0) {
      this.shortPositions[assetId] = { amount: newAmount, avgPrice: current.avgPrice };
    } else {
      delete this.shortPositions[assetId];
    }
    this.firstTradeDone = true;

    return { success: true, actualAmount, realized, clamped: actualAmount < amount };
  }

  buyCourse(courseId) {
    const course = CONFIG.COURSES.find(c => c.id === courseId);
    if (!course) return { success: false, reason: 'not_found' };
    if (this.completedCourses.includes(courseId)) return { success: false, reason: 'already_done' };
    if (this.cash < course.cost) return { success: false, reason: 'insufficient_cash' };

    this.cash -= course.cost;
    this.completedCourses.push(courseId);
    return { success: true };
  }

  buyLuxury(luxId) {
    const item = CONFIG.LUXURY.find(l => l.id === luxId);
    if (!item) return { success: false, reason: 'not_found' };
    if (this.ownedLuxury.includes(luxId)) return { success: false, reason: 'already_owned' };
    if (this.cash < item.cost) return { success: false, reason: 'insufficient_cash' };

    this.cash -= item.cost;
    this.ownedLuxury.push(luxId);
    return { success: true };
  }

  sellLuxury(luxId) {
    const item = CONFIG.LUXURY.find(l => l.id === luxId);
    if (!item) return { success: false, reason: 'not_found' };
    if (!this.ownedLuxury.includes(luxId)) return { success: false, reason: 'not_owned' };

    const resaleValue = Math.round(item.cost * CONFIG.LUXURY_RESALE_RATE * 100) / 100;
    this.cash += resaleValue;
    this.ownedLuxury = this.ownedLuxury.filter(id => id !== luxId);
    return { success: true, resaleValue };
  }

  calculateNetWorth(marketEngine) {
    let holdingsValue = 0;
    for (const assetId of Object.keys(this.portfolio)) {
      const item = this.getPortfolioItem(assetId);
      const asset = marketEngine.getAsset(assetId);
      if (asset && item.amount > 0) {
        holdingsValue += item.amount * asset.priceHistory[asset.priceHistory.length - 1];
      }
    }

    const shortObligationsValue = this.getTotalShortExposure(marketEngine);

    return Math.round((this.cash + holdingsValue - shortObligationsValue - this.bankDebt) * 100) / 100;
  }

  /** Chamado uma vez por turno para manter as estatísticas de perfil atualizadas. */
  updateStats(marketEngine) {
    const nw = this.calculateNetWorth(marketEngine);
    if (nw > this.maxNetWorth) this.maxNetWorth = nw;
    if (this.bankDebt > 1000) this.everHadBigDebt = true;
    return nw;
  }
}
