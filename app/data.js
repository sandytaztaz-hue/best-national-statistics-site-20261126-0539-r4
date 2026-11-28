// K-STATS data — every figure below is a published figure with its source
// and year. Nothing here is invented. Figures are grouped by the section
// that shows them; the renderer stamps each one with source and year.
(function () {
  'use strict';

  var K = window.KSTATS = window.KSTATS || {};
  K.figCount = 0; // stamped figures rendered so far; reset each full render

  // --- Overview KPIs -------------------------------------------------------
  // valueByYear maps a reference year to the published figure for that
  // year. When a year has no published figure the card shows the nearest
  // published year and says so.
  K.kpis = [
    { id: 'pop', label: 'Population', unit: '',
      byYear: { 2024: '51.75M', 2025: '51.82M' },
      nearestNote: '2025 census: 51,817,499 residents',
      source: 'Statistics Korea', year: 2024 },
    { id: 'gdp', label: 'GDP', unit: '',
      byYear: { 2024: '$1,881bn' }, source: 'IMF WEO Oct 2026', year: 2024 },
    { id: 'growth', label: 'GDP growth', unit: '',
      byYear: { 2024: '+2.2%' }, source: 'IMF WEO Oct 2026', year: 2024 },
    { id: 'cpi', label: 'Inflation (CPI)', unit: '',
      byYear: { 2021: '2.5%', 2022: '5.1%', 2023: '3.6%', 2024: '2.3%', 2025: '2.1%' },
      source: 'Statistics Korea', year: 2024 },
    { id: 'unemp', label: 'Unemployment', unit: '',
      byYear: { 2024: '2.8%' }, source: 'Statistics Korea', year: 2024 },
    { id: 'tfr', label: 'Fertility rate', unit: '',
      byYear: { 2021: '0.81', 2022: '0.78', 2023: '0.72', 2024: '0.75', 2025: '0.80' },
      source: 'Statistics Korea', year: 2025 },
    { id: 'life', label: 'Life expectancy', unit: ' yrs',
      byYear: { 2024: '83.53' }, note: '5th highest in the world',
      source: 'Statistics Korea', year: 2024 },
    { id: 'exp', label: 'Exports', unit: '',
      byYear: { 2021: '$644.4bn', 2022: '$683.6bn', 2023: '$631.8bn', 2024: '$683.8bn', 2025: '$709.7bn' },
      note: '2025: all-time record, first above $700bn',
      source: 'Ministry of Trade, Industry and Energy', year: 2025 }
  ];

  // --- Story banners --------------------------------------------------------
  K.banners = [
    { cls: 'red', title: '0.72 → 0.80',
      figs: [
        { v: '0.72', y: 2023, s: 'Statistics Korea' },
        { v: '0.75', y: 2024, s: 'Statistics Korea' },
        { v: '0.80', y: 2025, s: 'Statistics Korea' }
      ],
      text: 'Total fertility rate 0.72 in 2023, the world\u2019s lowest that year, rising to 0.75 in 2024 and 0.80 in 2025 \u2014 the first rise in years. Births rose 26 straight months.',
      source: 'Statistics Korea' },
    { cls: 'blue', title: '51.8M → 36.2M',
      figs: [
        { v: '51.8M', y: 2025, s: 'Statistics Korea' },
        { v: '36.22M', y: 2072, s: 'Statistics Korea' }
      ],
      text: 'Population is projected to fall to 36.22 million by 2072.',
      source: 'Statistics Korea, Dec 2023' },
    { cls: 'gold', title: '24.4% of exports',
      figs: [
        { v: '$141.9bn', y: 2024, s: 'Ministry of Trade, Industry and Energy' },
        { v: '$173.5bn', y: 2025, s: 'Ministry of Trade, Industry and Energy' },
        { v: '24.4%', y: 2025, s: 'Ministry of Trade, Industry and Energy' }
      ],
      text: 'Semiconductors earned $141.9bn in 2024 and $173.5bn in 2025 \u2014 one dollar in four of everything Korea sells abroad in 2025.',
      source: 'Ministry of Trade, Industry and Energy' }
  ];

  // --- Latest releases ------------------------------------------------------
  K.releases = [
    { text: 'Births Jan\u2013Aug 2026: 193,783, +14.5% year on year', source: 'Statistics Korea', date: '28 Oct 2026',
      figs: [{ v: '193,783', y: 2026 }, { v: '+14.5%', y: 2026 }] },
    { text: 'Total fertility rate 2025: 0.80, births 254,341', source: 'Statistics Korea', date: '2025',
      figs: [{ v: '0.80', y: 2025 }, { v: '254,341', y: 2025 }] },
    { text: 'Exports 2025: $709.7bn, all-time record', source: 'Ministry of Trade, Industry and Energy', date: '1 Jan 2026',
      figs: [{ v: '$709.7bn', y: 2025 }] },
    { text: 'OECD Economic Surveys: Korea 2026', source: 'OECD', date: 'July 2026', figs: [] },
    { text: '2025 Census: 51,817,499 residents, 1 Nov 2025', source: 'Statistics Korea', date: '1 Nov 2025',
      figs: [{ v: '51,817,499', y: 2025 }] }
  ];

  // --- Population -----------------------------------------------------------
  K.fertility = [
    { y: 2013, v: 1.19 }, { y: 2014, v: 1.21 }, { y: 2015, v: 1.24 },
    { y: 2016, v: 1.17 }, { y: 2017, v: 1.05 }, { y: 2018, v: 0.98 },
    { y: 2019, v: 0.92 }, { y: 2020, v: 0.84 }, { y: 2021, v: 0.81 },
    { y: 2022, v: 0.78 }, { y: 2023, v: 0.72 }, { y: 2024, v: 0.75 },
    { y: 2025, v: 0.80 }
  ];
  K.fertilitySource = 'Statistics Korea';

  K.regionalFertility = [
    { name: 'Seoul', v: 0.55, note: 'the lowest region' },
    { name: 'Busan', v: 0.66, note: '' },
    { name: 'Jeonnam', v: 0.97, note: 'the highest' },
    { name: 'Sejong', v: 0.97, note: 'the highest' }
  ];

  K.vital = {
    births: { 2023: 230028, 2024: 238343, 2025: 254341 },
    deaths: { 2024: 358356 },
    natural2024: -120013,
    birthsJanAug2026: 193783, birthsJanAugChange: '+14.5%',
    monthlyTfrAug2026: 0.87, monthsRising: 26, outOfWedlock: '6%'
  };

  // --- Economy / Trade -------------------------------------------------------
  K.exports = [
    { y: 2019, v: 542.2 }, { y: 2020, v: 512.4 }, { y: 2021, v: 644.4 },
    { y: 2022, v: 683.6 }, { y: 2023, v: 631.8 }, { y: 2024, v: 683.8 },
    { y: 2025, v: 709.7 }
  ];
  K.chips = [
    { y: 2019, v: 95.2 }, { y: 2020, v: 100.3 }, { y: 2021, v: 128.7 },
    { y: 2022, v: 130.9 }, { y: 2023, v: 99.7 }, { y: 2024, v: 141.9 },
    { y: 2025, v: 173.5 }
  ];
  K.tradeSource = 'Ministry of Trade, Industry and Energy';
  K.tradeSource2 = 'Ministry of Science and ICT, ICT export statistics';
  K.chipShare = { 2024: '20.8%', 2025: '24.4%' };
  K.ictExports2022 = 233.3; // $bn, Ministry of Trade, Industry and Energy
  K.systemChips2022 = 50.7; // $bn, first above $50bn, MOTIE
  K.chipGain = 31.6; // 173.5 - 141.9

  // --- Prices & Labour --------------------------------------------------------
  K.cpi = [
    { y: 2020, v: 0.5 }, { y: 2021, v: 2.5 }, { y: 2022, v: 5.1 },
    { y: 2023, v: 3.6 }, { y: 2024, v: 2.3 }, { y: 2025, v: 2.1 }
  ];
  K.cpiSource = 'Statistics Korea; World Bank';
  // CPI index, 2020 = 100, computed from the published annual rates above.
  K.cpiIndex = [
    { y: 2020, v: 100.0 }, { y: 2021, v: 102.5 }, { y: 2022, v: 107.7 },
    { y: 2023, v: 111.6 }, { y: 2024, v: 114.2 }, { y: 2025, v: 116.6 }
  ];
  K.unemployment = { v: '2.8%', y: 2024, source: 'Statistics Korea' };

  // --- Regions (2025 census, 1 Nov 2025, Statistics Korea) -------------------
  K.regions = [
    { div: 'Gyeonggi', cap: 'Suwon', reg: 'Capital Area', pop: 13967870, area: 10208, grdp: 47000000 },
    { div: 'Seoul', cap: 'Seoul', reg: 'Capital Area', pop: 9315066, area: 605, grdp: 61220000 },
    { div: 'South Gyeongsang', cap: 'Changwon', reg: 'Yeongnam', pop: 3252634, area: 10544, grdp: 46550000 },
    { div: 'Busan', cap: 'Busan', reg: 'Yeongnam', pop: 3235362, area: 772, grdp: 37080000 },
    { div: 'Jeonnam\u2013Gwangju', cap: 'Gwangju', reg: 'Honam', pop: 3210448, area: 12865, grdp: 49440000 },
    { div: 'Incheon', cap: 'Incheon', reg: 'Capital Area', pop: 3093590, area: 1070, grdp: 41190000 },
    { div: 'North Gyeongsang', cap: 'Andong', reg: 'Yeongnam', pop: 2567565, area: 18428, grdp: 52300000 },
    { div: 'Daegu', cap: 'Daegu', reg: 'Yeongnam', pop: 2363643, area: 1500, grdp: 31370000 },
    { div: 'South Chungcheong', cap: 'Hongseong', reg: 'Chungcheong', pop: 2249201, area: 8248, grdp: 67760000 },
    { div: 'Jeonbuk', cap: 'Jeonju', reg: 'Honam', pop: 1752029, area: 8078, grdp: 37980000 },
    { div: 'North Chungcheong', cap: 'Cheongju', reg: 'Chungcheong', pop: 1656520, area: 7407, grdp: 56330000 },
    { div: 'Gangwon', cap: 'Chuncheon', reg: 'Gangwon', pop: 1518938, area: 16831, grdp: 42560000 },
    { div: 'Daejeon', cap: 'Daejeon', reg: 'Chungcheong', pop: 1469299, area: 540, grdp: 38220000 },
    { div: 'Ulsan', cap: 'Ulsan', reg: 'Yeongnam', pop: 1103509, area: 1063, grdp: 85190000 },
    { div: 'Jeju', cap: 'Jeju City', reg: 'Jeju', pop: 669354, area: 1850, grdp: 39910000 },
    { div: 'Sejong', cap: 'Sejong', reg: 'Chungcheong', pop: 392471, area: 465, grdp: 44610000 }
  ];
  K.regionSource = 'Statistics Korea \u00b7 2025 Census, 1 Nov 2025';

  K.regionGroups = [
    { name: 'Capital Area', pop: 26376526, share: '50.9%', area: 11883 },
    { name: 'Yeongnam', pop: 12522713, share: '24.2%', area: 32306 },
    { name: 'Chungcheong', pop: 5767491, share: '11.1%', area: 16660 },
    { name: 'Honam', pop: 4962477, share: '9.6%', area: 20943 },
    { name: 'Gangwon', pop: 1518938, share: '2.9%', area: 16831 },
    { name: 'Jeju', pop: 669354, share: '1.3%', area: 1850 }
  ];

  K.regionFootnote = {
    seoulDensity: '15,391.7', gangwonDensity: '90.2',
    growers: [
      { name: 'Sejong', v: '+10.9%' }, { name: 'Incheon', v: '+5.0%' },
      { name: 'Gyeonggi', v: '+3.4%' }, { name: 'South Chungcheong', v: '+3.3%' },
      { name: 'North Chungcheong', v: '+1.5%' }
    ],
    busanFall: '\u22123.4%', losers: 11, unesco: 17
  };

  // --- Life & Learning --------------------------------------------------------
  K.life = { expectancy: '83.53', year: 2024, rank: '5th highest in the world' };
})();
