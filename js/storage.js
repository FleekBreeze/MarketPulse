const Storage = {
  SAVE_KEY: 'MARKET_PULSE_SAVE_V4',
  SEED_PREFIX: 'MPV4',

  save(data) {
    try {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Save error:", e);
    }
  },

  load() {
    try {
      const data = localStorage.getItem(this.SAVE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error("Load error:", e);
      return null;
    }
  },

  clear() {
    localStorage.removeItem(this.SAVE_KEY);
  },

  /** Um checksum simples (não criptográfico) só para detetar seeds corrompidas/adulteradas. */
  _checksum(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return hash.toString(36);
  },

  /** Codifica um objeto de save num texto "seed" partilhável. */
  encodeSeed(data) {
    try {
      const json = JSON.stringify(data);
      const base64 = btoa(unescape(encodeURIComponent(json)));
      const checksum = this._checksum(base64);
      return `${this.SEED_PREFIX}-${checksum}-${base64}`;
    } catch (e) {
      console.error("Seed encode error:", e);
      return null;
    }
  },

  /** Descodifica um texto "seed" de volta para o objeto de save. Devolve null se for inválido. */
  decodeSeed(seedStr) {
    try {
      if (!seedStr) return null;
      const clean = seedStr.trim();
      const parts = clean.split('-');
      if (parts.length < 3 || parts[0] !== this.SEED_PREFIX) return null;

      const checksum = parts[1];
      const base64 = parts.slice(2).join('-');
      if (this._checksum(base64) !== checksum) return null;

      const json = decodeURIComponent(escape(atob(base64)));
      const data = JSON.parse(json);
      if (!data || typeof data !== 'object' || !data.player) return null;
      return data;
    } catch (e) {
      console.error("Seed decode error:", e);
      return null;
    }
  }
};