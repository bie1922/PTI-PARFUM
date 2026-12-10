/**
 * PTI PARFUM — PRODUCT, SCENT PROFILE & REVIEW DATA ARCHIVE (v7)
 * Dilengkapi data Scent Profile (1-5) & Olfactory Pyramid Detail untuk visualisasi IA.
 */

const PTI_PRODUCTS = [
  {
    id: 'pti-01',
    name: 'PTI 01 — Root Access Oud',
    category: 'Woody',
    occasion: 'Formal & Evening',
    price: 485000,
    volume: '100 ml',
    concentration: 'Extrait de Parfum (32%)',
    rating: 4.9,
    reviewsCount: 128,
    featured: true,
    shortDesc: 'Kombinasi agathis oud hangat, cedarwood Atlas, dan sentuhan amber gelap yang berwibawa.',
    fullDesc: 'Dirancang sebagai mahakarya utama PTI. Root Access Oud membuka kesan pertama dengan kehangatan rempah halus yang bertransisi menuju inti kayu cedar dan agarwood matang, meninggalkan jejak smoky-amber yang tenang dan berkelas.',
    notes: {
      top: 'Bergamot Hitam, Pink Pepper',
      middle: 'Atlas Cedarwood, Agarwood (Oud)',
      base: 'Dark Amber, Vetiver, Musk'
    },
    pyramidDetails: {
      top: { time: '0 – 25 Menit', desc: 'Ledakan bergamot hitam yang tajam berpadu lada merah muda memberikan kesan pertama yang berwibawa.' },
      middle: { time: '30 Menit – 4 Jam', desc: 'Jantung kayu cedar Atlas dan agarwood (oud) yang hangat membangun karakter maskulin-intelektual.' },
      base: { time: '4 – 14 Jam (Dry-Down)', desc: 'Resin amber gelap, akar wangi vetiver, dan musk menyatu intim pada kulit.' }
    },
    scentProfile: { freshness: 2, warmth: 5, sweetness: 3, longevity: 5, sillage: 4 },
    longevity: '12 – 14 Jam',
    sillage: 'Moderate to Strong',
    image: './assets/images/pti-01.jpg'
  },
  {
    id: 'pti-02',
    name: 'PTI 02 — Cloud Mist Bergamot',
    category: 'Fresh',
    occasion: 'Daily Casual',
    price: 425000,
    volume: '100 ml',
    concentration: 'Extrait de Parfum (28%)',
    rating: 4.8,
    reviewsCount: 96,
    featured: true,
    shortDesc: 'Kesegaran citrus Calabria, green tea, dan white neroli yang jernih seperti udara pagi.',
    fullDesc: 'Aroma bersih dan menyegarkan bagi Anda yang mengutamakan kejernihan pikiran sepanjang hari. Perpaduan jeruk bergamot segar, daun teh hijau, dan sentuhan mineral ringan menghadirkan kesan rapi dan modern.',
    notes: {
      top: 'Calabrian Bergamot, Mandarin Leaf',
      middle: 'Green Tea, White Neroli',
      base: 'Clean White Musk, Driftwood'
    },
    pyramidDetails: {
      top: { time: '0 – 30 Menit', desc: 'Kesegaran sitrus Calabria dan daun mandarin yang langsung membangkitkan energi pagi.' },
      middle: { time: '30 Menit – 3 Jam', desc: 'Ekstrak daun teh hijau dan bunga neroli putih menghadirkan ketenangan fokus yang jernih.' },
      base: { time: '3 – 10 Jam (Dry-Down)', desc: 'White musk bersih dan kayu apung lembut menjaga kesegaran sepanjang aktivitas.' }
    },
    scentProfile: { freshness: 5, warmth: 2, sweetness: 2, longevity: 4, sillage: 3 },
    longevity: '8 – 10 Jam',
    sillage: 'Moderate',
    image: './assets/images/pti-02.jpg'
  },
  {
    id: 'pti-03',
    name: 'PTI 03 — Midnight Compiler',
    category: 'Leather',
    occasion: 'Formal & Evening',
    price: 510000,
    volume: '100 ml',
    concentration: 'Extrait de Parfum (34%)',
    rating: 4.9,
    reviewsCount: 112,
    featured: true,
    shortDesc: 'Karakter suede leather halus berpadu iris florentina dan tonka bean untuk malam yang intens.',
    fullDesc: 'Terinspirasi dari fokus mendalam di malam hari. Midnight Compiler menyatukan kelembutan kulit suede Italia dengan aroma iris yang powdery serta kehangatan kacang tonka, menciptakan aura misterius dan eksklusif.',
    notes: {
      top: 'Cardamom, Violet Leaf',
      middle: 'Tuscan Suede Leather, Iris',
      base: 'Roasted Tonka Bean, Benzoin'
    },
    pyramidDetails: {
      top: { time: '0 – 20 Menit', desc: 'Kapulaga aromatik dan daun violet menciptakan pembukaan yang misterius dan modern.' },
      middle: { time: '30 Menit – 5 Jam', desc: 'Kulit suede Tuscan berpadu bunga iris memberikan tekstur lembut nan mewah.' },
      base: { time: '5 – 15 Jam (Dry-Down)', desc: 'Kacang tonka panggang dan benzoin meninggalkan jejak hangat berkarisma.' }
    },
    scentProfile: { freshness: 2, warmth: 5, sweetness: 4, longevity: 5, sillage: 5 },
    longevity: '12 – 15 Jam',
    sillage: 'Strong',
    image: './assets/images/pti-03.jpg'
  },
  {
    id: 'pti-04',
    name: 'PTI 04 — Crimson Kernel Spice',
    category: 'Spicy',
    occasion: 'Deep Work',
    price: 465000,
    volume: '100 ml',
    concentration: 'Extrait de Parfum (30%)',
    rating: 4.7,
    reviewsCount: 74,
    featured: false,
    shortDesc: 'Ledakan elegan saffron, kayu manis Ceylon, dan pala hangat yang memancarkan energi.',
    fullDesc: 'Komposisi rempah aristokrat yang seimbang—tidak menusuk, namun penuh karakter. Saffron mewah berpadu dengan kayu manis hangat dan dasar resin labdanum yang memikat di ruangan ber-AC maupun acara malam.',
    notes: {
      top: 'Saffron, Blood Orange',
      middle: 'Ceylon Cinnamon, Nutmeg',
      base: 'Labdanum, Patchouli, Vanilla Bean'
    },
    pyramidDetails: {
      top: { time: '0 – 25 Menit', desc: 'Saffron eksotis dan jeruk merah memberikan percikan energi yang fokus.' },
      middle: { time: '30 Menit – 4 Jam', desc: 'Kayu manis Ceylon dan pala menghadirkan kehangatan produktif di ruang ber-AC.' },
      base: { time: '4 – 12 Jam (Dry-Down)', desc: 'Resin labdanum, nilam, dan vanilla bean menyeimbangkan manis dan rempah.' }
    },
    scentProfile: { freshness: 2, warmth: 5, sweetness: 4, longevity: 4, sillage: 4 },
    longevity: '10 – 12 Jam',
    sillage: 'Moderate to Strong',
    image: './assets/images/pti-04.jpg'
  },
  {
    id: 'pti-05',
    name: 'PTI 05 — Velvet Syntax',
    category: 'Soft',
    occasion: 'Deep Work',
    price: 440000,
    volume: '100 ml',
    concentration: 'Extrait de Parfum (28%)',
    rating: 4.9,
    reviewsCount: 105,
    featured: false,
    shortDesc: 'Kelembutan cashmere wood, vanilla Madagascar, dan white pear yang menenangkan.',
    fullDesc: 'Diciptakan sebagai aroma skin-scent mewah yang intim dan menenangkan. Velvet Syntax membalut kulit dengan kelembutan cashmere, sedikit manis alami dari pir putih, dan sentuhan vanilla yang halus.',
    notes: {
      top: 'White Pear, Ambrette Seed',
      middle: 'Cashmere Wood, Jasmine Petals',
      base: 'Madagascar Vanilla, Silk Musk'
    },
    pyramidDetails: {
      top: { time: '0 – 30 Menit', desc: 'Pir putih segar dan biji ambrette membuka aroma lembut yang ramah dan menenangkan.' },
      middle: { time: '30 Menit – 4 Jam', desc: 'Kayu cashmere dan kelopak melati menciptakan kenyamanan personal saat bekerja.' },
      base: { time: '4 – 11 Jam (Dry-Down)', desc: 'Vanilla Madagascar halus dan silk musk melekat lembut seperti pakaian sutra.' }
    },
    scentProfile: { freshness: 3, warmth: 4, sweetness: 4, longevity: 4, sillage: 2 },
    longevity: '9 – 11 Jam',
    sillage: 'Intimate to Moderate',
    image: './assets/images/pti-05.jpg'
  },
  {
    id: 'pti-06',
    name: 'PTI 06 — Emerald Protocol',
    category: 'Fresh',
    occasion: 'Daily Casual',
    price: 455000,
    volume: '100 ml',
    concentration: 'Extrait de Parfum (30%)',
    rating: 4.8,
    reviewsCount: 89,
    featured: false,
    shortDesc: 'Perpaduan aromatik cypress, petitgrain, dan oakmoss yang segar serta maskulin-unisex.',
    fullDesc: 'Menangkap esensi hutan zamrud setelah hujan. Emerald Protocol menghadirkan kesegaran daun cypress dan petitgrain yang tajam namun elegan, ditopang oleh oakmoss klasik yang berwibawa.',
    notes: {
      top: 'Petitgrain, Crushed Mint Leaf',
      middle: 'Mediterranean Cypress, Sage',
      base: 'Oakmoss, Sandalwood'
    },
    pyramidDetails: {
      top: { time: '0 – 30 Menit', desc: 'Daun mint segar dan petitgrain menghadirkan sensasi sejuk hutan setelah hujan.' },
      middle: { time: '30 Menit – 4 Jam', desc: 'Cypress Mediterania dan sage memberikan karakter hijau aromatik yang tegas.' },
      base: { time: '4 – 12 Jam (Dry-Down)', desc: 'Lumut oakmoss dan kayu cendana menutup dengan kesan elegan dan berkelas.' }
    },
    scentProfile: { freshness: 5, warmth: 3, sweetness: 1, longevity: 4, sillage: 3 },
    longevity: '10 – 12 Jam',
    sillage: 'Moderate',
    image: './assets/images/pti-06.jpg'
  }
];

const PTI_REVIEWS = [
  {
    name: 'Raka Pratama (Ilustrasi Pengguna)',
    role: 'Software Architect',
    variant: 'PTI 01 — Root Access Oud',
    rating: 5,
    comment: 'Aroma oud dan cedarwood-nya terasa sangat rapi dan dewasa. Dipakai dari pagi sampai lembur malam pun dry-down-nya tetap elegan dan tidak bikin pusing.'
  },
  {
    name: 'Nadia Kusuma (Ilustrasi Pengguna)',
    role: 'UI/UX Lead Designer',
    variant: 'PTI 05 — Velvet Syntax',
    rating: 5,
    comment: 'Velvet Syntax punya karakter lembut yang mewah. Fitur filter konteks pemakaian dan tabel perbandingannya memudahkan saya memilih parfum untuk kerja.'
  },
  {
    name: 'Dimas Mahendra (Ilustrasi Pengguna)',
    role: 'Product Manager',
    variant: 'PTI 02 — Cloud Mist Bergamot',
    rating: 5,
    comment: 'Untuk aktivitas mobile dan meeting seharian, Cloud Mist Bergamot selalu jadi andalan. Segarnya jernih, bersih, dan ketahanannya jauh di atas ekspektasi.'
  }
];
