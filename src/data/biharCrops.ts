export type BiharCropId =
  | 'paddy'
  | 'wheat'
  | 'maize'
  | 'potato'
  | 'litchi'
  | 'lentil'
  | 'mustard';

export type LandUnit = 'katha_patna' | 'katha_tirhut' | 'bigha' | 'acre';

export interface LandUnitConfig {
  id: LandUnit;
  label: string;
  shortLabel: string;
  acresPerUnit: number;
  sqMetersPerUnit: number;
  regionNote: string;
}

export const BIHAR_LAND_UNITS: LandUnitConfig[] = [
  {
    id: 'katha_patna',
    label: 'Katha (Central / South Bihar)',
    shortLabel: 'Katha (Patna/Gaya)',
    acresPerUnit: 0.03125, // 1361.25 sq ft -> 32 Katha = 1 Acre; 20 Katha = 1 Bigha (0.625 Acre)
    sqMetersPerUnit: 126.46,
    regionNote: 'Patna, Nalanda, Gaya, Jehanabad, Rohtas, Bhojpur (1,361 sq ft)',
  },
  {
    id: 'katha_tirhut',
    label: 'Katha (North Bihar / Tirhut)',
    shortLabel: 'Katha (Muzaffarpur/Darbhanga)',
    acresPerUnit: 0.0404, // ~1,760 sq ft in Tirhut/Mithila belt
    sqMetersPerUnit: 163.5,
    regionNote: 'Muzaffarpur, Vaishali, Samastipur, Darbhanga, Sitamarhi (~1,760 sq ft)',
  },
  {
    id: 'bigha',
    label: 'Bigha (20 Katha Standard)',
    shortLabel: 'Bigha',
    acresPerUnit: 0.625,
    sqMetersPerUnit: 2529.3,
    regionNote: '20 Kathas (standard central Bihar 0.625 Acre)',
  },
  {
    id: 'acre',
    label: 'Acre',
    shortLabel: 'Acre',
    acresPerUnit: 1,
    sqMetersPerUnit: 4046.86,
    regionNote: 'Standard 43,560 sq ft (32 central Bihar Kathas)',
  },
];

export const BIHAR_DISTRICTS = [
  'Patna',
  'Muzaffarpur',
  'Nalanda',
  'Gaya',
  'Bhagalpur',
  'Purnia',
  'Darbhanga',
  'Begusarai',
  'Rohtas (Sasaram)',
  'Saran (Chapra)',
  'Samastipur',
  'Vaishali',
  'Katihar',
  'West Champaran',
] as const;

export interface CropInfo {
  id: BiharCropId;
  name: string;
  localName: string;
  season: string;
  mspOrModalInrPerQuintal: number;
  typicalYieldQuintalPerAcre: number;
  stages: string[];
  mandiHub: string;
  waterNeedNote: string;
  accentHex: string;
}

export const BIHAR_CROPS: CropInfo[] = [
  {
    id: 'paddy',
    name: 'Paddy (Rice)',
    localName: 'Dhaan',
    season: 'Kharif (Jun–Nov)',
    mspOrModalInrPerQuintal: 2300,
    typicalYieldQuintalPerAcre: 20,
    stages: ['Nursery / Seedling', 'Tillering', 'Panicle Initiation', 'Flowering / Milky', 'Ripening'],
    mandiHub: 'Sasaram / Patna / Purnia',
    waterNeedNote: 'Keep 2–5 cm standing water during transplanting and flowering; drain before harvest.',
    accentHex: '#156E3E',
  },
  {
    id: 'wheat',
    name: 'Wheat',
    localName: 'Gehun',
    season: 'Rabi (Nov–Apr)',
    mspOrModalInrPerQuintal: 2425,
    typicalYieldQuintalPerAcre: 16,
    stages: ['Crown Root Initiation (21 days)', 'Tillering (40–45 days)', 'Jointing / Booting', 'Flowering / Grain Fill', 'Maturity'],
    mandiHub: 'Patna / Buxar / Rohtas',
    waterNeedNote: 'CRI stage (21 days after sowing) is the most critical irrigation window in Bihar.',
    accentHex: '#B45309',
  },
  {
    id: 'maize',
    name: 'Maize',
    localName: 'Makka',
    season: 'Rabi & Kharif (Kosi Belt)',
    mspOrModalInrPerQuintal: 2225,
    typicalYieldQuintalPerAcre: 28,
    stages: ['Knee-High (25–30 days)', 'Tasseling', 'Silking / Cob Fill', 'Dough / Maturity'],
    mandiHub: 'Gulabbagh (Purnia) / Begusarai',
    waterNeedNote: 'Avoid waterlogging in young crop; irrigate steadily at tasseling and silking.',
    accentHex: '#CA8A04',
  },
  {
    id: 'potato',
    name: 'Potato',
    localName: 'Aaloo',
    season: 'Rabi (Oct–Feb)',
    mspOrModalInrPerQuintal: 1450,
    typicalYieldQuintalPerAcre: 95,
    stages: ['Emergence', 'Stolon & Tuber Initiation', 'Tuber Bulking', 'Haulm Maturity'],
    mandiHub: 'Biharsharif (Nalanda) / Patna',
    waterNeedNote: 'Light, frequent furrow irrigation; stop 10–12 days before digging for better skin set.',
    accentHex: '#7C5E3C',
  },
  {
    id: 'litchi',
    name: 'Shahi Litchi',
    localName: 'Litchi',
    season: 'Perennial / Fruiting (Feb–Jun)',
    mspOrModalInrPerQuintal: 6800,
    typicalYieldQuintalPerAcre: 38,
    stages: ['Panicle Emergence', 'Fruit Set (Pea Stage)', 'Aril Growth', 'Color Break / Harvest'],
    mandiHub: 'Muzaffarpur / Samastipur',
    waterNeedNote: 'Irrigate every 5–7 days during hot westerly winds (Loo) in April–May to stop fruit cracking.',
    accentHex: '#B91C1C',
  },
  {
    id: 'lentil',
    name: 'Lentil (Masoor)',
    localName: 'Masoor Dal',
    season: 'Rabi / Taal Belt (Oct–Mar)',
    mspOrModalInrPerQuintal: 6700,
    typicalYieldQuintalPerAcre: 6,
    stages: ['Vegetative', 'Pre-Flowering', 'Pod Formation', 'Pod Fill'],
    mandiHub: 'Mokama Taal / Bhagalpur',
    waterNeedNote: 'Needs only 1 light irrigation at pre-flowering if winter rain fails; never flood.',
    accentHex: '#9A3412',
  },
  {
    id: 'mustard',
    name: 'Mustard',
    localName: 'Sarson / Rai',
    season: 'Rabi (Oct–Mar)',
    mspOrModalInrPerQuintal: 5950,
    typicalYieldQuintalPerAcre: 7,
    stages: ['Rosette / Early Leaf', 'Bolting / Flowering', 'Siliqua (Pod) Fill', 'Maturity'],
    mandiHub: 'Bhagalpur / Begusarai / Gaya',
    waterNeedNote: 'Irrigate once at 30–35 days (pre-flowering) and once at pod filling if soil is dry.',
    accentHex: '#A16207',
  },
];

export type SymptomArea =
  | 'leaf_spots'
  | 'yellowing_curl'
  | 'chewed_holes'
  | 'stem_wilt'
  | 'white_powder'
  | 'fruit_pod_rot';

export interface SymptomOption {
  id: SymptomArea;
  label: string;
  hint: string;
}

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  { id: 'leaf_spots', label: 'Brown / dark spots on leaves', hint: 'Lesions, rings, or blighted patches' },
  { id: 'yellowing_curl', label: 'Yellowing, stunting, or hopper burn', hint: 'Leaves turning pale, orange, or curling' },
  { id: 'chewed_holes', label: 'Chewed leaves or visible worms', hint: 'Caterpillars, holes, or ragged edges' },
  { id: 'stem_wilt', label: 'Dead heart, stem rot, or sudden wilt', hint: 'Central shoot drying or plant collapsing' },
  { id: 'white_powder', label: 'White/grey dust or rust powder', hint: 'Powdery coating or orange rust pustules' },
  { id: 'fruit_pod_rot', label: 'Fruit cracking, borer holes, or pod rot', hint: 'Damage on cobs, tubers, pods, or litchi' },
];

export interface OfflineDiseaseEntry {
  id: string;
  cropId: BiharCropId;
  name: string;
  localRecognition: string;
  symptomAreas: SymptomArea[];
  severity: 'Moderate' | 'High' | 'Critical';
  triggerWeather: string;
  visualCheck: string;
  immediateActions: string[];
  recommendedInput: {
    product: string;
    dosePerLiterWater: string;
    waterLitersPerAcre: number;
    estimatedCostPerAcreInr: number;
    organicAlternative: string;
  };
  safetyNote: string;
}

export const OFFLINE_BIHAR_ATLAS: OfflineDiseaseEntry[] = [
  {
    id: 'paddy-blast',
    cropId: 'paddy',
    name: 'Rice Leaf & Neck Blast',
    localRecognition: 'Diamond / spindle spots (Jhulsa)',
    symptomAreas: ['leaf_spots'],
    severity: 'Critical',
    triggerWeather: 'Cool nights, heavy dew, excess Urea',
    visualCheck: 'Spindle-shaped spots with grey centers and dark brown borders on leaves; blackened panicle neck.',
    immediateActions: [
      'Stop Urea top-dressing immediately until spots dry out.',
      'Drain excess stagnant water if leaves are wet all morning, then keep shallow water.',
      'Remove heavily infected border weeds around bunds.',
    ],
    recommendedInput: {
      product: 'Tricyclazole 75% WP (e.g., Beam / Baan)',
      dosePerLiterWater: '0.6 g per liter water (120 g / 200 L tank)',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 420,
      organicAlternative: 'Pseudomonas fluorescens 5 g/L foliar spray in early stage.',
    },
    safetyNote: 'Spray in calm morning or late afternoon; do not mix with high-nitrogen foliar feeds.',
  },
  {
    id: 'paddy-bph',
    cropId: 'paddy',
    name: 'Brown Plant Hopper (BPH)',
    localRecognition: 'Hopper burn / circular dried patches',
    symptomAreas: ['yellowing_curl', 'stem_wilt'],
    severity: 'Critical',
    triggerWeather: 'Humid weather, dense planting, standing water',
    visualCheck: 'Part the paddy hills near the waterline—tiny brown hoppers jump when tapped. Circular yellow-brown patches spread fast.',
    immediateActions: [
      'Drain standing water from the field for 3–4 days to dry the base of the stems.',
      'Create 30 cm alleyways every 2 meters if crop canopy is too thick.',
      'Spray directly toward the base/stem of the paddy hill, not just leaf tips.',
    ],
    recommendedInput: {
      product: 'Pymetrozine 50% WG or Dinotefuran 20% SG',
      dosePerLiterWater: '0.6 g per liter water',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 580,
      organicAlternative: 'Neem oil (Azadirachtin 1500 ppm) 3 ml/L directed at stem base.',
    },
    safetyNote: 'Avoid synthetic pyrethroids (like Cypermethrin)—they kill spiders and cause BPH resurgence.',
  },
  {
    id: 'paddy-stem-borer',
    cropId: 'paddy',
    name: 'Yellow Stem Borer',
    localRecognition: 'Dead heart (vegetative) / White ear (panicle)',
    symptomAreas: ['stem_wilt', 'chewed_holes'],
    severity: 'High',
    triggerWeather: 'Warm humid nights after transplanting',
    visualCheck: 'Central shoot turns brown and pulls out easily ("dead heart"), or panicle emerges completely white and empty ("white ear").',
    immediateActions: [
      'Pull out and destroy early dead-heart tillers.',
      'Install 4–5 pheromone traps per acre to track moth flights.',
      'Conserve field dragonflies and spiders by avoiding unnecessary sprays.',
    ],
    recommendedInput: {
      product: 'Chlorantraniliprole 0.4% GR (broadcast) or 18.5% SC (spray)',
      dosePerLiterWater: '0.3 ml per liter (60 ml/acre) or 4 kg/acre granules',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 650,
      organicAlternative: 'Release Trichogramma japonicum egg cards (50,000/ha) at 30 DAT.',
    },
    safetyNote: 'Maintain 2–3 cm water for 48 hours if applying granular formulation.',
  },
  {
    id: 'paddy-blb',
    cropId: 'paddy',
    name: 'Bacterial Leaf Blight (BLB)',
    localRecognition: 'Wavy yellow-white leaf margins',
    symptomAreas: ['leaf_spots', 'yellowing_curl'],
    severity: 'High',
    triggerWeather: 'Heavy rain + strong wind bruising leaves',
    visualCheck: 'Yellowish water-soaked wavy stripes starting from leaf tips and margins; milky ooze visible in morning dew.',
    immediateActions: [
      'Hold all nitrogen/Urea applications right away.',
      'Drain excess field water and avoid walking through wet fields.',
      'Apply potash (MOP) if soil is deficient to strengthen leaf tissue.',
    ],
    recommendedInput: {
      product: 'Copper Oxychloride 50% WP + Streptocycline',
      dosePerLiterWater: '2.5 g COC + 0.1 g Streptocycline per liter',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 390,
      organicAlternative: 'Fresh cow dung slurry (2 kg in 10 L water, filtered) + Neem spray.',
    },
    safetyNote: 'Do not spray during midday heat; repeat only after 10 days if spread continues.',
  },
  {
    id: 'wheat-rust',
    cropId: 'wheat',
    name: 'Yellow / Brown Rust of Wheat',
    localRecognition: 'Gerua / orange-yellow powder lines',
    symptomAreas: ['white_powder', 'yellowing_curl'],
    severity: 'Critical',
    triggerWeather: 'Foggy mornings, 10–20°C winter temperatures',
    visualCheck: 'Yellow or rust-brown powdery stripes along leaf veins; rubs off as orange dust on fingers.',
    immediateActions: [
      'Inspect shaded areas near trees first where fog lingers.',
      'Spot-spray affected patches immediately before wind carries spores across the plot.',
    ],
    recommendedInput: {
      product: 'Propiconazole 25% EC (Tilt)',
      dosePerLiterWater: '1 ml per liter water (200 ml/acre)',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 340,
      organicAlternative: 'Sulfur 80% WDG at 2 g/L as preventive protective barrier.',
    },
    safetyNote: 'One timely spray at first rust streak saves up to 25–30% grain weight.',
  },
  {
    id: 'wheat-aphid',
    cropId: 'wheat',
    name: 'Wheat Aphid (Mahu)',
    localRecognition: 'Sticky green/black insects on earheads',
    symptomAreas: ['yellowing_curl', 'fruit_pod_rot'],
    severity: 'Moderate',
    triggerWeather: 'Cloudy mild February weather, late-sown wheat',
    visualCheck: 'Clusters of soft green/dark insects on wheat spikes and upper leaves; ants and sticky honeydew present.',
    immediateActions: [
      'Check if ladybird beetles are already eating aphids—only spray if >10 aphids per earhead.',
      'Border spray first if infestation is only along field edges.',
    ],
    recommendedInput: {
      product: 'Imidacloprid 17.8% SL or Thiamethoxam 25% WG',
      dosePerLiterWater: '0.4 ml Imidacloprid or 0.25 g Thiamethoxam per liter',
      waterLitersPerAcre: 160,
      estimatedCostPerAcreInr: 220,
      organicAlternative: 'Neem seed kernel extract (5%) or Neem oil 3 ml/L.',
    },
    safetyNote: 'Spray late afternoon to protect honeybees visiting nearby mustard fields.',
  },
  {
    id: 'maize-faw',
    cropId: 'maize',
    name: 'Fall Armyworm (FAW)',
    localRecognition: 'Whorl caterpillar + sawdust frass',
    symptomAreas: ['chewed_holes', 'stem_wilt'],
    severity: 'Critical',
    triggerWeather: 'Dry spells in early vegetative stage (Kosi & Begusarai belt)',
    visualCheck: 'Window-pane scraping on young leaves, ragged holes in the whorl, wet sawdust-like frass, caterpillar with inverted "Y" on head.',
    immediateActions: [
      'Apply dry sand + lime (9:1) or wood ash directly into young plant whorls in very early stage.',
      'Crush egg masses on underside of leaves during evening rounds.',
      'Direct spray nozzle strictly into the central leaf funnel (whorl).',
    ],
    recommendedInput: {
      product: 'Emamectin Benzoate 5% SG or Spinetoram 11.7% SC',
      dosePerLiterWater: '0.4 g Emamectin per liter water',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 460,
      organicAlternative: 'Metarhizium rileyi or Bt (Bacillus thuringiensis) 2 g/L into whorls.',
    },
    safetyNote: 'Spraying in late evening gives best kill because larvae feed at dusk/night.',
  },
  {
    id: 'maize-blight',
    cropId: 'maize',
    name: 'Turcicum Leaf Blight',
    localRecognition: 'Cigar-shaped grey-green lesions',
    symptomAreas: ['leaf_spots'],
    severity: 'Moderate',
    triggerWeather: 'High humidity and dew during tasseling',
    visualCheck: 'Long boat-shaped (2.5–15 cm) greyish-green lesions starting on lower leaves and moving upward.',
    immediateActions: [
      'Strip heavily blighted bottom 1–2 leaves if crop is dense.',
      'Ensure balanced potash nutrition so upper cob leaves stay green.',
    ],
    recommendedInput: {
      product: 'Mancozeb 75% WP or Azoxystrobin + Tebuconazole',
      dosePerLiterWater: '2.5 g Mancozeb per liter water',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 310,
      organicAlternative: 'Trichoderma viride foliar spray 4 g/L at early spotting.',
    },
    safetyNote: 'Protect the ear-leaf and leaves above it—they produce 75% of cob grain weight.',
  },
  {
    id: 'potato-late-blight',
    cropId: 'potato',
    name: 'Potato Late Blight (Pachheti Jhulsa)',
    localRecognition: 'Black water-soaked spots + white underside ring',
    symptomAreas: ['leaf_spots', 'stem_wilt'],
    severity: 'Critical',
    triggerWeather: 'Cold cloudy fog (10–18°C), high humidity in Dec–Jan',
    visualCheck: 'Dark brown/black water-soaked patches on leaf tips/margins with white cottony fungal growth on the underside in early morning; strong foul odor.',
    immediateActions: [
      'Act within 24 hours—Late Blight can wipe out an entire Nalanda/Patna potato plot in 4 days.',
      'Stop irrigation immediately during foggy outbreaks.',
      'Earth-up ridges well so spores do not wash down onto tubers.',
    ],
    recommendedInput: {
      product: 'Cymoxanil 8% + Mancozeb 64% WP (Curzate M8) or Metalaxyl + Mancozeb',
      dosePerLiterWater: '2.5 g per liter water (500 g/acre)',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 550,
      organicAlternative: 'Preventive Copper Oxychloride 2.5 g/L before fog sets in.',
    },
    safetyNote: 'If infection is severe, cut haulms 10 days before harvest to prevent tuber rot in cold storage.',
  },
  {
    id: 'potato-early-blight',
    cropId: 'potato',
    name: 'Potato Early Blight',
    localRecognition: 'Target-board concentric brown rings',
    symptomAreas: ['leaf_spots'],
    severity: 'Moderate',
    triggerWeather: 'Alternating dry & humid days, nutrient stress',
    visualCheck: 'Small dark brown spots with concentric rings (like a target board) mainly on older lower leaves.',
    immediateActions: [
      'Check soil moisture—drought-stressed plants catch Early Blight faster.',
      'Remove yellowing lower debris after harvest.',
    ],
    recommendedInput: {
      product: 'Mancozeb 75% WP or Chlorothalonil 75% WP',
      dosePerLiterWater: '2.0 g per liter water',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 280,
      organicAlternative: 'Neem oil 3 ml/L + balanced NPK foliar feed.',
    },
    safetyNote: 'Do not confuse with Late Blight—Early Blight has dry concentric rings and no white underside fuzz.',
  },
  {
    id: 'litchi-fruit-borer',
    cropId: 'litchi',
    name: 'Litchi Fruit & Shoot Borer',
    localRecognition: 'Tiny hole near fruit stalk + dropping',
    symptomAreas: ['fruit_pod_rot', 'chewed_holes'],
    severity: 'Critical',
    triggerWeather: 'Warm humid nights from clove-size fruit stage in April',
    visualCheck: 'Pinhead brown spot or frass near the fruit pedicel; larvae tunnel to the seed and cause premature fruit drop.',
    immediateActions: [
      'Collect and bury all fallen bored litchis daily—do not leave them under trees.',
      'Prune crowded dead twigs to improve sunlight penetration.',
      'Apply critical spray at pea-size and clove-size fruit stages.',
    ],
    recommendedInput: {
      product: 'Thiacloprid 21.7% SC or Novaluron 10% EC',
      dosePerLiterWater: '0.5 ml Thiacloprid or 1 ml Novaluron per liter',
      waterLitersPerAcre: 350,
      estimatedCostPerAcreInr: 820,
      organicAlternative: 'Neem oil 3 ml/L + paper bagging of premium panicles where practical.',
    },
    safetyNote: 'Strictly stop chemical sprays at least 15 days before harvest.',
  },
  {
    id: 'litchi-mite',
    cropId: 'litchi',
    name: 'Litchi Erinose Mite',
    localRecognition: 'Velvety brown leaf curl / blister',
    symptomAreas: ['yellowing_curl', 'white_powder'],
    severity: 'High',
    triggerWeather: 'New flush emergence post-harvest & spring',
    visualCheck: 'Leaves curl upward with thick velvety chocolate-brown felt on the underside; stunts new shoots.',
    immediateActions: [
      'Prune and burn badly curled velvety shoots right after harvest.',
      'Target sprays onto fresh tender flushes when mites migrate.',
    ],
    recommendedInput: {
      product: 'Propargite 57% EC or Spiromesifen 22.9% SC',
      dosePerLiterWater: '1.5 ml Propargite per liter water',
      waterLitersPerAcre: 300,
      estimatedCostPerAcreInr: 540,
      organicAlternative: 'Wettable Sulfur 80% WDG at 2.5 g/L on new flush (avoid when >38°C).',
    },
    safetyNote: 'Do not spray sulfur during peak May afternoon heat above 38°C or leaves may scorch.',
  },
  {
    id: 'lentil-wilt',
    cropId: 'lentil',
    name: 'Lentil Fusarium Wilt',
    localRecognition: 'Patchy sudden plant drying (Ukhta)',
    symptomAreas: ['stem_wilt', 'yellowing_curl'],
    severity: 'High',
    triggerWeather: 'Warm dry soil in Mokama Taal / Bhagalpur belt',
    visualCheck: 'Upper leaves droop and turn yellow-brown; split the taproot lengthwise to see dark brown streaks inside.',
    immediateActions: [
      'Uproot wilted plants carefully—fungus lives in soil for years.',
      'Avoid deep flood irrigation; light sprinkler/surface moistening only if needed.',
      'For next season, always treat seed with Trichoderma + Carbendazim before sowing.',
    ],
    recommendedInput: {
      product: 'Carbendazim 12% + Mancozeb 63% WP (spot drench at root zone)',
      dosePerLiterWater: '2 g per liter water (root-zone drench around healthy margin)',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 360,
      organicAlternative: 'Trichoderma viride 2 kg mixed in 50 kg well-rotted FYM applied near moist rows.',
    },
    safetyNote: 'Foliar spray does not cure soil wilt—root-zone drenching stops spread to neighboring plants.',
  },
  {
    id: 'lentil-pod-borer',
    cropId: 'lentil',
    name: 'Gram / Lentil Pod Borer',
    localRecognition: 'Green caterpillar eating seeds out of pods',
    symptomAreas: ['fruit_pod_rot', 'chewed_holes'],
    severity: 'High',
    triggerWeather: 'Warm sunny February days during podding',
    visualCheck: 'Round clean holes bored into young Masoor pods with green/brown caterpillars feeding with half body outside.',
    immediateActions: [
      'Place 10–12 T-shaped wooden bird perches per acre so drongos & mynas eat larvae.',
      'Spray when 1 larva per meter row is spotted at early podding.',
    ],
    recommendedInput: {
      product: 'Emamectin Benzoate 5% SG or Indoxacarb 14.5% SC',
      dosePerLiterWater: '0.4 g Emamectin per liter water',
      waterLitersPerAcre: 180,
      estimatedCostPerAcreInr: 410,
      organicAlternative: 'HaNPV (250 LE/ha) or Neem seed extract 5% at early instar.',
    },
    safetyNote: 'Avoid spraying at peak morning bee foraging; spray after 4 PM.',
  },
  {
    id: 'mustard-aphid',
    cropId: 'mustard',
    name: 'Mustard Aphid (Chepa / Mahu)',
    localRecognition: 'Dense sticky colonies coating flower stalks',
    symptomAreas: ['yellowing_curl', 'fruit_pod_rot'],
    severity: 'Critical',
    triggerWeather: 'Cloudy cool Jan–Feb weather during flowering',
    visualCheck: 'Thousands of tiny green/grey aphids clustered on tender mustard shoots and flower racemes; pods shrivel.',
    immediateActions: [
      'Pluck and destroy the first 1–2 heavily infested border shoots manually.',
      'Spray only when 20–25 aphids appear on top 10 cm central shoot of 30% plants.',
      'Always spray after 4:30 PM when mustard honeybees return to hives.',
    ],
    recommendedInput: {
      product: 'Thiamethoxam 25% WG or Acetamiprid 20% SP',
      dosePerLiterWater: '0.25 g Thiamethoxam per liter water',
      waterLitersPerAcre: 180,
      estimatedCostPerAcreInr: 230,
      organicAlternative: 'Neem oil 3 ml/L + soapnut/mild sticker for non-bee-toxic control.',
    },
    safetyNote: 'Mustard relies on bees for 20%+ pollination—never spray systemic insecticides during morning bloom.',
  },
  {
    id: 'mustard-alternaria',
    cropId: 'mustard',
    name: 'Alternaria Blight of Mustard',
    localRecognition: 'Dark circular rings on leaves and pods',
    symptomAreas: ['leaf_spots', 'fruit_pod_rot'],
    severity: 'High',
    triggerWeather: 'Winter rain + humid fog during pod formation',
    visualCheck: 'Dark brown to black concentric-ring spots on lower leaves, later moving onto stems and pods causing premature shattering.',
    immediateActions: [
      'Remove dense weed canopy between rows to improve airflow.',
      'Spray promptly if spots begin moving from lower leaves to upper pod-bearing branches.',
    ],
    recommendedInput: {
      product: 'Iprodione 50% WP or Mancozeb 75% WP',
      dosePerLiterWater: '2 g Mancozeb per liter water',
      waterLitersPerAcre: 200,
      estimatedCostPerAcreInr: 300,
      organicAlternative: 'Garlic-neem botanical extract spray at early spotting.',
    },
    safetyNote: 'Alternate fungicides if a second spray is needed after 12 days.',
  },
];

export interface FertilizerPreset {
  id: string;
  cropId: BiharCropId;
  stageLabel: string;
  ureaKgPerAcre: number;
  dapKgPerAcre: number;
  mopKgPerAcre: number;
  zincKgPerAcre: number;
  note: string;
}

export const BIHAR_FERTILIZER_PRESETS: FertilizerPreset[] = [
  {
    id: 'paddy-basal',
    cropId: 'paddy',
    stageLabel: 'Paddy — Basal (Before Transplanting)',
    ureaKgPerAcre: 22,
    dapKgPerAcre: 45,
    mopKgPerAcre: 20,
    zincKgPerAcre: 10,
    note: 'Mix Zinc Sulphate separately from DAP; apply in puddled soil.',
  },
  {
    id: 'paddy-topdress',
    cropId: 'paddy',
    stageLabel: 'Paddy — Top Dressing (25–30 DAT)',
    ureaKgPerAcre: 30,
    dapKgPerAcre: 0,
    mopKgPerAcre: 0,
    zincKgPerAcre: 0,
    note: 'Drain excess water before broadcasting Urea, re-irrigate after 24 hrs.',
  },
  {
    id: 'wheat-basal',
    cropId: 'wheat',
    stageLabel: 'Wheat — Basal (At Sowing)',
    ureaKgPerAcre: 20,
    dapKgPerAcre: 52,
    mopKgPerAcre: 27,
    zincKgPerAcre: 0,
    note: 'Place DAP and Potash in seed furrow for strong root establishment.',
  },
  {
    id: 'wheat-cri',
    cropId: 'wheat',
    stageLabel: 'Wheat — First Irrigation Top Dress (21 Days)',
    ureaKgPerAcre: 35,
    dapKgPerAcre: 0,
    mopKgPerAcre: 0,
    zincKgPerAcre: 0,
    note: 'Apply right after Crown Root Initiation irrigation while soil is moist.',
  },
  {
    id: 'maize-rabi',
    cropId: 'maize',
    stageLabel: 'Rabi Maize — Knee-High Side Dress (30 Days)',
    ureaKgPerAcre: 40,
    dapKgPerAcre: 0,
    mopKgPerAcre: 15,
    zincKgPerAcre: 0,
    note: 'Side-dress along rows before earthing-up and second irrigation.',
  },
  {
    id: 'potato-basal',
    cropId: 'potato',
    stageLabel: 'Potato — Basal Furrow Dose',
    ureaKgPerAcre: 35,
    dapKgPerAcre: 65,
    mopKgPerAcre: 45,
    zincKgPerAcre: 0,
    note: 'Potash is vital in Bihar potato belts for tuber size and cold-storage life.',
  },
  {
    id: 'mustard-basal',
    cropId: 'mustard',
    stageLabel: 'Mustard — Basal + Sulphur Note',
    ureaKgPerAcre: 20,
    dapKgPerAcre: 35,
    mopKgPerAcre: 15,
    zincKgPerAcre: 0,
    note: 'Add 8 kg Bentonite Sulphur/acre for higher oil content in mustard.',
  },
];

export function convertToAcres(value: number, unit: LandUnit): number {
  const safeVal = Number.isFinite(value) && value > 0 ? value : 0;
  const cfg = BIHAR_LAND_UNITS.find((u) => u.id === unit) ?? BIHAR_LAND_UNITS[0];
  return safeVal * cfg.acresPerUnit;
}

export function formatPlotLabel(value: number, unit: LandUnit): string {
  const cfg = BIHAR_LAND_UNITS.find((u) => u.id === unit) ?? BIHAR_LAND_UNITS[0];
  return `${value} ${cfg.shortLabel}`;
}
