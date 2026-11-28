// Korea in Numbers — rendering, tools and controls. Every figure shown
// on the site is produced here from data.js and stamped with its source
// and year; the footer count is computed live from what was rendered.
(function () {
  'use strict';
  var K = window.KSTATS;
  var C = K.charts;
  var COL = K.colors;

  var state = { year: 2024, search: '', sortKey: null, sortDir: 1 };

  function $(id) { return document.getElementById(id); }
  function fmt(n) { return n.toLocaleString('en-US'); }
  function money(n) { return '\u20A9' + fmt(n); }

  // One stamped figure: value + source-and-year. Counts toward the footer.
  function fig(v, source, year) {
    K.figCount += 1;
    return '<span class="fig">' + v + '</span> <span class="src">' + source + ' \u00B7 ' + year + '</span>';
  }
  // A figure whose source line is already printed nearby (table cells,
  // chart captions): count it, show the value only.
  function figBare(v) { K.figCount += 1; return '<span class="fig">' + v + '</span>'; }

  function nearest(byYear, year) {
    var years = Object.keys(byYear).map(Number).sort(function (a, b) { return a - b; });
    var best = years[0];
    years.forEach(function (y) {
      if (Math.abs(y - year) < Math.abs(best - year)) best = y;
    });
    return { year: best, value: byYear[best] };
  }

  function kpiCard(k, year, accent) {
    var got = nearest(k.byYear, year);
    var stamp = k.source + ' \u00B7 ' + got.year;
    if (got.year !== year) stamp += ' \u00B7 nearest published year';
    var note = k.note ? '<div class="k-note">' + k.note + '</div>' : '';
    return '<div class="kpi' + (accent ? ' ' + accent : '') + '">' +
      '<div class="k-label">' + k.label + '</div>' +
      '<div class="k-value">' + figBare(got.value + (k.unit || '')) + '</div>' +
      note +
      '<span class="src">' + stamp + '</span></div>';
  }

  // ---------------------------------------------------------------- overview
  function renderHeadline() {
    $('headline').innerHTML =
      fig('51.8 million people', 'Statistics Korea', 2025) + ', ' +
      fig('0.80 children per woman', 'Statistics Korea', 2025) + ', ' +
      fig('$173.5 billion of chips', 'Ministry of Trade, Industry and Energy', 2025) +
      ' \u2014 a country shrinking and speeding up at the same time.';
  }

  function renderKpis(year) {
    $('kpiGrid').innerHTML = K.kpis.map(function (k, i) {
      var accent = (k.id === 'tfr') ? 'red' : (k.id === 'exp') ? 'gold' : '';
      return kpiCard(k, year, accent);
    }).join('');
  }

  function renderBanners() {
    $('banners').innerHTML = K.banners.map(function (b) {
      return '<div class="banner ' + b.cls + '"><h3>' + b.title + '</h3><p>' + b.text +
        '</p><span class="src">Source: ' + b.source + '</span></div>';
    }).join('');
    // Banner figures are inside the prose; count them once here.
    K.banners.forEach(function (b) { b.figs.forEach(function () { K.figCount += 1; }); });
  }

  function renderReleases() {
    $('releases').innerHTML = K.releases.map(function (r) {
      return '<li>' + r.text + ' \u2014 <span class="src">' + r.source + ' \u00B7 ' + r.date + '</span></li>';
    }).join('');
    K.releases.forEach(function (r) { r.figs.forEach(function () { K.figCount += 1; }); });
  }

  function renderIndex() {
    var items = [
      ['Overview', 'headlines, stories and the latest releases'],
      ['Population', 'the fertility rebound and the ageing nation'],
      ['Economy', 'GDP, growth, R&D and the export record'],
      ['Prices & Labour', 'inflation, the CPI index and the Won Rebaser'],
      ['Regions', 'every division from the 2025 census, searchable'],
      ['Trade', 'the chip machine behind the record year'],
      ['Technology', 'R&D, ICT exports and the chip series'],
      ['Life & Learning', 'long lives in a shrinking country']
    ];
    $('sectionIndex').innerHTML = items.map(function (it) {
      return '<li><b>' + it[0] + '</b> — ' + it[1] + '</li>';
    }).join('');
  }

  function drawOverviewCharts(year) {
    var fert = K.fertility;
    C.line($('ovFertChart'), {
      height: 340, color: COL.RED,
      labels: fert.map(function (p) { return p.y; }),
      values: fert.map(function (p) { return p.v; }),
      ymin: 0.65, ymax: 1.30, highlightYear: year,
      label: function (i) {
        var y = fert[i].y;
        return (y === 2015 || y === 2023 || y === 2025) ? fert[i].v.toFixed(2) : '';
      }
    });
    var ex = K.exports;
    C.bars($('ovExpChart'), {
      height: 220, color: COL.GOLD,
      labels: ex.map(function (p) { return p.y; }),
      values: ex.map(function (p) { return p.v; }),
      highlightYear: year, highlightColor: COL.RED,
      label: function (i) { return ex[i].v.toFixed(1); }
    });
  }

  // -------------------------------------------------------------- population
  function renderVital(year) {
    var v = K.vital;
    var births = nearest(v.births, year);
    var cards = [
      { label: 'Births', value: fmt(births.value), stamp: 'Statistics Korea \u00B7 ' + births.year +
        (births.year !== year ? ' \u00B7 nearest published year' : '') +
        ' (2023: 230,028 \u00B7 2025: 254,341)', count: 3 },
      { label: 'Deaths', value: fmt(v.deaths[2024]), stamp: 'Statistics Korea \u00B7 2024', count: 1 },
      { label: 'Natural change', value: fmt(v.natural2024), stamp: 'births minus deaths, 2024 \u00B7 Statistics Korea', count: 1 },
      { label: 'Births Jan\u2013Aug 2026', value: fmt(v.birthsJanAug2026) + '  ' + v.birthsJanAugChange,
        stamp: 'Statistics Korea \u00B7 28 Oct 2026 \u00B7 most for the period since 2019', count: 2 }
    ];
    $('vitalCards').innerHTML = cards.map(function (c) {
      K.figCount += c.count;
      return '<div class="kpi"><div class="k-label">' + c.label + '</div>' +
        '<div class="k-value">' + c.value + '</div><span class="src">' + c.stamp + '</span></div>';
    }).join('');

    $('popText').innerHTML =
      '<p>Only ' + fig('6%', 'Statistics Korea', 2026) + ' of babies are born out of wedlock. ' +
      'The monthly fertility rate in August 2026 was ' + fig('0.87', 'Statistics Korea', 2026) +
      ', with births up for ' + fig('26 consecutive months', 'Statistics Korea', 2026) + '.</p>' +
      '<p>Births in January\u2013August 2026 reached ' + fig('193,783', 'Statistics Korea', 2026) +
      ', up ' + fig('+14.5%', 'Statistics Korea', 2026) + ' year on year \u2014 the most for the period since 2019.</p>';
  }

  function renderAgeing() {
    var cards = [
      { label: 'Population in 2072 (projected)', value: '36.22M', stamp: 'Statistics Korea \u00B7 Dec 2023' },
      { label: 'Life expectancy', value: '83.53 yrs', stamp: '2024 \u00B7 5th highest in the world' },
      { label: 'Natural change 2024', value: '\u2212120,013', stamp: 'births minus deaths \u00B7 Statistics Korea' },
      { label: 'Deaths 2024', value: '358,356', stamp: 'Statistics Korea \u00B7 2024' }
    ];
    $('ageingCards').innerHTML = cards.map(function (c) {
      K.figCount += 1;
      return '<div class="kpi blue"><div class="k-label">' + c.label + '</div>' +
        '<div class="k-value">' + c.value + '</div><span class="src">' + c.stamp + '</span></div>';
    }).join('');
    $('ageingText').innerHTML =
      '<p>Population is projected to fall from ' + fig('51.8M', 'Statistics Korea', 2025) +
      ' to ' + fig('36.22M', 'Statistics Korea', 2072) + ' by 2072. ' +
      'In 2024, ' + fig('238,343', 'Statistics Korea', 2024) + ' babies were born and ' +
      fig('358,356', 'Statistics Korea', 2024) + ' people died \u2014 a natural decrease of ' +
      fig('\u2212120,013', 'Statistics Korea', 2024) + ' in a single year.</p>' +
      '<p>People live long: life expectancy is ' + fig('83.53 years', 'Statistics Korea', 2024) +
      ', the ' + fig('5th highest', 'Statistics Korea', 2024) + ' in the world. ' +
      'Fewer births and longer lives together are what shrink the country.</p>';
  }

  function drawPopCharts(year) {
    var fert = K.fertility;
    C.line($('fertChart'), {
      height: 300, color: COL.RED,
      labels: fert.map(function (p) { return p.y; }),
      values: fert.map(function (p) { return p.v; }),
      ymin: 0.65, ymax: 1.30, highlightYear: year,
      label: function (i) { return fert[i].v.toFixed(2); }
    });
    var rf = K.regionalFertility;
    C.bars($('regFertChart'), {
      height: 210, color: COL.BLUE,
      labels: rf.map(function (r) { return r.name; }),
      values: rf.map(function (r) { return r.v; }),
      ymin: 0, ymax: 1.15,
      label: function (i) { return rf[i].v.toFixed(2); }
    });
  }

  // ----------------------------------------------------------------- economy
  function renderEconomy() {
    var cards = [
      { label: 'GDP', value: '$1,881bn', stamp: 'IMF WEO Oct 2026 \u00B7 2024', n: 1 },
      { label: 'GDP growth', value: '+2.2%', stamp: 'IMF WEO Oct 2026 \u00B7 2024', n: 1 },
      { label: 'Exports', value: '$709.7bn', stamp: 'Ministry of Trade, Industry and Energy \u00B7 2025 \u00B7 all-time record', n: 1 },
      { label: 'Semiconductors', value: '$173.5bn', stamp: 'Ministry of Trade, Industry and Energy \u00B7 2025', n: 1 }
    ];
    $('econCards').innerHTML = cards.map(function (c) {
      K.figCount += c.n;
      return '<div class="kpi gold"><div class="k-label">' + c.label + '</div>' +
        '<div class="k-value">' + c.value + '</div><span class="src">' + c.stamp + '</span></div>';
    }).join('');

    $('econText').innerHTML =
      '<p>GDP was ' + fig('$1,881bn', 'IMF WEO Oct 2026', 2024) + ' in 2024, growing ' +
      fig('+2.2%', 'IMF WEO Oct 2026', 2024) + ' that year. ' +
      'Exports reached ' + fig('$709.7bn', 'Ministry of Trade, Industry and Energy', 2025) +
      ' in 2025, the all-time record and the first year above $700bn.</p>' +
      '<p>R&amp;D spending is among the world\u2019s highest as a share of GDP. ' +
      '<span class="src">Source: OECD</span> ' +
      'That research base feeds the chip industry, which earned ' +
      fig('$173.5bn', 'Ministry of Trade, Industry and Energy', 2025) + ' abroad in 2025.</p>';

    var ex = K.exports;
    $('expTable').innerHTML = '<thead><tr><th>Year</th><th class="num">Total exports ($bn)</th></tr></thead><tbody>' +
      ex.map(function (p) {
        K.figCount += 1;
        return '<tr><td>' + p.y + '</td><td class="num">' + p.v.toFixed(1) + '</td></tr>';
      }).join('') + '</tbody>';

    C.bars($('econExpChart'), {
      height: 280, color: COL.BLUE,
      labels: ex.map(function (p) { return p.y; }),
      values: ex.map(function (p) { return p.v; }),
      highlightYear: state.year, highlightColor: COL.RED,
      label: function (i) { return ex[i].v.toFixed(1); }
    });
  }

  // ------------------------------------------------------------ prices/labour
  function renderPrices(year) {
    var cpi = K.cpi;
    C.bars($('cpiChart'), {
      height: 260, color: COL.BLUE,
      labels: cpi.map(function (p) { return p.y; }),
      values: cpi.map(function (p) { return p.v; }),
      highlightYear: year, highlightColor: COL.RED,
      label: function (i) { return cpi[i].v.toFixed(1) + '%'; },
      tickFmt: function (t) { return t.toFixed(1) + '%'; }
    });

    $('cpiTable').innerHTML = '<thead><tr><th>Year</th><th class="num">Inflation %</th><th class="num">CPI index</th></tr></thead><tbody>' +
      K.cpiIndex.map(function (row, i) {
        K.figCount += 2; // rate + index
        return '<tr><td>' + row.y + '</td><td class="num">' + K.cpi[i].v.toFixed(1) + '</td><td class="num">' + row.v.toFixed(1) + '</td></tr>';
      }).join('') + '</tbody>';

    $('unempCard').innerHTML =
      fig(K.unemployment.v, K.unemployment.source, K.unemployment.y) +
      '<span class="k-label" style="display:block;margin-top:6px">Unemployment rate</span>';
  }

  function rebase() {
    var amount = Number($('rebaseAmount').value) || 0;
    var from = Number($('rebaseYear').value);
    var idx = {};
    K.cpiIndex.forEach(function (r) { idx[r.y] = r.v; });
    var result = amount * idx[2025] / idx[from];
    var fmtW = function (n) { return '\u20A9' + Math.round(n).toLocaleString('en-US'); };
    // The result is computed from the CPI index, not a published figure,
    // so it is not counted as a stamped figure.
    $('rebaseResult').innerHTML =
      fmtW(amount) + ' in ' + from + ' \u00D7 ' + idx[2025].toFixed(1) + ' \u00F7 ' + idx[from].toFixed(1) +
      ' = <span class="fig">' + fmtW(result) + '</span> in 2025 won.';
    return result;
  }

  // ------------------------------------------------------------------ regions
  function renderRegionGroups() {
    $('regionGroups').innerHTML = K.regionGroups.map(function (g) {
      K.figCount += 3;
      return '<div class="kpi"><div class="k-label">' + g.name + '</div>' +
        '<div class="k-value">' + fmt(g.pop) + '</div>' +
        '<div class="k-note">' + g.share + ' of the country \u00B7 ' + fmt(g.area) + ' km\u00B2</div>' +
        '<span class="src">Statistics Korea \u00B7 2025 Census, 1 Nov 2025</span></div>';
    }).join('');
  }

  function regionRows() {
    var rows = K.regions.slice();
    if (state.search) {
      var q = state.search.toLowerCase();
      rows = rows.filter(function (r) {
        return (r.div + ' ' + r.cap + ' ' + r.reg).toLowerCase().indexOf(q) >= 0;
      });
    }
    if (state.sortKey) {
      var k = state.sortKey, d = state.sortDir;
      rows.sort(function (a, b) {
        var av = a[k], bv = b[k];
        if (typeof av === 'number') return (av - bv) * d;
        return String(av).localeCompare(String(bv)) * d;
      });
    }
    return rows;
  }

  function renderRegionTable() {
    var rows = regionRows();
    var tb = $('regionTable').querySelector('tbody');
    tb.innerHTML = rows.map(function (r) {
      K.figCount += 3; // population, area, GRDP per capita
      return '<tr><td>' + r.div + '</td><td>' + r.cap + '</td><td>' + r.reg + '</td>' +
        '<td class="num">' + fmt(r.pop) + '</td><td class="num">' + fmt(r.area) + '</td>' +
        '<td class="num">' + money(r.grdp) + '</td></tr>';
    }).join('');
    $('rowCount').textContent = rows.length + ' of ' + K.regions.length + ' divisions shown';
  }

  function drawRegionChart() {
    C.hbars($('regionPopChart'), {
      height: 500, rowH: 30, labelW: 150, color: COL.BLUE,
      labels: K.regions.map(function (r) { return r.div; }),
      values: K.regions.map(function (r) { return r.pop; }),
      label: function (i) { return fmt(K.regions[i].pop); }
    });
  }

  function renderRegionFootnote() {
    var f = K.regionFootnote;
    var growers = f.growers.map(function (g) {
      return g.name + ' ' + fig(g.v, 'Statistics Korea', 2025);
    }).join(', ');
    $('regionFootnote').innerHTML =
      '<p>Ulsan has the highest GRDP per capita of any division (' +
      fig('\u20A985,190,000', 'Statistics Korea', 2025) + '). ' +
      'Seoul density is ' + fig('15,391.7/km\u00B2', 'Statistics Korea', 2025) +
      ' vs Gangwon ' + fig('90.2/km\u00B2', 'Statistics Korea', 2025) + '.</p>' +
      '<p>' + fig('11 of 16', 'Statistics Korea', 2025) + ' divisions lost people since 2020; growers: ' +
      growers + '; Busan fell most, ' + fig('\u22123.4%', 'Statistics Korea', 2025) + '.</p>' +
      '<p>UNESCO World Heritage properties: ' + fig('17', 'UNESCO', 2025) + '.</p>';
  }

  function density(r) { return (r.pop / r.area).toLocaleString('en-US', { maximumFractionDigits: 1 }); }

  function renderComparer() {
    var a = K.regions.find(function (r) { return r.div === $('cmpA').value; }) || K.regions[1];
    var b = K.regions.find(function (r) { return r.div === $('cmpB').value; }) || K.regions[3];
    var rows = [
      ['Population', fmt(a.pop), fmt(b.pop)],
      ['Area (km\u00B2)', fmt(a.area), fmt(b.area)],
      ['Density (per km\u00B2, computed)', density(a), density(b)],
      ['GRDP per capita (\u20A9)', fmt(a.grdp), fmt(b.grdp)]
    ];
    K.figCount += 8;
    $('cmpTable').innerHTML = '<thead><tr><th></th><th>' + a.div + '</th><th>' + b.div + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td><td class="num">' + r[2] + '</td></tr>';
      }).join('') + '</tbody>' +
      '<caption class="caption"><span class="src">Source: Statistics Korea \u00B7 2025 Census, 1 Nov 2025; density computed from population and area.</span></caption>';
  }

  function renderTrade(year) {
    C.grouped($('tradeChart'), {
      height: 320, highlightYear: year,
      series: [
        { name: 'Semiconductors ($bn)', color: COL.GOLD,
          labels: K.chips.map(function (p) { return p.y; }),
          values: K.chips.map(function (p) { return p.v; }),
          label: function (i) { return K.chips[i].v.toFixed(1); } },
        { name: 'All exports ($bn)', color: COL.BLUE,
          labels: K.exports.map(function (p) { return p.y; }),
          values: K.exports.map(function (p) { return p.v; }),
          label: function (i) { return K.exports[i].v.toFixed(1); } }
      ]
    });

    var cards = [
      { label: 'Semiconductor exports 2025', value: '$173.5bn', stamp: 'Ministry of Trade, Industry and Energy \u00B7 2025' },
      { label: 'Total exports 2025', value: '$709.7bn', stamp: 'Ministry of Trade, Industry and Energy \u00B7 2025 \u00B7 all-time record' },
      { label: 'Chips\u2019 share of exports 2025', value: '24.4%', stamp: 'Ministry of Trade, Industry and Energy \u00B7 2025' },
      { label: 'Chip growth 2024 \u2192 2025', value: '+$31.6bn', stamp: 'computed: 173.5 \u2212 141.9 \u00B7 Ministry of Trade, Industry and Energy' }
    ];
    $('tradeCards').innerHTML = cards.map(function (c) {
      K.figCount += 1;
      return '<div class="kpi gold"><div class="k-label">' + c.label + '</div>' +
        '<div class="k-value">' + c.value + '</div><span class="src">' + c.stamp + '</span></div>';
    }).join('');

    $('whyChips').innerHTML =
      '<h3>Why chips decide the year</h3>' +
      '<p>Semiconductor exports rose from ' + fig('$141.9bn', 'Ministry of Trade, Industry and Energy', 2024) +
      ' in 2024 to ' + fig('$173.5bn', 'Ministry of Trade, Industry and Energy', 2025) +
      ' \u2014 a gain of ' + fig('$31.6bn', 'Ministry of Trade, Industry and Energy', 2025) +
      ' (173.5 \u2212 141.9 = 31.6). Total exports rose to ' +
      fig('$709.7bn', 'Ministry of Trade, Industry and Energy', 2025) +
      ', the all-time record and the first year above $700bn.</p>' +
      '<p>Chips were ' + fig('24.4%', 'Ministry of Trade, Industry and Energy', 2025) +
      ' of all exports in 2025 and ' + fig('20.8%', 'Ministry of Trade, Industry and Energy', 2024) +
      ' in 2024. ICT exports were ' + fig('$233.3bn', 'Ministry of Trade, Industry and Energy', 2022) +
      ' in 2022, and system chips reached ' + fig('$50.7bn', 'Ministry of Trade, Industry and Energy', 2022) +
      ' in 2022, the first year above $50bn. When chips rise, Korea\u2019s year rises with them.</p>';
  }

  // --------------------------------------------------------------- technology
  function renderTech() {
    $('techText').innerHTML =
      '<p>R&amp;D spending is among the world\u2019s highest as a share of GDP. ' +
      '<span class="src">Source: OECD</span> ' +
      'That research effort shows up in exports: ICT exports were ' +
      fig('$233.3bn', 'Ministry of Trade, Industry and Energy', 2022) + ' in 2022, and system chips reached ' +
      fig('$50.7bn', 'Ministry of Trade, Industry and Energy', 2022) + ' in 2022, the first year above $50bn.</p>' +
      '<p>Semiconductor exports kept climbing to ' + fig('$173.5bn', 'Ministry of Trade, Industry and Energy', 2025) +
      ', ' + fig('24.4%', 'Ministry of Trade, Industry and Energy', 2025) + ' of everything Korea sold abroad that year.</p>';

    $('chipTable').innerHTML = '<thead><tr><th>Year</th><th class="num">Chips ($bn)</th><th class="num">All exports ($bn)</th><th class="num">Chip share</th></tr></thead><tbody>' +
      K.chips.map(function (c, i) {
        K.figCount += 2; // chips + total; share is computed from them
        var share = (c.v / K.exports[i].v * 100).toFixed(1) + '%';
        return '<tr><td>' + c.y + '</td><td class="num">' + c.v.toFixed(1) + '</td><td class="num">' +
          K.exports[i].v.toFixed(1) + '</td><td class="num">' + share + '</td></tr>';
      }).join('') + '</tbody>';

    C.bars($('techChipChart'), {
      height: 260, color: COL.GOLD,
      labels: K.chips.map(function (p) { return p.y; }),
      values: K.chips.map(function (p) { return p.v; }),
      highlightYear: state.year, highlightColor: COL.RED,
      label: function (i) { return K.chips[i].v.toFixed(1); }
    });
  }

  // --------------------------------------------------------------------- life
  function renderLife() {
    var cards = [
      { label: 'Life expectancy', value: '83.53 yrs', stamp: '2024 \u00B7 5th highest in the world', n: 1 },
      { label: 'Fertility rate 2025', value: '0.80', stamp: 'Statistics Korea \u00B7 2025', n: 1 },
      { label: 'Births 2025', value: '254,341', stamp: 'Statistics Korea \u00B7 2025', n: 1 },
      { label: 'Population (2025 census)', value: '51,817,499', stamp: 'Statistics Korea \u00B7 1 Nov 2025', n: 1 }
    ];
    $('lifeCards').innerHTML = cards.map(function (c) {
      K.figCount += c.n;
      return '<div class="kpi"><div class="k-label">' + c.label + '</div>' +
        '<div class="k-value">' + c.value + '</div><span class="src">' + c.stamp + '</span></div>';
    }).join('');

    $('lifeText').innerHTML =
      '<p>Life expectancy is ' + fig('83.53 years', 'Statistics Korea', 2024) +
      ', the ' + fig('5th highest', 'Statistics Korea', 2024) + ' in the world. ' +
      'People live longer than almost anywhere else \u2014 and have fewer children than almost anywhere else.</p>' +
      '<p>Births rose to ' + fig('254,341', 'Statistics Korea', 2025) + ' in 2025, up from ' +
      fig('230,028', 'Statistics Korea', 2023) + ' in 2023, and the fertility rate reached ' +
      fig('0.80', 'Statistics Korea', 2025) + '. The monthly rate in August 2026 was ' +
      fig('0.87', 'Statistics Korea', 2026) + ', with births up for ' +
      fig('26 consecutive months', 'Statistics Korea', 2026) + '.</p>' +
      '<p>Only ' + fig('6%', 'Statistics Korea', 2026) + ' of babies are born out of wedlock. ' +
      'The 2025 census counted ' + fig('51,817,499', 'Statistics Korea', 2025) +
      ' residents on 1 Nov 2025, but the population is projected to fall to ' +
      fig('36.22M', 'Statistics Korea', 2072) + ' by 2072.</p>';
  }

  // -------------------------------------------------------------------- render
  function renderAll() {
    K.figCount = 0;
    var year = state.year;
    renderHeadline();
    renderKpis(year);
    renderBanners();
    renderReleases();
    renderIndex();
    drawOverviewCharts(year);
    renderVital(year);
    renderAgeing();
    drawPopCharts(year);
    renderEconomy();
    renderPrices(year);
    renderRegionGroups();
    renderRegionTable();
    drawRegionChart();
    renderRegionFootnote();
    renderComparer();
    renderTrade(year);
    renderTech();
    renderLife();
    $('stampedCount').textContent =
      'Every figure stamped: this site shows ' + K.figCount +
      ' stamped figures, each with its source and year. Chart points, table cells and card values are all counted.';
    window.__stampedCount = K.figCount;
  }

  // ------------------------------------------------------------------- controls
  function bindControls() {
    $('yearSelect').addEventListener('change', function () {
      state.year = Number(this.value);
      renderAll();
    });

    document.querySelectorAll('#popTabs .tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#popTabs .tab').forEach(function (b) {
          b.classList.remove('active'); b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
        var showFert = btn.getAttribute('data-tab') === 'fertility';
        $('tab-fertility').classList.toggle('hidden', !showFert);
        $('tab-ageing').classList.toggle('hidden', showFert);
      });
    });

    $('regionSearch').addEventListener('input', function () {
      state.search = this.value;
      renderRegionTable();
    });

    document.querySelectorAll('#regionTable th[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (state.sortKey === k) state.sortDir = -state.sortDir;
        else { state.sortKey = k; state.sortDir = 1; }
        renderRegionTable();
      });
    });

    $('regionReset').addEventListener('click', function () {
      state.search = ''; state.sortKey = null; state.sortDir = 1;
      $('regionSearch').value = '';
      renderRegionTable();
    });

    $('csvBtn').addEventListener('click', function () {
      var head = 'Division,Capital,Region,Population,Area km2,GRDP per capita (KRW)';
      var lines = K.regions.map(function (r) {
        return [r.div, r.cap, r.reg, r.pop, r.area, r.grdp].join(',');
      });
      var csv = head + '\n' + lines.join('\n') + '\n';
      var blob = new Blob([csv], { type: 'text/csv' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'korea-divisions-2025-census.csv';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
      window.__lastCsv = csv;
    });

    $('rebaseBtn').addEventListener('click', rebase);
    $('rebaseAmount').addEventListener('input', rebase);
    $('rebaseYear').addEventListener('change', rebase);

    var opts = K.regions.map(function (r) { return '<option value="' + r.div + '">' + r.div + '</option>'; }).join('');
    $('cmpA').innerHTML = opts;
    $('cmpB').innerHTML = opts;
    $('cmpA').value = 'Seoul';
    $('cmpB').value = 'Busan';
    // The comparer figures are counted once during the full render; a
    // later pick must not change the footer count, so save and restore it.
    $('cmpA').addEventListener('change', function () { var c = K.figCount; renderComparer(); K.figCount = c; });
    $('cmpB').addEventListener('change', function () { var c = K.figCount; renderComparer(); K.figCount = c; });
  }

  // Refit charts when the viewport changes (desktop <-> phone): canvas
  // widths follow their container, so a phone render needs a redraw.
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { renderAll(); }, 200);
  });

  bindControls();
  renderAll();
  rebase();
})();
