class NewsEngine {
  constructor() {
    this.currentNews = [];
  }

  generateDailyNews() {
    // Seleciona de 2 a 4 notícias aleatórias
    const count = Math.floor(Math.random() * 3) + 2;
    const shuffled = [...CONFIG.NEWS_POOL].sort(() => 0.5 - Math.random());

    this.currentNews = shuffled.slice(0, count).map(news => ({
      ...news,
      isTrue: Math.random() < news.reliability
    }));

    return this.currentNews;
  }
}
