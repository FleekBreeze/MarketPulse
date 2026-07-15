const CONFIG = {
  INITIAL_CASH: 750,
  WIN_NET_WORTH: 100000000,
  SURVIVAL_COST: 30, // Custo básico de sobrevivência por turno

  // Mecânicas de Juro e Alavancagem
  BANK_INTEREST_RATE: 0.10, // 10% por turno
  JOB_LOAN_LIMITS: [1000, 3500, 12000, 40000, 120000, 350000, 1000000], // Limites de empréstimo por cargo (0 a 6)
  MAX_SHORT_LEVERAGE: 3, // Exposição total em shorts não pode exceder 3x o património líquido
  LUXURY_RESALE_RATE: 0.6, // Ao revender um bem de luxo, recebes 60% do que pagaste

  // --- CARREIRA ---
  // minDaysAtTier = dias mínimos no cargo ANTERIOR antes de poderes subir para este
  CAREER_TIERS: [
    { id: 0, title: { pt: "Estagiário", en: "Intern" }, salary: 120, minDaysAtTier: 0, requiredCourse: null },
    { id: 1, title: { pt: "Analista Junior", en: "Junior Analyst" }, salary: 280, minDaysAtTier: 5, requiredCourse: "c1" },
    { id: 2, title: { pt: "Analista Senior", en: "Senior Analyst" }, salary: 650, minDaysAtTier: 7, requiredCourse: "c2" },
    { id: 3, title: { pt: "Gestor de Portfolios", en: "Portfolios Manager" }, salary: 1400, minDaysAtTier: 10, requiredCourse: "c3" },
    { id: 4, title: { pt: "Diretor de Trading", en: "Trading Director" }, salary: 3200, minDaysAtTier: 12, requiredCourse: "c4" },
    { id: 5, title: { pt: "Sócio Fundador", en: "Founding Partner" }, salary: 7500, minDaysAtTier: 15, requiredCourse: "c5" },
    { id: 6, title: { pt: "Lorde de Wall Street", en: "Wall Street Tycoon" }, salary: 18000, minDaysAtTier: 20, requiredCourse: "c6" }
  ],

  COURSES: [
    { id: "c1", name: { pt: "Certificação em Finanças", en: "Finance Certification" }, cost: 350, unlocksJob: 1 },
    { id: "c2", name: { pt: "Especialização em Mercados", en: "Market Specialization" }, cost: 1500, unlocksJob: 2 },
    { id: "c3", name: { pt: "MBA em Trading & Risco", en: "Trading & Risk MBA" }, cost: 5000, unlocksJob: 3 },
    { id: "c4", name: { pt: "Mestrado Executivo Global", en: "Global Executive Master" }, cost: 18000, unlocksJob: 4 },
    { id: "c5", name: { pt: "Doutoramento em Quant Trading", en: "PhD in Quant Trading" }, cost: 60000, unlocksJob: 5 },
    { id: "c6", name: { pt: "Doutoramento em Macroeconomia", en: "Economics PhD" }, cost: 70000, unlocksJob: 6 }
  ],

  // --- BENS DE LUXO & PASSIVOS ---
  // maintenance positivo = custo por turno; maintenance negativo = renda passiva por turno.
  LUXURY_CATEGORY_ORDER: ['negocios', 'pessoal', 'transporte', 'propriedades', 'outros'],

  LUXURY: [
    // --- Negócios (Geram Renda Passiva) ---
    { id: "vending_machine", name: { pt: "Máquina de Vendas", en: "Vending Machine" }, category: "negocios", cost: 800, maintenance: -35 },
    { id: "food_truck", name: { pt: "Food Truck", en: "Food Truck" }, category: "negocios", cost: 2000, maintenance: -85 },
    { id: "rentcar", name: { pt: "Aluguer de Carros", en: "Car Rental" }, category: "negocios", cost: 4500, maintenance: -180 },
    { id: "rentgarage", name: { pt: "Aluguer de Garagens", en: "Rental Garage" }, category: "negocios", cost: 8000, maintenance: -320 },
    { id: "coffe", name: { pt: "Café de Esplanada", en: "Street Cafe" }, category: "negocios", cost: 15000, maintenance: -600 },
    { id: "restaurant", name: { pt: "Restaurante Gourmet", en: "Gourmet Restaurant" }, category: "negocios", cost: 28000, maintenance: -1150 },
    { id: "parking", name: { pt: "Parque de Estacionamento", en: "Parking Lot" }, category: "negocios", cost: 50000, maintenance: -2100 },
    { id: "apartment1", name: { pt: "Alojamento Local (T1)", en: "Rental Apartment T1" }, category: "negocios", cost: 85000, maintenance: -3600 },
    { id: "smalldisco", name: { pt: "Discoteca & Club", en: "Nightclub & Lounge" }, category: "negocios", cost: 150000, maintenance: -6500 },
    { id: "vineyard", name: { pt: "Quinta Vinícola", en: "Vineyard & Winery" }, category: "negocios", cost: 300000, maintenance: -13000 },
    { id: "airfield", name: { pt: "Aeródromo Privado", en: "Private Airfield" }, category: "negocios", cost: 650000, maintenance: -28000 },
    { id: "tech_startup", name: { pt: "Startup Tecnológica", en: "Tech Startup" }, category: "negocios", cost: 1500000, maintenance: -65000 },
    { id: "hotel_resort", name: { pt: "Resort de Luxo", en: "Luxury Resort" }, category: "negocios", cost: 4000000, maintenance: -180000 },
    { id: "stadium", name: { pt: "Estádio de Futebol", en: "Football Stadium" }, category: "negocios", cost: 12000000, maintenance: -550000 },

    // --- Pessoal (Itens de Status sem Manutenção) ---
    { id: "phone", name: { pt: "Telemóvel Flagship", en: "Flagship Smartphone" }, category: "pessoal", cost: 150, maintenance: 0 },
    { id: "laptop", name: { pt: "Portátil Pro", en: "Pro Laptop" }, category: "pessoal", cost: 500, maintenance: 0 },
    { id: "clothes", name: { pt: "Roupas Designer", en: "Designer Clothes" }, category: "pessoal", cost: 1200, maintenance: 0 },
    { id: "gwatch", name: { pt: "Relógio de Ouro", en: "Gold Watch" }, category: "pessoal", cost: 3500, maintenance: 0 },
    { id: "cjewelry", name: { pt: "Coleção de Joias", en: "Jewelry Collection" }, category: "pessoal", cost: 10000, maintenance: 0 },
    { id: "cwatch", name: { pt: "Coleção de Relógios Suíços", en: "Swiss Watch Collection" }, category: "pessoal", cost: 25000, maintenance: 0 },
    { id: "painting", name: { pt: "Pintura de Mestre", en: "Masterpiece Painting" }, category: "pessoal", cost: 75000, maintenance: 0 },
    { id: "statue", name: { pt: "Escultura Histórica", en: "Historical Statue" }, category: "pessoal", cost: 200000, maintenance: 0 },
    { id: "rare_diamond", name: { pt: "Diamante Azul Raro", en: "Rare Blue Diamond" }, category: "pessoal", cost: 600000, maintenance: 0 },
    { id: "dino_fossil", name: { pt: "Fóssil de T-Rex", en: "T-Rex Fossil" }, category: "pessoal", cost: 2000000, maintenance: 0 },
    { id: "crown_jewels", name: { pt: "Joias da Coroa", en: "Crown Jewels" }, category: "pessoal", cost: 8000000, maintenance: 0 },

    // --- Transporte (Custos de Manutenção/Uso) ---
    { id: "bike", name: { pt: "Bicicleta Elétrica", en: "Electric Bike" }, category: "transporte", cost: 120, maintenance: 2 },
    { id: "scooter", name: { pt: "Trotinete / Mota 125cc", en: "Scooter" }, category: "transporte", cost: 600, maintenance: 10 },
    { id: "used_car", name: { pt: "Carro Usado", en: "Used Car" }, category: "transporte", cost: 2500, maintenance: 35 },
    { id: "motorcycle", name: { pt: "Mota Desportiva", en: "Sports Motorcycle" }, category: "transporte", cost: 6000, maintenance: 70 },
    { id: "jet_ski", name: { pt: "Jet Ski", en: "Jet Ski" }, category: "transporte", cost: 14000, maintenance: 150 },
    { id: "new_car", name: { pt: "Sedan Executivo", en: "Executive Sedan" }, category: "transporte", cost: 35000, maintenance: 300 },
    { id: "suv", name: { pt: "SUV de Luxo", en: "Luxury SUV" }, category: "transporte", cost: 75000, maintenance: 550 },
    { id: "sports_car", name: { pt: "Superdesportivo", en: "Supercar" }, category: "transporte", cost: 220000, maintenance: 1800 },
    { id: "motorhome", name: { pt: "Autocaravana de Luxo", en: "Luxury Motorhome" }, category: "transporte", cost: 350000, maintenance: 2500 },
    { id: "hypercar", name: { pt: "Hypercarro", en: "Hypercar" }, category: "transporte", cost: 900000, maintenance: 6000 },
    { id: "light_aircraft", name: { pt: "Avioneta Bimotor", en: "Twin-Engine Aircraft" }, category: "transporte", cost: 2000000, maintenance: 14000 },
    { id: "yacht", name: { pt: "Iate de Luxo", en: "Luxury Yacht" }, category: "transporte", cost: 6500000, maintenance: 45000 },
    { id: "private_jet", name: { pt: "Jato Executivo", en: "Private Jet" }, category: "transporte", cost: 18000000, maintenance: 120000 },
    { id: "superyacht", name: { pt: "Super-Iate Megalómano", en: "Megayacht" }, category: "transporte", cost: 50000000, maintenance: 350000 },

    // --- Propriedades (Custos de Condomínio e Manutenção) ---
    { id: "studio", name: { pt: "Estúdio Moderno", en: "Modern Studio" }, category: "propriedades", cost: 45000, maintenance: 180 },
    { id: "apartment", name: { pt: "Apartamento T2", en: "2-Bedroom Apartment" }, category: "propriedades", cost: 140000, maintenance: 450 },
    { id: "house", name: { pt: "Moradia Familiar", en: "Family House" }, category: "propriedades", cost: 380000, maintenance: 1100 },
    { id: "country_house", name: { pt: "Casa de Campo", en: "Country House" }, category: "propriedades", cost: 600000, maintenance: 1800 },
    { id: "beach_house", name: { pt: "Villa à Beira-Mar", en: "Oceanfront Villa" }, category: "propriedades", cost: 1200000, maintenance: 3500 },
    { id: "farm", name: { pt: "Herdade Agrícola", en: "Agricultural Estate" }, category: "propriedades", cost: 2800000, maintenance: 7500 },
    { id: "mansion", name: { pt: "Mansão Privada", en: "Private Mansion" }, category: "propriedades", cost: 7000000, maintenance: 18000 },
    { id: "castle", name: { pt: "Castelo Secular", en: "Historical Castle" }, category: "propriedades", cost: 18000000, maintenance: 45000 },
    { id: "penthouse_nyc", name: { pt: "Penthouse Triplex", en: "Triplex Penthouse" }, category: "propriedades", cost: 35000000, maintenance: 85000 },
    { id: "private_island", name: { pt: "Ilha Privada nas Caraíbas", en: "Private Caribbean Island" }, category: "propriedades", cost: 80000000, maintenance: 180000 },
    { id: "skyscraper", name: { pt: "Arranha-Céus", en: "Skyscraper" }, category: "propriedades", cost: 200000000, maintenance: 450000 },

    // --- Outros (Experiências e Extravagâncias) ---
    { id: "vip_club", name: { pt: "Subscrição VIP Concierge", en: "VIP Concierge Membership" }, category: "outros", cost: 5000, maintenance: 100 },
    { id: "race_horse", name: { pt: "Cavalo Puro-Sangue", en: "Thoroughbred Racehorse" }, category: "outros", cost: 80000, maintenance: 800 },
    { id: "art_gallery", name: { pt: "Coleção Privada de Arte", en: "Private Art Collection" }, category: "outros", cost: 500000, maintenance: 2500 },
    { id: "space_ticket", name: { pt: "Viagem Espacial Orbitária", en: "Orbital Spaceflight Ticket" }, category: "outros", cost: 3000000, maintenance: 0 },
    { id: "sports_team", name: { pt: "Clube Desportivo", en: "Major Sports Franchise" }, category: "outros", cost: 40000000, maintenance: 100000 }
  ],

  // --- ATIVOS DE MERCADO ---
  ASSET_CATEGORY_ORDER: ['renda_fixa', 'materias_primas', 'tecnologia', 'cripto', 'cambio', 'imobiliario', 'colecionaveis'],

ASSETS: [
    // --- RENDA FIXA (Risco Baixo, Variação Mínima, Dividendos Constantes) ---
    { id: 'tbonds', name: 'Títulos Federais (T-Bonds)', category: 'renda_fixa', basePrice: 100, maxDailyChange: 0.01, priceHistory: [100], dividend: 0.015, dividendInterval: 1 },
    { id: 'corp_bonds', name: 'Obrigações Corporativas AAA', category: 'renda_fixa', basePrice: 250, maxDailyChange: 0.02, priceHistory: [250], dividend: 0.025, dividendInterval: 2 },
    { id: 'high_yield', name: 'Fundo Tesouro Global', category: 'renda_fixa', basePrice: 500, maxDailyChange: 0.03, priceHistory: [500], dividend: 0.03, dividendInterval: 3 },

    // --- MATÉRIAS-PRIMAS (Commodities Reais & Industriais) ---
    { id: 'oil', name: 'Petróleo', category: 'materias_primas', basePrice: 80, maxDailyChange: 0.12, priceHistory: [80] },
    { id: 'gold', name: 'Gold', category: 'materias_primas', basePrice: 400, maxDailyChange: 0.04, priceHistory: [400] },
    { id: 'silver', name: 'Silver', category: 'materias_primas', basePrice: 25, maxDailyChange: 0.07, priceHistory: [25] },
    { id: 'lithium', name: 'Lítio Baterias', category: 'materias_primas', basePrice: 120, maxDailyChange: 0.18, priceHistory: [120] },
    { id: 'grain', name: 'Trigo & Cereais', category: 'materias_primas', basePrice: 30, maxDailyChange: 0.08, priceHistory: [30] },
    { id: 'coffee', name: 'Café Arabe', category: 'materias_primas', basePrice: 45, maxDailyChange: 0.10, priceHistory: [45] },
    { id: 'timber', name: 'Madeireira Global', category: 'materias_primas', basePrice: 60, maxDailyChange: 0.06, priceHistory: [60], dividend: 0.01, dividendInterval: 4 },

    // --- TECNOLOGIA ---
    { id: 'pear', name: 'Pear Inc.', category: 'tecnologia', basePrice: 180, maxDailyChange: 0.12, priceHistory: [180], dividend: 0.015, dividendInterval: 4 },
    { id: 'macrosoft', name: 'Macrosoft Corp.', category: 'tecnologia', basePrice: 320, maxDailyChange: 0.11, priceHistory: [320], dividend: 0.02, dividendInterval: 4 },
    { id: 'goggle', name: 'Goggle Unsearch', category: 'tecnologia', basePrice: 140, maxDailyChange: 0.13, priceHistory: [140] },
    { id: 'amazona', name: 'Amazonas Prime', category: 'tecnologia', basePrice: 170, maxDailyChange: 0.14, priceHistory: [170] },
    { id: 'teslar', name: 'Teslar Motors', category: 'tecnologia', basePrice: 210, maxDailyChange: 0.25, priceHistory: [210] },
    { id: 'nvchip', name: 'NV-Chip Labs', category: 'tecnologia', basePrice: 450, maxDailyChange: 0.22, priceHistory: [450], dividend: 0.008, dividendInterval: 5 },
    { id: 'metaverse', name: 'Metaverse Social', category: 'tecnologia', basePrice: 290, maxDailyChange: 0.18, priceHistory: [290] },
    { id: 'netstream', name: 'NetStream TV', category: 'tecnologia', basePrice: 400, maxDailyChange: 0.16, priceHistory: [400] },
    { id: 'pfizex', name: 'Pfizex Pharma', category: 'tecnologia', basePrice: 95, maxDailyChange: 0.15, priceHistory: [95], dividend: 0.035, dividendInterval: 3 },
    { id: 'starx', name: 'StarX Aerospace', category: 'tecnologia', basePrice: 350, maxDailyChange: 0.28, priceHistory: [350] },

    // --- CRIPTO & DIGITAL (Volatilidade Alta) ---
    { id: 'bit_token', name: 'BitToken (BTC)', category: 'cripto', basePrice: 650, maxDailyChange: 0.32, priceHistory: [650] },
    { id: 'etherium', name: 'Etherium (ETH)', category: 'cripto', basePrice: 300, maxDailyChange: 0.35, priceHistory: [300] },
    { id: 'dogecoin', name: 'ShibaCoin (SHIB)', category: 'cripto', basePrice: 15, maxDailyChange: 0.50, priceHistory: [15] },
    { id: 'nft_art', name: 'ArteDigital NFT', category: 'cripto', basePrice: 200, maxDailyChange: 0.45, priceHistory: [200] },

    // --- CÂMBIO (Forex / Moedas) ---
    { id: 'usd', name: 'Dólar (USD)', category: 'cambio', basePrice: 100, maxDailyChange: 0.03, priceHistory: [100] },
    { id: 'eur', name: 'Euro (EUR)', category: 'cambio', basePrice: 108, maxDailyChange: 0.025, priceHistory: [108] },
    { id: 'jpy', name: 'Iene (JPY)', category: 'cambio', basePrice: 70, maxDailyChange: 0.035, priceHistory: [70] },

    // --- IMOBILIÁRIO (REITs & Fundos de Imóveis) ---
    { id: 'reit_urban', name: 'Fundo Imobiliário Torres', category: 'imobiliario', basePrice: 150, maxDailyChange: 0.05, priceHistory: [150], dividend: 0.02, dividendInterval: 2 },
    { id: 'reit_logistics', name: 'REIT Galpões & Logística', category: 'imobiliario', basePrice: 220, maxDailyChange: 0.06, priceHistory: [220], dividend: 0.025, dividendInterval: 3 },

    // --- COLECIONÁVEIS (Especulação & Riscos Divertidos) ---
    { id: 'cards', name: 'Cartas Míticas Raras', category: 'colecionaveis', basePrice: 180, maxDailyChange: 0.28, priceHistory: [180] },
    { id: 'vintage_wine', name: 'Vinhos de Coleção 1982', category: 'colecionaveis', basePrice: 500, maxDailyChange: 0.15, priceHistory: [500] }
  ],

  ACHIEVEMENTS: [
    { id: "first_trade", title: "Primeiro Negócio", desc: "Fazer uma compra ou venda." },
    { id: "job_promo", title: "Carreira de Sucesso", desc: "Subir de cargo pela primeira vez." },
    { id: "first_mil", title: "Os Primeiros 1K", desc: "Atingir $1.000 de Património Líquido." },
    { id: "first_tenmil", title: "Os Primeiros 10K", desc: "Atingir $10.000 de Património Líquido." },
    { id: "first_hunmil", title: "Os Primeiros 100K", desc: "Atingir $100.000 de Património Líquido." },
    { id: "first_million", title: "Os Primeiros 1000K", desc: "Atingir $1.000.000 de Património Líquido." },
    { id: "first_tenmillion", title: "Os Primeiros 10M", desc: "Atingir $10.000.000 de Património Líquido." },
    { id: "short_win", title: "Investidor Ágil", desc: "Lucrar mais de $250 com Venda a Descoberto." },
    { id: "short_win_big", title: "Tubarão dos Shorts", desc: "Lucrar mais de $2500 com Venda a Descoberto." },
    { id: "phoenix", title: "Fénix Financeira", desc: "Recuperar de uma dívida superior a $1.000." },
    { id: "retired", title: "Reformado e Rico", desc: "Atingir $100.000.000 de Património." }
  ],

  NEWS_POOL: [
    { text: { pt: "Seca severa afeta plantações e colheitas mundiais.", en: "Severe drought affects global crops and harvests." }, type: "CLIMA", reliability: 0.85, impacts: { grain: 0.12 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Tensões no Oriente Médio ameaçam produção energética.", en: "Middle East tensions threaten energy production." }, type: "GEOPOLÍTICA", reliability: 0.90, impacts: { oil: 0.15, gold: 0.08 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Bancos Globais aumentam reservas financeiras em ouro.", en: "Global Banks increase financial reserves in gold." }, type: "ECONOMIA", reliability: 0.95, impacts: { gold: 0.07, tech: -0.04 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Nova mina de prata descoberta reduz preço do metal.", en: "New silver mine discovery lowers metal prices." }, type: "MINERAÇÃO", reliability: 0.80, impacts: { silver: -0.10 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Incêndios florestais destroem reservas de madeira.", en: "Wildfires destroy timber reserves." }, type: "CLIMA", reliability: 0.75, impacts: { timber: 0.14 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Nova regulação ambiental trava exploração de madeira.", en: "New environmental rules curb timber logging." }, type: "REGULAÇÃO", reliability: 0.85, impacts: { timber: -0.09 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "TechCorp enfrenta regulação antitrust e investigação pública.", en: "TechCorp faces antitrust regulation and public investigation." }, type: "REGULAÇÃO", reliability: 0.80, impacts: { tech: -0.14 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Escassez global de semicondutores dispara os preços do setor.", en: "Global chip shortage sends the sector's prices soaring." }, type: "INDÚSTRIA", reliability: 0.85, impacts: { semis: 0.16 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "BioGen Labs recebe aprovação da agência reguladora para novo fármaco.", en: "BioGen Labs gets regulatory approval for new drug." }, type: "SAÚDE", reliability: 0.80, impacts: { biotech: 0.22 } },
    { text: { pt: "Ensaio clínico da BioGen Labs falha e ação despenca.", en: "BioGen Labs clinical trial fails, stock plummets." }, type: "SAÚDE", reliability: 0.75, impacts: { biotech: -0.20 } },
    { text: { pt: "Novo jogo da PixelGames bate recordes de vendas.", en: "New PixelGames title breaks sales records." }, type: "ENTRETENIMENTO", reliability: 0.85, impacts: { gaming: 0.18 } },
    { text: { pt: "Escândalo de trabalho na PixelGames afeta reputação da empresa.", en: "Labor scandal at PixelGames hurts company reputation." }, type: "ENTRETENIMENTO", reliability: 0.70, impacts: { gaming: -0.12 } },
    { text: { pt: "Rumor: PixelCoin pode ser adotada por grande rede social.", en: "Rumor: PixelCoin might be adopted by a major social network." }, type: "RUMOR", reliability: 0.35, impacts: { crypto: 0.30 } },
    { text: { pt: "Ataque Hacker desvia milhões em PixelCoins de corretora.", en: "Hacker attack steals millions in PixelCoins from exchange." }, type: "SEGURANÇA", reliability: 0.90, impacts: { crypto: -0.28 } },
    { text: { pt: "Celebridade compra coleção de ArteDigital NFT por valor recorde.", en: "Celebrity buys ArteDigital NFT collection for record price." }, type: "RUMOR", reliability: 0.40, impacts: { nft: 0.35 } },
    { text: { pt: "Mercado de arte digital em colapso após queda de procura.", en: "Digital art market collapses amid falling demand." }, type: "ECONOMIA", reliability: 0.70, impacts: { nft: -0.30 } },
    { text: { pt: "Banco Central sobe taxas de juro e fortalece o dólar.", en: "Central Bank raises rates, strengthening the dollar." }, type: "ECONOMIA", reliability: 0.90, impacts: { forex: 0.05 } },
    { text: { pt: "Incerteza política enfraquece o dólar face a outras moedas.", en: "Political uncertainty weakens the dollar against other currencies." }, type: "GEOPOLÍTICA", reliability: 0.75, impacts: { forex: -0.04 } },
    { text: { pt: "Procura por habitação dispara em zonas urbanas.", en: "Housing demand surges in urban areas." }, type: "IMOBILIÁRIO", reliability: 0.85, impacts: { realestate: 0.09 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Nova coleção de cartas raras gera frenesim entre colecionadores.", en: "New rare card collection sparks a frenzy among collectors." }, type: "RUMOR", reliability: 0.45, impacts: { cards: 0.20 } }
  ],

NEWS_POOL: [
    // 1. Matérias-Primas & Energia
    { text: { pt: "OPEP anuncia corte massivo na produção diária de crude.", en: "OPEC announces massive cut in daily crude production." }, type: "ENERGIA", reliability: 0.90, impacts: { oil: 0.18, tech: -0.05 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Incentivos fiscais recorde impulsionam transição para energias renováveis.", en: "Record tax incentives boost transition to renewable energy." }, type: "ENERGIA", reliability: 0.85, impacts: { oil: -0.14, tech: 0.08 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Superpetroleiro encalhado bloqueia rota marítima principal.", en: "Grounded supertanker blocks key maritime trade route." }, type: "LOGÍSTICA", reliability: 0.95, impacts: { oil: 0.20 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Praga agrícola devasta campos de cultivo no hemisfério norte.", en: "Agricultural pest devastates crops in the northern hemisphere." }, type: "CLIMA", reliability: 0.80, impacts: { grain: 0.15 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Colheita agrícola mundial bate recordes de produtividade.", en: "Global harvest breaks all-time productivity records." }, type: "AGRICULTURA", reliability: 0.85, impacts: { grain: -0.12 } },
    { text: { pt: "Inflação global elevada dispara procura por ativos físicos de segurança.", en: "High global inflation surges demand for safe-haven physical assets." }, type: "MACRO", reliability: 0.90, impacts: { gold: 0.12, silver: 0.08 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Nova tecnologia industrial reduz drasticamente o consumo de prata em painéis solares.", en: "New industrial tech drastically cuts silver use in solar panels." }, type: "TECNOLOGIA", reliability: 0.80, impacts: { silver: -0.15 } },
    { text: { pt: "Boom na construção urbana faz disparar a procura por madeira estrutural.", en: "Urban construction boom surges demand for structural timber." }, type: "INDÚSTRIA", reliability: 0.85, impacts: { timber: 0.12, realestate: 0.06 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Praga de insetos ameaça reservas florestais de exploração.", en: "Insect infestation threatens commercial timber forests." }, type: "CLIMA", reliability: 0.75, impacts: { timber: -0.11 } },
    { text: { pt: "Seca severa afeta plantações e colheitas mundiais.", en: "Severe drought affects global crops and harvests." }, type: "CLIMA", reliability: 0.85, impacts: { grain: 0.12 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Tensões no Oriente Médio ameaçam produção energética.", en: "Middle East tensions threaten energy production." }, type: "GEOPOLÍTICA", reliability: 0.90, impacts: { oil: 0.15, gold: 0.08 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Bancos Globais aumentam reservas financeiras em ouro.", en: "Global Banks increase financial reserves in gold." }, type: "ECONOMIA", reliability: 0.95, impacts: { gold: 0.07, tech: -0.04 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Nova mina de prata descoberta reduz preço do metal.", en: "New silver mine discovery lowers metal prices." }, type: "MINERAÇÃO", reliability: 0.80, impacts: { silver: -0.10 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Incêndios florestais destroem reservas de madeira.", en: "Wildfires destroy timber reserves." }, type: "CLIMA", reliability: 0.75, impacts: { timber: 0.14 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Nova regulação ambiental trava exploração de madeira.", en: "New environmental rules curb timber logging." }, type: "REGULAÇÃO", reliability: 0.85, impacts: { timber: -0.09 }, durationDays: 2, decay: 0.5 },

    // 2. Tecnologia & Inovação
    { text: { pt: "TechCorp apresenta novo ecossistema revolucionário de Inteligência Artificial.", en: "TechCorp reveals revolutionary new Artificial Intelligence ecosystem." }, type: "INOVAÇÃO", reliability: 0.85, impacts: { tech: 0.20, semis: 0.12 } },
    { text: { pt: "Fuga massiva de dados compromete milhões de utilizadores da TechCorp.", en: "Massive data breach compromises millions of TechCorp users." }, type: "SEGURANÇA", reliability: 0.90, impacts: { tech: -0.16 } },
    { text: { pt: "Nova fábrica de microchips abre com mega-subsídio governamental.", en: "New microchip foundry opens with mega government subsidy." }, type: "INDÚSTRIA", reliability: 0.85, impacts: { semis: 0.18 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Incêndio em grande fundição paralisa produção de semicondutores.", en: "Fire at major foundry halts semiconductor production." }, type: "ACIDENTE", reliability: 0.95, impacts: { semis: -0.22 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "BioGen Labs anuncia avanços promissores em ensaio de vacina inovadora.", en: "BioGen Labs announces promising breakthroughs in innovative vaccine trial." }, type: "SAÚDE", reliability: 0.80, impacts: { biotech: 0.25 } },
    { text: { pt: "Processo judicial por efeitos secundários não divulgados atinge BioGen Labs.", en: "Lawsuit over undisclosed side effects hits BioGen Labs." }, type: "JUDICIAL", reliability: 0.75, impacts: { biotech: -0.18 } },
    { text: { pt: "Novo título da PixelGames bate recorde histórico de pré-reservas.", en: "New PixelGames title breaks all-time pre-order record." }, type: "ENTRETENIMENTO", reliability: 0.85, impacts: { gaming: 0.16 } },
    { text: { pt: "Lançamento do grande jogo da PixelGames é adiado devido a falhas graves.", en: "PixelGames flagship game delayed due to major technical glitches." }, type: "ENTRETENIMENTO", reliability: 0.80, impacts: { gaming: -0.15 } },
    { text: { pt: "TechCorp enfrenta regulação antitrust e investigação pública.", en: "TechCorp faces antitrust regulation and public investigation." }, type: "REGULAÇÃO", reliability: 0.80, impacts: { tech: -0.14 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Escassez global de semicondutores dispara os preços do setor.", en: "Global chip shortage sends the sector's prices soaring." }, type: "INDÚSTRIA", reliability: 0.85, impacts: { semis: 0.16 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "BioGen Labs recebe aprovação da agência reguladora para novo fármaco.", en: "BioGen Labs gets regulatory approval for new drug." }, type: "SAÚDE", reliability: 0.80, impacts: { biotech: 0.22 } },
    { text: { pt: "Ensaio clínico da BioGen Labs falha e ação despenca.", en: "BioGen Labs clinical trial fails, stock plummets." }, type: "SAÚDE", reliability: 0.75, impacts: { biotech: -0.20 } },
    { text: { pt: "Novo jogo da PixelGames bate recordes de vendas.", en: "New PixelGames title breaks sales records." }, type: "ENTRETENIMENTO", reliability: 0.85, impacts: { gaming: 0.18 } },
    { text: { pt: "Escândalo de trabalho na PixelGames afeta reputação da empresa.", en: "Labor scandal at PixelGames hurts company reputation." }, type: "ENTRETENIMENTO", reliability: 0.70, impacts: { gaming: -0.12 } },

    // 3. Cripto, Digital & Colecionáveis
    { text: { pt: "País do G20 aprova PixelCoin como meio de pagamento oficial.", en: "G20 country approves PixelCoin as legal tender." }, type: "REGULAÇÃO", reliability: 0.70, impacts: { crypto: 0.32 } },
    { text: { pt: "Reguladores internacionais impõem regras estritas ao setor das criptomoedas.", en: "International regulators impose strict rules on crypto assets." }, type: "REGULAÇÃO", reliability: 0.85, impacts: { crypto: -0.30 } },
    { text: { pt: "Fundo de investimento institucional aloca $50M em ArteDigital NFT.", en: "Institutional investment fund allocates $50M into ArteDigital NFT." }, type: "RUMOR", reliability: 0.40, impacts: { nft: 0.28 } },
    { text: { pt: "Esquema em pirâmide exposto abala a confiança no mercado NFT.", en: "Exposed pyramid scheme shakes confidence in the NFT market." }, type: "FRAUDE", reliability: 0.85, impacts: { nft: -0.32 } },
    { text: { pt: "Leilão histórico regista valor recorde na venda de carta ultrarara.", en: "Historic auction sets record price for ultra-rare collectible card." }, type: "LEILÃO", reliability: 0.90, impacts: { cards: 0.22 } },
    { text: { pt: "Rede de falsificação de cartas raras desmantelada pela polícia.", en: "Rare card forgery ring dismantled by police forces." }, type: "FRAUDE", reliability: 0.80, impacts: { cards: -0.25 } },
    { text: { pt: "Rumor: PixelCoin pode ser adotada por grande rede social.", en: "Rumor: PixelCoin might be adopted by a major social network." }, type: "RUMOR", reliability: 0.35, impacts: { crypto: 0.30 } },
    { text: { pt: "Ataque Hacker desvia milhões em PixelCoins de corretora.", en: "Hacker attack steals millions in PixelCoins from exchange." }, type: "SEGURANÇA", reliability: 0.90, impacts: { crypto: -0.28 } },
    { text: { pt: "Celebridade compra coleção de ArteDigital NFT por valor recorde.", en: "Celebrity buys ArteDigital NFT collection for record price." }, type: "RUMOR", reliability: 0.40, impacts: { nft: 0.35 } },
    { text: { pt: "Mercado de arte digital em colapso após queda de procura.", en: "Digital art market collapses amid falling demand." }, type: "ECONOMIA", reliability: 0.70, impacts: { nft: -0.30 } },

    // 4. Macroeconomia, Câmbio & Imobiliário
    { text: { pt: "Banco Central corta taxas de juro de emergência para estimular a economia.", en: "Central Bank cuts emergency interest rates to boost economy." }, type: "ECONOMIA", reliability: 0.95, impacts: { bonds: 0.08, forex: -0.04 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Preocupações com dívida soberana reduzem confiança em títulos públicos.", en: "Sovereign debt concerns erode trust in public bonds." }, type: "ECONOMIA", reliability: 0.85, impacts: { bonds: -0.12, gold: 0.10 } },
    { text: { pt: "Queda nas taxas hipotecárias provoca corrida à compra de habitação.", en: "Drop in mortgage rates triggers housing buy-frenzy." }, type: "IMOBILIÁRIO", reliability: 0.90, impacts: { realestate: 0.12, bonds: 0.03 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Banco Central sobe taxas de juro e fortalece o dólar.", en: "Central Bank raises rates, strengthening the dollar." }, type: "ECONOMIA", reliability: 0.90, impacts: { forex: 0.05 } },
    { text: { pt: "Incerteza política enfraquece o dólar face a outras moedas.", en: "Political uncertainty weakens the dollar against other currencies." }, type: "GEOPOLÍTICA", reliability: 0.75, impacts: { forex: -0.04 } },
    { text: { pt: "Procura por habitação dispara em zonas urbanas.", en: "Housing demand surges in urban areas." }, type: "IMOBILIÁRIO", reliability: 0.85, impacts: { realestate: 0.09 }, durationDays: 3, decay: 0.5 },
    { text: { pt: "Nova coleção de cartas raras gera frenesim entre colecionadores.", en: "New rare card collection sparks a frenzy among collectors." }, type: "RUMOR", reliability: 0.45, impacts: { cards: 0.20 } },
    { text: { pt: "Novo imposto sobre mais-valias imobiliárias aprovado no parlamento.", en: "New real estate capital gains tax approved in parliament." }, type: "FISCAL", reliability: 0.85, impacts: { realestate: -0.10 }, durationDays: 2, decay: 0.5 },
    { text: { pt: "Acordo de livre comércio internacional fortalece a moeda global.", en: "International free trade pact strengthens global currency." }, type: "ECONOMIA", reliability: 0.85, impacts: { forex: 0.06, bonds: 0.04 } },
    { text: { pt: "Avanço em computação quântica ameaça encriptação de redes digitais.", en: "Quantum computing breakthrough threatens digital network encryption." }, type: "TECNOLOGIA", reliability: 0.60, impacts: { crypto: -0.25, tech: 0.10 } },
    { text: { pt: "Tensão financeira internacional gera corrida aos ativos de refúgio tradicional.", en: "Global financial tension triggers run towards traditional safe havens." }, type: "MACRO", reliability: 0.90, impacts: { gold: 0.15, bonds: 0.06, tech: -0.12, crypto: -0.20 }, durationDays: 3, decay: 0.5 }
  ],

LIFE_EVENT_CATALOG: [
    // Despesas / Infortúnios (baseCost > 0)
    { id: "car_repair", category: "transporte", text: { pt: "A embraiagem do carro pifou e tiveste de ir à oficina.", en: "Your car clutch broke down and needed repairs." }, baseCost: 180, scaleWithCareer: 0.35, weight: 2 },
    { id: "vet_emergency", category: "saude", text: { pt: "Urgência veterinária inesperada com o teu animal de estimação.", en: "Unexpected emergency vet visit for your pet." }, baseCost: 110, scaleWithCareer: 0.2, weight: 2 },
    { id: "boiler", category: "casa", text: { pt: "A tua caldeira avariou! Custo do conserto.", en: "Your boiler broke down! Repair cost." }, baseCost: 120, scaleWithCareer: 0.4, weight: 3 },
    { id: "speeding", category: "transporte", text: { pt: "Multa por excesso de velocidade na autoestrada.", en: "Speeding ticket on the highway." }, baseCost: 80, scaleWithCareer: 0.3, weight: 3 },
    { id: "fridge_broken", category: "casa", text: { pt: "O frigorífico pifou e tiveste de comprar um novo de urgência.", en: "Your refrigerator broke down and had to be replaced." }, baseCost: 220, scaleWithCareer: 0.25, weight: 2 },
    { id: "plumbing_leak", category: "casa", text: { pt: "Fuga de água na casa de banho exigiu intervenção de canalizador.", en: "A bathroom water leak required emergency plumbing work." }, baseCost: 140, scaleWithCareer: 0.3, weight: 2 },
    { id: "wedding_gift", category: "familia", text: { pt: "Foste convidado para o casamento de um amigo próximo.", en: "You were invited to a close friend's wedding." }, baseCost: 100, scaleWithCareer: 0.4, weight: 2 },
    { id: "vacation_overspend", category: "lazer", text: { pt: "Ultrapassaste o orçamento planeado durante a escapadinha de fim de semana.", en: "You went over budget during a weekend getaway." }, baseCost: 160, scaleWithCareer: 0.5, weight: 2 },
    { id: "parking_fine", category: "transporte", text: { pt: "Multa de estacionamento por parquímetro expirado.", en: "Parking fine for an expired meter ticket." }, baseCost: 40, scaleWithCareer: 0.1, weight: 3 },
    { id: "dentist", category: "saude", text: { pt: "Consulta de urgência ao dentista.", en: "Emergency dentist appointment." }, baseCost: 150, scaleWithCareer: 0.3, weight: 2 },
    { id: "phone_broke", category: "casa", text: { pt: "O teu telemóvel partiu-se e precisas de um novo.", en: "Your phone broke and you need a new one." }, baseCost: 200, scaleWithCareer: 0.2, weight: 2 },
    { id: "friend_loan", category: "familia", text: { pt: "Um amigo pediu-te dinheiro emprestado.", en: "A friend asked to borrow some money." }, baseCost: 60, scaleWithCareer: 0.1, weight: 1 },
    { id: "insurance_hike", category: "fiscal", text: { pt: "Aumento anual imprevisto no prémio do teu seguro.", en: "Unforeseen annual increase in your insurance premium." }, baseCost: 90, scaleWithCareer: 0.3, weight: 2 },
    { id: "lost_wallet", category: "pessoal", text: { pt: "Perdeste a carteira e tiveste de renovar todos os documentos.", en: "Lost your wallet and had to renew all your documents." }, baseCost: 70, scaleWithCareer: 0.1, weight: 2 },
    { id: "screen_repair", category: "pessoal", text: { pt: "Deixaste cair o portátil e o ecrã ficou estilhaçado.", en: "Dropped your laptop and cracked the display screen." }, baseCost: 130, scaleWithCareer: 0.2, weight: 2 },
    { id: "fender_bender", category: "transporte", text: { pt: "Pequena batida num parque de estacionamento (custo da franquia).", en: "Minor fender bender in a parking lot (deductible fee)." }, baseCost: 170, scaleWithCareer: 0.35, weight: 2 },
    { id: "home_repairs", category: "casa", text: { pt: "Obras necessárias de impermeabilização nas paredes da casa.", en: "Necessary waterproofing repairs on home walls." }, baseCost: 250, scaleWithCareer: 0.4, weight: 1 },

    // Ganhos / Surpresas Positivas (baseCost < 0)
    { id: "scratch_card", category: "sorte", text: { pt: "Compraste uma raspadinha e ganhaste um prémio surpresa!", en: "Bought a scratch card and won a surprise prize!" }, baseCost: -80, scaleWithCareer: 0, weight: 2 },
    { id: "freelance_gig", category: "carreira", text: { pt: "Concluíste um pequeno projeto freelance no fim de semana.", en: "Completed a small freelance project over the weekend." }, baseCost: -180, scaleWithCareer: 0.4, weight: 2 },
    { id: "cashback", category: "fiscal", text: { pt: "Recebeste um prémio em dinheiro do programa de cashback do banco.", en: "Received a cash reward from your bank cashback program." }, baseCost: -60, scaleWithCareer: 0.2, weight: 2 },
    { id: "tax_refund", category: "fiscal", text: { pt: "Recebeste um reembolso surpresa do fisco!", en: "Received a surprise tax refund!" }, baseCost: -200, scaleWithCareer: 0.2, weight: 2 },
    { id: "birthday", category: "familia", text: { pt: "Prenda de aniversário da família.", en: "Birthday gift from family." }, baseCost: -100, scaleWithCareer: 0, weight: 2 },
    { id: "small_inheritance", category: "familia", text: { pt: "Um parente afastado deixou-te uma pequena herança em dinheiro.", en: "A distant relative left you a small cash inheritance." }, baseCost: -350, scaleWithCareer: 0.2, weight: 1 },
    { id: "sold_gear", category: "pessoal", text: { pt: "Vendeste equipamento e tralha antiga numa plataforma online.", en: "Sold old equipment and gear on an online marketplace." }, baseCost: -90, scaleWithCareer: 0.1, weight: 2 },
    { id: "bonus", category: "carreira", text: { pt: "O teu chefe elogiou o teu trabalho e deu-te um bónus.", en: "Your boss praised your work and gave you a bonus." }, baseCost: -150, scaleWithCareer: 0.5, weight: 2 },
    { id: "raffle_win", category: "carreira", text: { pt: "Ganhaste o cabaz do sorteio festivo da tua empresa.", en: "Won the festive raffle basket at your workplace." }, baseCost: -120, scaleWithCareer: 0.2, weight: 1 },
    { id: "found_cash", category: "sorte", text: { pt: "Encontraste uma nota esquecida numa carteira antiga.", en: "Found a forgotten cash bill in an old wallet" }, baseCost: -100, scaleWithCareer: 0, weight: 2 },
    { id: "utility_credit", category: "casa", text: { pt: "A empresa de eletricidade devolveu saldo por estimativa excessiva.", en: "Utility company refunded overpaid estimation balance." }, baseCost: -75, scaleWithCareer: 0.1, weight: 2 },
    { id: "found_cash", category: "sorte", text: { pt: "Encontraste uma nota esquecida num casaco antigo do armário.", en: "Found a forgotten cash bill in an old jacket pocket." }, baseCost: -50, scaleWithCareer: 0, weight: 2 }
  ],
  LIFE_EVENT_CHANCE: 0.10, // Probabilidade de ocorrer um evento de vida por turno

  PERSONAL_EVENTS: []
};