class CareerManager {
  /**
   * Verifica se o jogador reúne condições para subir de cargo e promove-o se sim.
   * Regras: precisa do curso que desbloqueia o próximo cargo E ter passado
   * o número mínimo de dias no cargo atual (minDaysAtTier do PRÓXIMO cargo).
   * Retorna o cargo novo (objeto) se houve promoção, ou null caso contrário.
   */
  static checkPromotion(player) {
    const nextIndex = player.jobIndex + 1;
    const nextTier = CONFIG.CAREER_TIERS[nextIndex];
    if (!nextTier) return null; // já está no topo

    const hasCourse = !nextTier.requiredCourse || player.completedCourses.includes(nextTier.requiredCourse);
    const enoughTime = player.daysAtCurrentJob >= nextTier.minDaysAtTier;

    if (hasCourse && enoughTime) {
      player.jobIndex = nextIndex;
      player.daysAtCurrentJob = 0;
      return nextTier;
    }
    return null;
  }

  static getCurrentTier(player) {
    return CONFIG.CAREER_TIERS[player.jobIndex];
  }

  static getNextTier(player) {
    return CONFIG.CAREER_TIERS[player.jobIndex + 1] || null;
  }

  /** Devolve um resumo do progresso para o próximo cargo, para mostrar na UI. */
  static getProgress(player) {
    const next = CareerManager.getNextTier(player);
    if (!next) return null;
    const hasCourse = !next.requiredCourse || player.completedCourses.includes(next.requiredCourse);
    return {
      nextTitle: next.title,
      requiredCourse: next.requiredCourse,
      hasCourse,
      daysAtCurrentJob: player.daysAtCurrentJob,
      minDaysAtTier: next.minDaysAtTier,
      timeReady: player.daysAtCurrentJob >= next.minDaysAtTier
    };
  }
}
