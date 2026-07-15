class MarketEngine {
  constructor(assets) {
    this.assets = assets;
  }

  updatePrices(activeNews, lingeringImpacts = {}) {
    this.assets.forEach(asset => {
      let totalNewsImpact = 0;

      activeNews.forEach(news => {
        if (news.impacts[asset.id]) {
          const factor = news.isTrue ? news.impacts[asset.id] : -(news.impacts[asset.id] * 0.2);
          totalNewsImpact += factor;
        }
      });

      // Eco de notícias anteriores que ainda estão a produzir efeito (decrescente)
      if (lingeringImpacts[asset.id]) {
        totalNewsImpact += lingeringImpacts[asset.id];
      }

      // Ruído proporcional à variação máxima permitida
      const maxChange = asset.maxDailyChange;
      const randomNoise = (Math.random() - 0.5) * (maxChange * 0.8);

      // Suavização e atração à média para evitar colapsos irrecoveráveis
      const currentPrice = asset.priceHistory[asset.priceHistory.length - 1];
      const meanAttraction = ((asset.basePrice - currentPrice) / asset.basePrice) * 0.05;

      let percentChange = totalNewsImpact + randomNoise + meanAttraction;

      // CIRCUIT BREAKER: Limita a oscilação máxima num único dia
      if (percentChange > maxChange) percentChange = maxChange;
      if (percentChange < -maxChange) percentChange = -maxChange;

      let newPrice = currentPrice * (1 + percentChange);
      
      // Garante que nenhum ativo baixa de 10% do seu valor base absoluto
      const absoluteFloor = asset.basePrice * 0.10;
      if (newPrice < absoluteFloor) newPrice = absoluteFloor;

      newPrice = Math.round(newPrice * 100) / 100;

      asset.priceHistory.push(newPrice);
      if (asset.priceHistory.length > 10) {
        asset.priceHistory.shift();
      }
    });
  }

  getAsset(id) {
    return this.assets.find(a => a.id === id);
  }
}