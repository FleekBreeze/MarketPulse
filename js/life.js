class LifeManager {
  /** Custo/receita fixa diária: sobrevivência + manutenção de bens de luxo. */
  static dailyLivingCost(player) {
    let luxuryMaint = 0;
    player.ownedLuxury.forEach(luxId => {
      const item = CONFIG.LUXURY.find(l => l.id === luxId);
      if (item) luxuryMaint += item.maintenance; // Manutenção negativa = Renda passiva!
    });
    return CONFIG.SURVIVAL_COST + luxuryMaint;
  }

  /**
   * Gera (ou não) um evento de vida aleatório para este turno.
   * O custo escala com o cargo atual do jogador (carreiras mais avançadas
   * têm despesas/bónus maiores). Devolve null se não ocorrer nenhum evento.
   */
  static rollLifeEvent(player, lang = 'pt') {
    if (Math.random() >= CONFIG.LIFE_EVENT_CHANCE) return null;

    const pool = CONFIG.LIFE_EVENT_CATALOG;
    const totalWeight = pool.reduce((sum, e) => sum + e.weight, 0);
    let roll = Math.random() * totalWeight;
    let chosen = pool[0];
    for (const ev of pool) {
      roll -= ev.weight;
      if (roll <= 0) { chosen = ev; break; }
    }

    const scale = 1 + (player.jobIndex * chosen.scaleWithCareer);
    const cost = Math.round(chosen.baseCost * scale);

    return {
      id: chosen.id,
      category: chosen.category,
      text: chosen.text[lang] || chosen.text.pt,
      cost
    };
  }
}
