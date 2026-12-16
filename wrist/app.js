// Public client. Only synthetic examples ship with this page.
// Documents are read into memory. No telemetry, API key, network upload or automatic storage.
;(() => {
  'use strict'
  const $ = (id) => document.getElementById(id)
  const paths = {
    home: 'M3 10 12 3l9 7v10H3z M9 20v-6h6v6',
    today: 'M4 4h6v7H4z M14 4h6v4h-6z M4 15h6v5H4z M14 12h6v8h-6z',
    train: 'M4 8v8m3-11v14M17 5v14m3-11v8M2 12h2m3 0h10m3 0h2',
    trend: 'M3 3v17h18 M6 15l4-5 4 3 6-8m-5 0h5v5',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 11v5 M12 7.7h.01',
    right: 'm9 5 7 7-7 7',
    left: 'm15 5-7 7 7 7',
    down: 'm6 9 6 6 6-6',
    x: 'm6 6 12 12M18 6 6 18',
    plus: 'M5 12h14M12 5v14',
    heart:
      'M20.6 5.9A5.4 5.4 0 0 0 12 7a5.4 5.4 0 0 0-8.6-1.1C.2 9 2.6 13.6 12 21 21.4 13.6 23.8 9 20.6 5.9Z',
    activity: 'M2 12h5l3-9 4 18 3-9h5',
    moon: 'M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z M17 3v5m-2.5-2.5h5',
    steps:
      'M9 12c-1-2-1.5-6-4-6-2 0-3 3-2 6l1 3 5-1ZM5 18l4-1 1 2c0 3-4 4-5 1zM15 8c1-2 1.5-6 4-6 2 0 3 3 2 6l-1 3-5-1ZM19 14l-4-1-1 2c0 3 4 4 5 1z',
    food: 'M3 12h18M4 12a8 8 0 0 0 16 0 M9 21h6M7 8V5m4 3V3m4 5V5',
    pick: 'M4 6h5l2-3h4l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2 M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    watch:
      'M5 9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM8 6l1-4h6l1 4M8 18l1 4h6l1-4M12 9v3l2 1',
    run: 'M14 4a1.5 1.5 0 1 1 3 0 1.5 1.5 0 1 1-3 0M5 10l3-3 5 1 2 4h5m-7-4-3 6 4 2-1 6M3 19h4l3-5',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
    bulb: 'M9 18v-1.5C9 14 5 13 5 9a7 7 0 1 1 14 0c0 4-4 5-4 7.5V18ZM10 21h4',
    folder: 'M2 5h7l2 3h11v12H2ZM12 11v6m-3-3 3 3 3-3',
    edit: 'M15 5l4 4M4 20l4-1L21 6l-3-3L5 16z',
    cycle: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    calendar: 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
  }
  const icon = (name, size = 20) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.activity}"/></svg>`
  const esc = (x) =>
    String(x ?? '—').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const button = (act, html, cls = '', arg = '', label = '') =>
    `<button type="button" class="${cls}" data-act="${act}" data-arg="${esc(arg)}"${label ? ` aria-label="${esc(label)}"` : ''}>${html}</button>`
  const unit = (v, s) => `${esc(v)}${v === '—' || v == null ? '' : ` <small>${s}</small>`}`
  const hint = (x) => `<p class="hint">${esc(x)}</p>`
  const info = (k, v) => `<div class="kv"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`
  const next = icon('right', 15)
  const opt = (v, title, current) =>
    `<option value="${esc(v)}"${v === current ? ' selected' : ''}>${esc(title)}</option>`
  const dateAdd = (date, delta) =>
    new Date(Date.parse(date + 'T00:00Z') + 86400000 * delta).toISOString().slice(0, 10)
  const shortDate = (d) => Number(d.slice(5, 7)) + '月' + Number(d.slice(8)) + '日'
  const logo = (i, name, clr) => `<span class="label ${clr}">${icon(i, 20)}${esc(name)}</span>`
  const footer = (word, link, arg = '') => button(link, esc(word) + next, 'link', arg)
  const tabs = ['today', 'train', 'trend'],
    labels = ['概览', '训练', '趋势'],
    titles = ['今日概览', '训练记录', '个人趋势']
  const kinds = ['睡眠', '步数', '静息心率', '运动时长'],
    glyphs = ['moon', 'steps', 'heart', 'activity'],
    colors = ['purple', 'green', 'red', 'blue']
  const slots = ['早餐', '午餐', '晚餐', '加餐']
  const E = WristEngine.call
  const modal = $('sheet')
  let mode = 'demo',
    data = E('demo'),
    v,
    key = 0,
    span = 7,
    tab = 0,
    day = data.archive.as_of,
    firstDay
  let stack = [],
    timer,
    teardown = () => {},
    selectedMuscle = '',
    angle = -0.2,
    filter = 'all',
    count = 8,
    dirty = false
  function prep() {
    const a = data.archive
    day = a.as_of
    const dates = [...a.sleep, ...a.daily, ...a.activities].map((r) => r.date || r.start_local.slice(0, 10))
    firstDay = dates.sort().at(0) || day
    selectedMuscle = ''
    filter = 'all'
    count = 8
    key = 0
    span = 7
  }
  function toast(msg) {
    clearTimeout(timer)
    $('toast').hidden = false
    $('toast').textContent = msg
    timer = setTimeout(() => ($('toast').hidden = true), 3200)
  }
  function calc() {
    const archive = { ...data.archive, as_of: day }
    v = E('view', { archive, notes: data.notes, span, key })
  }
  function provider() {
    return mode === 'demo'
      ? '示例数据'
      : { garmin: 'Garmin', apple: 'Apple Watch', local: '本机档案' }[data.archive.provider]
  }
  function render() {
    teardown()
    teardown = () => {}
    calc()
    $('tabs').innerHTML = tabs
      .map(
        (id, i) => `<a href="#${id}" ${tab === i ? 'aria-current="page"' : ''}>${icon(id)}${labels[i]}</a>`,
      )
      .join('')
    $('about').innerHTML = icon('info', 21)
    $('close').innerHTML = icon('x')
    $('back').innerHTML = icon('left')
    $('source').innerHTML =
      `<i class="dot ${mode === 'demo' ? 'sample' : 'local'}"></i>${provider()}${icon('down', 15)}`
    $('privacy').innerHTML =
      icon('lock', 14) + (mode === 'demo' ? '合成示例 · 未连接手表' : '本机查看 · 刷新即清除') + ''
    const date = `<div class="dates">
    <button aria-label="前一天" data-act="step" data-arg="-1" ${day <= firstDay ? 'disabled' : ''}>${icon('left', 17)}</button>
    <label>${esc(v.dayLabel)}<input id="asOf" type="date" min="${firstDay}" max="${data.archive.as_of}" value="${day}" aria-label="选择查看日期"></label>
    <button aria-label="后一天" data-act="step" data-arg="1" ${day >= data.archive.as_of ? 'disabled' : ''}>${icon('right', 17)}</button>
  </div>`
    $('main').innerHTML =
      `<div class="heading"><div><h1>${tab === 0 && day !== data.archive.as_of ? '每日概览' : titles[tab]}</h1>${date}</div>
   ${
     tab === 0
       ? button('food', icon('pick', 19) + (mode === 'demo' ? '体验记餐' : '餐食记录'), 'primary')
       : tab === 2
         ? segments(
             [7, 28, 90].map((x) => x + ' 天'),
             [7, 28, 90].indexOf(span),
             'span',
           )
         : ''
   }</div>` + [overview, workouts, trends][tab]()
    if (tab === 1) mountFigure()
  }
  function goto(i) {
    if (modal.open) modal.close()
    if (tab !== i) history.pushState(null, '', '#' + tabs[i])
    tab = i
    render()
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function route() {
    if (modal.open) modal.close()
    tab = Math.max(0, tabs.indexOf(location.hash.slice(1)))
    render()
    window.scrollTo(0, 0)
  }
  function changeDay(date) {
    if (!date || date > data.archive.as_of || date < firstDay || date === day) return
    day = date
    count = 8
    selectedMuscle = ''
    render()
  }
  function segments(items, selected, act) {
    return `<div class="seg">${items.map((name, i) => `<button type="button" data-act="${act}" data-arg="${i}" aria-pressed="${i === selected}">${esc(name)}</button>`).join('')}</div>`
  }
  function stageBar(n) {
    if (!n.showBar) return hint('睡眠阶段记录不足')
    return `<div class="stage" aria-hidden="true">${n.stages.map((s, i) => (s.fraction > 0 ? `<i class="c${i}" style="flex:${s.fraction}"></i>` : '')).join('')}</div><div class="legend">${n.stages.map((s, i) => `<div><span><i class="dot c${i}"></i>${i === 2 ? 'REM' : esc(s.name)}</span><strong>${esc(s.value).replaceAll(' ', '')}</strong></div>`).join('')}</div>`
  }
  function nightCard() {
    const n = v.night
    const title = n.total
      ? `<span class="big">${Math.floor(Math.round(n.total) / 60)}</span>小时<span class="big">${Math.round(n.total) % 60}</span>分`
      : '<strong class="missing">暂无睡眠记录</strong>'
    return `<button class="card sleep" data-act="night" aria-label="睡眠详情，${esc(n.title)}">
    <div class="night"><div class="row"><span class="label">${icon('moon', 21)}昨夜睡眠</span><span class="more">详情 ${next}</span></div>
     <div class="total">${title}</div><div class="range">${n.total ? esc(n.range) : ''}${n.score !== '—' ? ' <i></i> 评分 ' + esc(n.score) : ''}</div>
     <span class="note">${esc(n.note)}</span>
    </div><div class="sleepData">${stageBar(n)}</div>
  </button>`
  }
  function miniGraphic(id) {
    const bars = E('view', {
      archive: { ...data.archive, as_of: day },
      notes: data.notes,
      key: id,
      span: 7,
    }).trend.bars
    const values = bars.map((b) => b.fraction)
    if (!values.some((n) => n != null)) return '<span class="smallChart dim">暂无记录</span>'
    if (id === 2) {
      const known = values.filter((x) => x != null),
        min = Math.min(...known),
        range = Math.max(0.08, Math.max(...known) - min)
      const y = (x) => 29 - ((x - min) / range) * 23
      return `<svg class="smallChart" viewBox="0 0 112 34" preserveAspectRatio="none" aria-hidden="true">${values.map((n, i) => (n === null ? '' : (i && values[i - 1] != null ? `<path d="M${4 + (i - 1) * 17} ${y(values[i - 1])} L${4 + i * 17} ${y(n)}" stroke="currentColor" stroke-linecap="round" stroke-width="2.4" />` : '') + `<circle cx="${4 + i * 17}" cy="${y(n)}" r="${i === 6 ? 3.4 : 1.55}" fill="currentColor"/>`)).join('')}</svg>`
    }
    return `<span class="smallChart" aria-hidden="true">${values.map((n) => `<i style="height:${n == null ? 0 : Math.max(6, 100 * n)}%"></i>`).join('')}</span>`
  }
  function activityRow(a, compact = false) {
    const line = [
      compact ? a.start : a.day + ' ' + a.start,
      a.sets !== '—' ? a.sets + ' 组' : '',
      a.distance !== '—' ? a.distance : '',
      a.changed ? '已校正' : a.stale ? '待核对' : a.manual ? '器械补录' : a.corrected ? '估算' : '',
    ]
      .filter(Boolean)
      .join(' · ')
    return button(
      'activity',
      `<span class="badge ${a.kind === 'strength' ? 'blue' : 'green'}">${icon(a.kind === 'strength' ? 'train' : a.kind === 'run' ? 'run' : a.kind === 'walk' ? 'steps' : 'activity', 22)}</span><span class="grow"><b>${esc(a.title)}</b><small>${esc(line)}</small></span><span class="duration">${esc(a.duration)}${a.avgHR === '—' ? '' : `<small>平均 ${esc(a.avgHR)} bpm</small>`}</span>${next}`,
      'work',
      a.id,
    )
  }
  function yesterdayCard() {
    const d = v.yesterday
    return `<section class="card daily pad">
    <div class="row">${logo('activity', '昨日活动', 'blue')}${footer(shortDate(d.date), 'day', d.date)}</div>
    <div class="metrics">${[
      [d.steps, '步'],
      [d.rest, 'bpm'],
      [d.minutes, '分钟'],
    ]
      .map(([value, u], i) =>
        button(
          'metric',
          `<span class="caption">${icon(glyphs[i + 1], 16)}${['步数', '静息心率', '运动时长'][i]}</span><strong>${unit(value, u)}</strong>${miniGraphic(i + 1)}`,
          'metric ' + colors[i + 1],
          i + 1,
        ),
      )
      .join('')}</div>
    <div class="row sectionLine"><span>${esc(d.note)}</span>${footer('查看训练', 'go', 1)}</div>
    ${d.activities.length ? activityRow(d.activities[0], true) : button('day', '查看昨日日常' + next, 'empty', d.date)}
    ${d.activities.length > 1 ? footer('另有 ' + (d.activities.length - 1) + ' 次活动', 'day', d.date) : ''}
  </section>`
  }

  function pairs(t, compact = false) {
    return `<div class="pairRows">${t.comparisons.map((r, i) => `<div><span>${esc(r.group)}</span><span class="samples"><i class="dot pair${i}"></i>${r.n} 晚</span><b>${esc(r.value)}</b></div>`).join('')}</div>`
  }
  function insight(t, detail = false) {
    const total = t.comparisons.reduce((n, x) => n + x.n, 0)
    return `<section class="card pad thought">
    <div class="row">${logo('bulb', '训练与睡眠', 'purple')}${footer('查看依据', 'pair')}</div>
    <h2>${esc(t.insight)}</h2>
    <p>近 ${t.pairSpan} 天，${total ? `${total} 晚能与前一次力量训练配对` : '尚无可配对的训练与睡眠'}。</p>
    ${pairs(t)}
    ${detail ? hint('按入睡前最后一次力量训练的结束时间分组。样本少，睡眠还会受压力、咖啡因或作息影响。') : ''}
  </section>`
  }
  function macros(f) {
    return `<div class="macros">${f.macros.map((m, i) => `<span><small><i class="dot m${i}"></i>${esc(m.title)}</small><b>${unit(m.value, esc(m.unit))}</b></span>`).join('')}</div>`
  }
  function nutrition(f) {
    return `<section class="card pad food"><div class="row">${logo('food', '饮食记录', 'orange')}${footer('查看全部', 'meals')}</div>
    <div class="foodBody"><div><h2>${f.count ? unit(f.calories, '千卡') : '暂无记录'}</h2>
      <p>${
        f.count
          ? esc(
              f.meals
                .map((m) => m.slotTitle)
                .slice(0, 3)
                .join('、'),
            ) + ` · 共 ${f.count} 餐${f.incomplete ? ' · 有缺项' : ' · 估算'}`
          : '当天还没有记餐'
      }</p></div>
      ${mode === 'demo' ? button('food', `<img src="meal.webp" alt=""><span>${icon('pick', 15)} 试记午餐</span>`, 'plate') : button('meals', icon('food', 32), 'badge orange', '', '查看餐食记录')}</div>
    ${macros(f)}
  </section>`
  }
  function overview() {
    return `<div class="overview">${nightCard()}${yesterdayCard()}${insight(v.trend)}${nutrition(v.food)}</div>`
  }
  function workouts() {
    const t = v.training,
      active = t.groups.some((g) => g.count)
    const all = v.sessions.filter((s) => s.date <= day)
    const grouped = [
      ['all', '全部'],
      ['strength', '力量'],
      ['run', '跑步'],
      ['other', '其他'],
    ]
    const sessions = all.filter(
      (a) =>
        filter === 'all' || (filter === 'other' ? !['strength', 'run'].includes(a.kind) : a.kind === filter),
    )
    const rows = sessions.slice(0, count)
    return `<div class="trainingLayout"><section class="card pad muscle">
    <div class="row">${logo('train', '肌群分布', 'blue')}${footer('统计说明', 'methods', 'train')}</div>
    <div class="month"><h2>${unit(t.total ?? '—', '组')}</h2><p>${esc(t.start)} 至 ${esc(t.end)} · 近 7 个完整日</p></div>
    <div class="bodyGrid"><div class="figureWrap"><canvas id="figure" aria-label="肌群示意图，可水平拖动旋转"></canvas>
        <span id="figureUnavailable" hidden>当前设备无法绘制模型</span>
        <div>${button('turn', icon('cycle', 17) + ' 转身', 'tag')}</div></div>
      <div class="groups">${t.groups.map((g) => `<div><span>${esc(g.name)}</span><b>${active || t.total === 0 ? g.count : '—'}</b><div class="track"><i style="width:${g.fraction * 100}%"></i></div></div>`).join('')}</div>
    </div>
    ${t.muscles.length ? `<div class="chips" id="regions">${t.muscles.map((m, i) => button('muscle', esc(m.name), 'tag', i)).join('')}</div><div id="muscleInfo" aria-live="polite"></div>` : hint('需要带动作或分组的力量记录，才能展示部位。')}
    ${t.unclassified ? hint(t.unclassified + ' 组尚未归类。') : ''}${t.unknown ? hint(t.unknown + ' 次训练缺少完整组数。') : ''}
    <p class="credit"><a href="credits.html">BodyParts3D · CC BY 4.0</a>　按主肌群归类，非疲劳测量。</p>
    </section><section class="card pad list">
    <div class="row">${logo('calendar', '训练明细', 'green')}<span class="dim">${sessions.length} 条记录</span></div>
    ${segments(
      grouped.map((g) => g[1]),
      grouped.findIndex((x) => x[0] === filter),
      'filter',
    )}
    ${rows.map((r) => activityRow(r)).join('') || hint('在已读取的日期中，没有这一类记录。')}
    ${sessions.length > count ? button('more', '再看 ' + Math.min(8, sessions.length - count) + ' 条' + icon('down', 15), 'textbtn') : ''}
    </section></div>`
  }
  function mountFigure() {
    const el = $('figure'),
      t = v.training,
      regions = $('regions')
    let start = null,
      model,
      resizeObserver
    const mark = () => {
      const active = t.muscles.find((m) => m.tag === selectedMuscle)
      if (model) model.draw(angle, new Set(t.muscles.map((m) => m.tag)), active?.tag)
      if (regions) {
        Array.from(regions.children).forEach((c, i) =>
          c.setAttribute('aria-pressed', String(t.muscles[i] === active)),
        )
        $('muscleInfo').innerHTML = active
          ? `<div class="explain"><b>${esc(active.name)} · 动作记录</b>${active.rows.map((x) => info(shortDate(x.date) + '  ' + x.label, x.sets + ' 组')).join('')}</div>`
          : hint('蓝色标记动作涉及的部位。点肌肉名称，查看对应动作。')
      }
    }
    function modelSize() {
      if (!el.clientWidth || !el.clientHeight || !el.isConnected) return
      try {
        model?.dispose()
        model = window.WristFigure.attach(el, el.clientWidth, el.clientHeight, window.devicePixelRatio || 1)
        mark()
      } catch {
        model = null
        el.hidden = true
        $('figureUnavailable').hidden = false
        document.querySelector('[data-act=turn]').hidden = true
        mark()
      }
    }
    modelSize()
    if (model && window.ResizeObserver) {
      resizeObserver = new ResizeObserver(() => {
        if (el.getContext('webgl') && !el.hidden) modelSize()
      })
      resizeObserver.observe(el)
    }
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      start = { x: e.clientX, angle }
    }
    el.onpointermove = (e) => {
      if (start) {
        angle = start.angle + (e.clientX - start.x) / 64
        mark()
      }
    }
    el.onpointerup =
      el.onpointercancel =
      el.onlostpointercapture =
        () => {
          start = null
        }
    document.querySelector('[data-act=turn]').onclick = () => {
      angle += Math.PI
      mark()
    }
    if (regions)
      regions.onclick = (e) => {
        const btn = e.target.closest('[data-act=muscle]')
        if (!btn) return
        const m = t.muscles[Number(btn.dataset.arg)]
        selectedMuscle = selectedMuscle === m.tag ? '' : m.tag
        if (selectedMuscle)
          angle = ['lat', 'trap', 'tri', 'rear', 'erector', 'glute', 'ham', 'calf'].includes(m.tag)
            ? Math.PI - 0.17
            : -0.17
        mark()
      }
    teardown = () => {
      resizeObserver?.disconnect()
      model?.dispose()
    }
  }
  function barChart(t) {
    const dense = span > 7
    const buttons = t.bars.map((b, i) => {
      const title = b.day + '　' + b.value
      return `<button class="bar ${b.missing ? 'noValue' : ''}" data-act="day" data-arg="${b.date}" data-idx="${i}" title="${esc(title)}" aria-label="${esc(title)}">${dense ? '' : `<small>${esc(b.tiny)}</small>`}<span><i style="height:${b.missing ? 0 : Math.max(1.5, b.fraction * 100)}%"></i></span>${dense ? '' : `<em>周${b.label}</em>`}</button>`
    })
    return `<div class="chart ${colors[key]} ${dense ? 'dense' : ''} ${span === 90 ? 'long' : ''}" id="chart">${buttons.join('')}</div>
    <div class="row chartAxis"><span>${esc(t.first)}</span><b id="chartNote">点柱子查看当天</b><span>${esc(t.last)}</span></div>`
  }
  function trends() {
    const t = v.trend
    return `<div class="trends"><section class="card pad graph">
    ${segments(kinds, key, 'metric')}
    <div class="row trendLead"><div><p>${t.n} 个有效日 · 平均${kinds[key]}</p><h2>${esc(t.mean)}</h2></div>
      ${footer('计算方式', 'methods', 'trend')}</div>
    <p>${esc(t.comparison)}</p>
    ${barChart(t)}
    ${info('前 ' + span + ' 天均值　' + t.previousN + ' 个有效日', t.previous)}
    ${t.dayScope ? hint(t.dayScope) : ''}
    <div class="auditCard">
      <div class="row"><strong>近 7 日记录核对</strong>${footer('按日查看', 'audit')}</div>
      <div class="auditLegend">${t.audit.summary
        .split(' · ')
        .map((label, i) => `<span class="auditKey${i}">${esc(label)}</span>`)
        .join('')}</div>
      <div class="weekCheck" aria-label="最近七个完整日">${t.audit.rows
        .slice()
        .reverse()
        .map((r) =>
          button(
            'day',
            `<span>${esc(r.short.slice(-2))}</span><i class="${r.hasSleep ? 'nightOk' : ''}"></i><i class="${r.hasSteps ? 'walkOk' : ''}"></i><i class="${r.checked ? 'queryOk' : t.partial ? 'queryPartial' : ''}"></i>`,
            'auditStamp',
            r.date,
            r.label + ' ' + (r.flags || (t.partial ? '活动仅限可见' : '记录已核对')),
          ),
        )
        .join('')}</div>
      ${t.audit.flagged ? hint(t.audit.flagged + ' 天有缺项或修正，点「按日查看」核对。') : ''}
    </div>
    </section>
    <div class="stack">${insight(t, true)}
    <section class="card pad allDays">
      <div class="row">${logo('calendar', '每日记录', 'blue')}${footer('全部日期', 'history')}</div>
      ${t.bars
        .slice(-3)
        .reverse()
        .map((b) => historyButton(b))
        .join('')}
    </section></div>
  </div>`
  }
  function historyButton(b) {
    return button('day', `<span>${esc(b.day)}</span><b>${esc(b.value)}</b>${next}`, 'simpleRow', b.date)
  }

  function panel(title, html, restore = null) {
    $('sheetTitle').textContent = title
    $('body').innerHTML = html
    $('back').hidden = !stack.length
    if (!modal.open) modal.showModal()
    $('body').scrollTop = 0
    $('close').focus({ preventScroll: true })
    if (restore) restore()
  }
  function open(action, arg = '', replace = false) {
    if (!modal.open) stack = []
    if (replace) stack.pop()
    const last = stack.at(-1)
    if (last?.action !== action || last?.arg !== arg) stack.push({ action, arg })
    drawSheet()
  }
  function back() {
    stack.pop()
    if (!stack.length) modal.close()
    else drawSheet()
  }
  function drawSheet() {
    const { action, arg } = stack.at(-1)
    const map = {
      night: nightSheet,
      day: daySheet,
      pair: pairSheet,
      source: sourceSheet,
      activity: activitySheet,
      history: historySheet,
      audit: auditSheet,
      lift: liftSheet,
      food: mealSheet,
      meals: mealList,
      about: aboutSheet,
      methods: methodsSheet,
      save: saveSheet,
      unlock: unlockSheet,
      reset: resetSheet,
      load: loadSheet,
      removeMeal: removeMealSheet,
    }
    if (map[action]) map[action](arg)
    $('back').hidden = stack.length < 2
  }

  const raw = (object) =>
    `<details><summary>查看归档摘要字段</summary><pre>${esc(JSON.stringify(object, null, 2))}</pre></details>`
  function nightSheet() {
    const n = v.night
    panel(
      '昨夜睡眠',
      `<div class="sheetHero"><p>${shortDate(day)} 起床</p><h3>${esc(n.title)}</h3><p>${esc(n.range)}${n.score === '—' ? '' : '　评分 ' + esc(n.score)}</p></div>
   ${stageBar(n)}${hint('各阶段按时长排列。手表估计的睡眠阶段仅供参考。')}
   <h3>和自己比较</h3>${info('前 ' + n.sample.length + ' 个有效夜晚', n.baseline)}${hint(n.note + '。当晚不参与基线计算。')}
   ${n.sample.map((s) => historyButton({ ...s, day: s.label })).join('')}
   ${raw(data.archive.sleep.find((s) => s.date === day) ?? {})}`,
    )
  }
  function daySheet(date) {
    const d = E('day', { ...data, date })
    panel(
      d.label,
      `<div class="sheetHero"><p>当日起床的睡眠</p><h3>${esc(d.sleep.title)}</h3><p>${esc(d.sleep.range)}${d.sleep.score === '—' ? '' : '　评分 ' + esc(d.sleep.score)}</p></div>
    ${d.sleep.total ? stageBar(d.sleep) : ''}<h3>日常</h3>
    ${info('步数', d.steps)}${info('静息心率（bpm）', d.rest)}${info('全天心率（bpm）', d.low + ' – ' + d.high)}
    ${info('平均压力', d.pressure)}${info('运动时长（分）', d.minutes)}
    <h3>活动</h3>${hint(d.note)}${d.activities
      .slice()
      .reverse()
      .map((a) => activityRow(a, true))
      .join('')}
    ${d.food.count ? `<h3>饮食</h3>${d.food.meals.map(mealRow).join('')}` : ''}
    ${raw(d.source)}`,
    )
  }
  function pairSheet() {
    const t = v.trend
    panel(
      '力量训练与次夜睡眠',
      `<h3>${esc(t.insight)}</h3>${pairs(t)}
    ${hint('近 ' + t.pairSpan + ' 天，按力量训练最后结束的时间分组，对照之后入睡、次日起床的睡眠。每组至少 5 晚才比较。20 点只是分组时间。')}
    ${t.partial ? hint('Apple 健康只提供已授权且可见的训练，可能有遗漏。') : ''}
    ${hint('这些记录只能提示关联。睡眠还可能随休息日、训练量、压力和咖啡摄入一起变化。')}
    <h3>可核对的夜晚 · ${t.paired.length}</h3>
    ${t.paired.map((r) => historyButton({ ...r, day: r.label })).join('') || hint('暂时没有时间顺序明确的配对。')}`,
    )
  }
  function auditSheet() {
    const audit = v.trend.audit
    const rows = audit.rows
      .map((r) =>
        button(
          'day',
          `<span class="auditGrid"><b>${esc(r.short)}</b><span>${esc(r.sleep)}</span><span>${esc(r.steps)}</span><span>${esc(r.activity)}</span></span>
      ${r.flags ? '<small>' + esc(r.flags) + '</small>' : ''}`,
          'auditDay',
          r.date,
          [r.label, '睡眠 ' + r.sleep, '步数 ' + r.steps, '活动 ' + r.activity, r.flags].join(' '),
        ),
      )
      .join('')
    panel(
      '近 7 日记录核对',
      `
      <h3>${esc(audit.rows[6].short)} 至 ${esc(audit.rows[0].short)}</h3>
      <p>${esc(audit.summary)}</p>
      ${hint('只核对所选日期之前的完整日。睡眠按起床日，活动按开始日。点日期可查看明细。')}
      <div class="auditGrid auditHead"><span>日期</span><span>睡眠</span><span>步数</span><span>活动</span></div>
      ${rows}
      ${hint('「—」表示当项缺测。' + audit.description)}`,
    )
  }
  function historySheet() {
    const t = v.trend
    panel(kinds[key] + ' · ' + span + ' 天', t.bars.slice().reverse().map(historyButton).join(''))
  }
  function methodsSheet(type) {
    panel(
      type === 'train' ? '训练统计' : '如何看趋势',
      type === 'train'
        ? `<h3>近 7 个完整自然日</h3>${hint('只统计已记录的力量工作组，排除休息。按每个动作的主肌群分配一次，横条最长的是本周组数最多的部位。未识别的组不分配给任何肌群。')}
    <h3>蓝色代表动作涉及的肌肉</h3>${hint('肌肉模型会标出多个协同部位，选择名称可以追溯到具体动作。颜色无法显示疲劳、疼痛或左右差异。')}
    <h3>可以回到手表原值</h3>${hint('打开某次力量训练，点动作就能修正组数、次数和重量。临时修正只留在本页，下载加密副本可保留。')}
    <a class="link" href="credits.html" target="_blank" rel="noopener">模型与许可 ${next}</a>`
        : `<h3>比较相邻、等长的时间段</h3>${hint('睡眠按起床日统计，步数、静息心率与运动时长截至前一天。每个时段有至少 70% 的有效日才比较均值。空白日不补零。')}
    <h3>图表按单日总量绘制</h3>${hint('柱高从零开始，最高柱代表这段时间内的最大值。缺测日以短灰线标记。点某一天查看睡眠、活动和饮食。')}
    <h3>为什么有时看不到数据</h3>${hint('活动记录可能延迟同步。Apple 健康没有返回活动时，无法区分休息日和未授权。只有完整覆盖的日期才会把空活动计为 0 分钟。')}`,
    )
  }
  function activitySheet(id) {
    const a = E('activity', { ...data, id })
    const strength = a.choices.length > 0
    panel(
      a.title,
      `<div class="sheetHero"><p>${esc(a.day)}　${esc(a.start)}</p><h3>${esc(a.duration)}</h3><p>${esc(a.manual ? '器械补录' : a.corrected ? '采用估算时长' : '手表记录')}${a.changed ? ' · 已校正' : ''}</p></div>
    ${a.hint ? hint(a.hint) : ''}
    ${a.distance !== '—' ? info('距离', a.distance) : ''}
    ${a.pace ? info('平均配速（按记录时长）', a.pace) : ''}
    ${a.sets !== '—' ? info('总组数', a.sets) : ''}${info('平均心率（bpm）', a.avgHR)}${info('最高心率（bpm）', a.maxHR)}
    ${
      strength
        ? `<h3>动作与组数</h3>
      ${a.stale ? hint('原始动作发生变化，暂不应用旧校正。可先核对手表记录。') : hint('点动作可整项调整，也可只改其中一组。')}
      ${a.rows.map((r, i) => button('lift', `<span><b>${esc(r.title)}</b><small>${esc(r.text)}${r.edited ? ' · 已校正' : ''}</small></span>${icon('edit', 18)}`, 'simpleRow liftRow', i)).join('')}
      ${a.ungrouped ? hint(a.ungrouped + ' 组尚未分配动作。') : ''}
      ${!a.stale ? button('lift', icon('plus', 16) + ' 补充动作', 'textbtn', a.rows.length) : ''}
      ${a.changed || a.stale ? `<h3>手表原值</h3>${a.original.map((r) => info(r.title, r.text)).join('') || hint('原记录没有动作。')}${button('reset', '恢复手表记录', 'textbtn warn', id)}` : ''}`
        : ''
    }
      ${raw(a.source)}`,
    )
  }
  function resetSheet(id) {
    panel(
      '恢复手表记录',
      `<p>这次训练的动作修正将从本页移除，手表原值保持不变。</p>${button('doReset', '恢复原值', 'primary full', id)}`,
    )
  }
  const field = (name, id, value, max, step = '1') =>
    `<label>${esc(name)}<input id="${id}" type="number" inputmode="${step === '1' ? 'numeric' : 'decimal'}" min="0" max="${max}" step="${step}" value="${esc(value ?? '')}" placeholder="未知"></label>`
  function liftSheet(idx) {
    idx = Number(idx)
    const id = stack.at(-2).arg
    const a = E('activity', { ...data, id }),
      r = a.rows[idx] || { group: 0, sets: 1 }
    if (a.stale) {
      back()
      return
    }
    const selectGroup = () => {
      const list = a.choices[Number($('group').value)].values
      let selected = list.findIndex((o) => r.move === o.move && o.specific === r.specific)
      if (selected < 0 && r.move && !r.specific) selected = list.findIndex((o) => o.move === r.move)
      $('move').innerHTML =
        opt(-1, '请选择动作', selected) +
        list.map((o, i) => opt(i, o.title + (o.source === '手表记录' ? ' · 手表' : ''), selected)).join('')
    }
    panel(
      a.rows[idx] ? '校正动作' : '补充动作',
      `<div class="form">
    <label>部位<select id="group">${a.choices.map((o, i) => opt(i, o.name, r.group)).join('')}</select></label>
    <label>动作<select id="move"></select></label>
    ${r.sets > 1 ? `<label>修改范围<select id="which"><option value="-1">整项 · ${r.sets} 组</option>${Array.from({ length: r.sets }, (_, i) => opt(i, '仅第 ' + (i + 1) + ' 组', -1)).join('')}</select></label>` : ''}
    <div class="nums">${field('组数', 'sets', r.sets, 100)}${field('每组次数', 'reps', r.reps, 1000)}${field('重量 kg', 'kg', r.kg, 2000, '0.01')}</div>
    <label class="check"><input id="bw" type="checkbox" ${r.bw ? 'checked' : ''}> 自重训练</label>
    <p role="alert" id="formError"></p>
    ${button('commitLift', '保存到本页', 'primary full')}
    ${r.edited && !r.indexes.length ? button('drop', '删除补充动作', 'textbtn warn') : ''}
  </div>`,
      () => {
        selectGroup()
        $('group').onchange = selectGroup
        $('kg').disabled = !!r.bw
        $('bw').onchange = () => {
          $('kg').disabled = $('bw').checked
        }
        if ($('which'))
          $('which').onchange = () => {
            const one = $('which').value !== '-1'
            $('sets').disabled = one
            $('sets').value = one ? '1' : r.sets
          }
        const input = (id) => ($(id).value === '' && !$(id).validity.badInput ? null : $(id).valueAsNumber)
        $('body').querySelector('[data-act=commitLift]').onclick = () => {
          try {
            const o = a.choices[Number($('group').value)].values[Number($('move').value)]
            if (!o) throw Error('请先选一个动作。')
            update({
              action: 'lift',
              id,
              index: idx,
              base: a.base,
              expected: a.expected,
              which: Number($('which')?.value ?? -1),
              row: {
                move: o.move,
                specific: o.specific,
                sets: input('sets'),
                reps: input('reps'),
                kg: $('bw').checked ? null : input('kg'),
                bw: $('bw').checked,
              },
            })
            back()
          } catch (e) {
            $('formError').textContent = e.message
          }
        }
        const drop = $('body').querySelector('[data-act=drop]')
        if (drop)
          drop.onclick = () => {
            update({ action: 'drop', id, index: idx, base: a.base, expected: a.expected })
            back()
          }
      },
    )
  }
  function update(change) {
    const notes = E('change', { ...data, change, demo: mode === 'demo' })
    data = { ...data, notes }
    dirty = true
    render()
  }

  function mealRow(m) {
    return button(
      'food',
      `<span><b>${esc(m.slotTitle)} · ${esc(m.title)}</b><small>${esc(m.weight)}</small></span><b>${unit(m.calories, '千卡')}</b>${next}`,
      'simpleRow liftRow',
      m.id,
    )
  }
  function mealList() {
    const f = v.food
    panel(
      '饮食记录',
      `<div class="sheetHero"><p>${esc(f.label)} · ${f.count} 餐</p><h3>${f.count ? unit(f.calories, '千卡') : '暂无记录'}</h3></div>
    ${macros(f)}
    ${hint('热量和营养为估算值。缺项以横线表示，未记录的餐不会自动补入。')}
    ${f.meals.map(mealRow).join('')}
    ${mode === 'demo' ? button('food', icon('pick') + ' 体验照片记餐', 'primary full') : hint('本页不上传照片。可从含有餐食补记的腕记档案读取并修正重量。')}
    ${v.foodDates.length ? `<h3>其他记餐日</h3>${v.foodDates.map((d) => button('day', esc(d) + next, 'simpleRow', d)).join('')}` : ''}`,
    )
  }
  function mealSheet(id) {
    if (!id && mode !== 'demo') {
      mealList()
      return
    }
    const expected = id ? data.notes.meals.find((m) => m.id === id) : null
    const demoId = 'lunch-' + day
    if (!id && data.notes.meals.some((m) => m.id === demoId)) {
      open('food', demoId, true)
      return
    }
    const meal = expected
      ? { ...expected }
      : { sample: true, date: day, id: demoId, slot: 1, net: null, items: E('sampleMeal').items }
    const photo = meal.sample && meal.id.startsWith('lunch-')
    const recalc = () => {
      try {
        meal.net = E('net', { text: $('net').value }).grams
        const view = E('mealView', { meal })
        $('portion').innerHTML =
          `<div class="row"><h3>${esc(view.title)}</h3><b>${unit(view.calories, '千卡')}</b></div>
        ${macros(view)}<div class="parts">${view.detail.map((d) => info(d.name, d.grams)).join('')}</div>`
        $('saveMeal').disabled = false
        $('formError').textContent = ''
      } catch (e) {
        $('formError').textContent = e.message
        $('saveMeal').disabled = true
        $('portion').innerHTML = ''
      }
    }
    panel(
      meal.sample ? '示例记餐' : '调整这餐',
      `${photo ? '<img class="mealPic" src="meal.webp" alt="示例鸡腿肉、米饭和西蓝花">' : ''}
    ${hint(meal.sample ? '示例图与预设营养值仅供试用，没有上传照片或调用付费模型。' : '按原有识别结果调整本餐份量。')}
    <div class="form compact">
      <label>餐次<select id="slot">${slots.map((s, i) => opt(i, s, meal.slot)).join('')}</select></label>
      <label>总净重（克，选填）<input id="net" inputmode="decimal" maxlength="7" placeholder="沿用估计" value="${esc(meal.net ?? '')}"></label>
    </div>
    <div id="portion" aria-live="polite"></div><p role="alert" id="formError"></p>
    ${hint('输入整餐净重后按比例调整各食物。油、酱汁与实际吃下的份量仍会带来误差。')}
    <button class="primary full" id="saveMeal">${expected ? '更新这餐' : '记入示例'}</button>
    ${expected ? button('removeMeal', '删除这餐', 'textbtn warn', id) : ''}`,
      () => {
        recalc()
        $('net').oninput = recalc
        $('saveMeal').onclick = () => {
          recalc()
          if ($('saveMeal').disabled) return
          try {
            update({ ...meal, action: 'meal', slot: Number($('slot').value), expected })
            modal.close()
            toast(meal.sample ? '已保存到本页示例' : '本页已更新，可下载加密副本')
          } catch (e) {
            $('formError').textContent = e.message
          }
        }
      },
    )
  }
  function removeMealSheet(id) {
    panel(
      '删除这餐',
      hint('仅从本页移除，不会修改原文件。') + button('deleteMeal', '确认删除', 'primary full', id),
    )
  }
  function aboutSheet() {
    panel(
      '关于腕记',
      `<h3>每天花一分钟回看</h3>
    ${hint('概览看醒来时的睡眠和前一天的活动。训练里可核对每次记录、逐组校正动作，趋势里可以对照过去 7、28 或 90 天。')}
    <h3>添加到主屏幕</h3>${hint('iPhone 用 Safari 打开，轻点分享，选择“添加到主屏幕”。安卓可在浏览器菜单中选择安装或添加到主屏幕。')}
    <h3>数据只在当前页面处理</h3>
    ${hint('公开版使用合成记录，不连接私人看板、手表账户或照片识别服务。站点托管方能看到常规网页访问请求。打开的档案不上传，卸载网页后数据不会自动保留。')}
    ${hint('手表指标和营养估计存在误差，仅供生活记录，不能用于医学诊断。')}
    ${button('source', '数据与隐私' + next, 'simpleRow')}
    <a class="simpleRow" href="credits.html" rel="noopener" target="_blank">来源与许可 ${next}</a>
    <a class="simpleRow" href="https://github.com/leoxin99/watch-asistant" rel="noopener" target="_blank">开源项目 ${next}</a>`,
    )
  }
  function sourceSheet() {
    const a = data.archive
    panel(
      '数据与隐私',
      `<div class="sheetHero"><p>${mode === 'demo' ? '合成示例 · 可自由体验' : '只在本机临时查看'}</p><h3>${provider()}</h3><p>记录截至 ${esc(a.as_of)}</p></div>
    ${info('睡眠', a.sleep.length + ' 晚') + info('日常', a.daily.length + ' 天') + info('活动', a.activities.length + ' 条')}
    ${hint('打开手表助手导出的单人 archive.json 或本页生成的 .wrist 加密文件。保留最近 190 天内的摘要和动作，文件上限 32 MB。不能直接导入 Apple 健康 ZIP、FIT 或 API 密钥。')}
    ${hint('文件由浏览器在本机读取。刷新前需要手动下载加密副本来保留更改。')}
    ${button('chooseFile', icon('folder') + ' 打开本机档案', 'primary full')}
    ${mode === 'demo' ? button('example', '下载示例 JSON', 'textbtn') : button('save', icon('lock', 16) + ' 下载加密副本', 'secondary full')}
    ${mode !== 'demo' || dirty ? button('load', mode === 'demo' ? '重置示例' : '清除本页数据，回到示例', 'textbtn warn', 'demo') : ''}
    <p id="formError" role="alert"></p>`,
    )
  }
  const enc = new TextEncoder()
  const bytes64 = (bytes) => {
    let s = ''
    for (let i = 0; i < bytes.length; i += 16384) s += String.fromCharCode(...bytes.subarray(i, i + 16384))
    return btoa(s)
  }
  const decode64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
  async function localKey(password, salt, operation) {
    const material = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
      'deriveKey',
    ])
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      [operation],
    )
  }
  async function protect(password, source) {
    const salt = crypto.getRandomValues(new Uint8Array(16)),
      iv = crypto.getRandomValues(new Uint8Array(12))
    const key = await localKey(password, salt, 'encrypt')
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      enc.encode(JSON.stringify(source)),
    )
    return {
      format: 'wrist-v1',
      salt: bytes64(salt),
      iv: bytes64(iv),
      payload: bytes64(new Uint8Array(ciphertext)),
    }
  }
  async function unlock(password, source) {
    const salt = decode64(source.salt),
      iv = decode64(source.iv)
    if (salt.length !== 16 || iv.length !== 12) throw Error('文件格式错误')
    const key = await localKey(password, salt, 'decrypt')
    const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, decode64(source.payload))
    return JSON.parse(new TextDecoder().decode(raw))
  }
  function download(filename, value) {
    const blob = new Blob([JSON.stringify(value)], { type: 'application/json' })
    if (blob.size > maxBytes) throw Error('文件过大。')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  const passwordField = (id, name) =>
    `<label>${name}<input id="${id}" type="password" autocomplete="off" maxlength="256"></label>`
  function saveSheet() {
    if (mode === 'demo') return
    panel(
      '下载加密副本',
      `${hint('包含当前档案摘要和本页修正。请设一个至少 10 位的独立口令。口令无法找回，原始文件请另外保管。')}
    <div class="form">${passwordField('pass', '口令') + passwordField('repeat', '再输入一次')}</div>
    <p role="alert" id="formError"></p><button class="primary full" id="protect">加密下载</button>`,
      () => {
        const submit = $('protect'),
          error = $('formError')
        submit.onclick = async () => {
          const p = $('pass').value
          if (p.trim().length < 10 || p !== $('repeat').value) {
            error.textContent = '请使用至少 10 位口令，并确认两次输入一致。'
            return
          }
          submit.disabled = true
          try {
            const bundle = await protect(p, data)
            if (!submit.isConnected || !modal.open) return
            download('wrist.wrist', bundle)
            modal.close()
            toast('已请求下载，请确认文件已保存')
          } catch {
            error.textContent = '无法完成加密下载，请使用支持 Web Crypto 的浏览器。'
          } finally {
            submit.disabled = false
          }
        }
      },
    )
  }
  const maxBytes = 32 * 1024 * 1024
  let pending = null,
    readSerial = 0
  function validate(raw) {
    const archive = E('import', { archive: raw.archive ?? raw })
    const notes = raw.notes ? E('notes', { notes: raw.notes }) : { edits: [], meals: [] }
    const ids = new Set()
    for (const a of archive.activities) {
      if (!a.id) {
        let n = ids.size
        while (ids.has('local-' + n)) n++
        a.id = 'local-' + n
      }
      if (ids.has(a.id)) throw Error('活动 ID 重复，请核对单人档案。')
      ids.add(a.id)
    }
    E('view', { archive, notes })
    return { archive, notes }
  }
  function unlockSheet() {
    panel(
      '打开加密档案',
      `<div class="form">${passwordField('pass', '请输入文件口令')}</div><p id="formError" role="alert"></p><button id="unlock" class="primary full">在本机解锁</button>`,
      () => {
        const submit = $('unlock'),
          error = $('formError')
        submit.onclick = async () => {
          submit.disabled = true
          try {
            const unlocked = await unlock($('pass').value, pending)
            if (!submit.isConnected || !modal.open) return
            pending = validate(unlocked)
            open('load', 'file', true)
          } catch {
            error.textContent = '口令错误或文件无效。已保留当前记录。'
          } finally {
            submit.disabled = false
          }
        }
      },
    )
  }
  function loadSheet(arg) {
    const demo = arg === 'demo'
    if (!demo && !pending) {
      back()
      return
    }
    const title = demo ? '回到初始示例' : '打开本机档案'
    const a = pending?.archive
    panel(
      title,
      `${!demo ? info('档案日期', a.as_of) + info('睡眠 / 日常 / 活动', [a.sleep.length, a.daily.length, a.activities.length].join(' / ')) : ''}
  ${hint('切换会清除当前页面的临时修改，不会改动原文件。')}
  ${button('replace', demo ? '回到示例' : '在本机查看', 'primary full', arg)}`,
    )
  }
  $('file').onchange = async () => {
    const file = $('file').files[0]
    $('file').value = ''
    if (!file) return
    const serial = ++readSerial,
      err = $('formError')
    try {
      if (!file.size || file.size > maxBytes) throw Error()
      const obj = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
      if (!modal.open || !err?.isConnected || serial !== readSerial) return
      if (obj.format === 'wrist-v1') {
        pending = obj
        open('unlock')
        return
      }
      pending = validate(obj)
      open('load', 'file')
    } catch {
      if (err?.isConnected)
        err.textContent =
          '文件无效、无可用记录或超过 32 MB。请使用单人手表助手 JSON 或腕记加密副本。当前记录未更改。'
    }
  }

  function handle(action, arg) {
    switch (action) {
      case 'go':
        goto(Number(arg))
        break
      case 'step':
        changeDay(dateAdd(day, Number(arg)))
        break
      case 'span':
        span = [7, 28, 90][Number(arg)]
        render()
        break
      case 'filter':
        filter = ['all', 'strength', 'run', 'other'][Number(arg)]
        count = 8
        render()
        break
      case 'metric':
        key = Number(arg)
        goto(2)
        break
      case 'more':
        count += 8
        render()
        break
      case 'back':
        back()
        break
      case 'close':
        modal.close()
        break
      case 'doReset':
        update({ action: 'reset', id: arg })
        back()
        break
      case 'deleteMeal':
        update({ action: 'deleteMeal', id: arg })
        modal.close()
        toast('已从本页移除')
        break
      case 'chooseFile':
        $('file').click()
        break
      case 'example':
        download('wrist-example.json', { ...E('demo').archive, example: true })
        break
      case 'replace': {
        const demo = arg === 'demo'
        if (!demo && !pending?.archive) return
        data = demo ? E('demo') : pending
        mode = demo ? 'demo' : 'local'
        pending = null
        dirty = false
        prep()
        modal.close()
        goto(0)
        toast(demo ? '已恢复示例' : '已在本机打开 · 刷新即清除')
        break
      }
      case 'turn':
      case 'muscle':
      case 'commitLift':
      case 'drop':
        break
      default:
        open(action, arg)
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]')
    if (!b || b.disabled || !b.isConnected) return
    try {
      handle(b.dataset.act, b.dataset.arg ?? '')
    } catch {
      if ($('formError')) $('formError').textContent = '无法处理这条记录，请核对后再试。'
      else toast('无法处理这条记录，请核对档案。')
    }
  })
  document.addEventListener('change', (e) => {
    if (e.target.id === 'asOf') changeDay(e.target.value)
  })
  document.addEventListener('pointerover', (e) => {
    const b = e.target.closest('.bar')
    if (b && $('chartNote')) $('chartNote').textContent = b.title
  })
  document.addEventListener('focusin', (e) => {
    if (e.target.matches('.bar') && $('chartNote')) $('chartNote').textContent = e.target.title
  })
  modal.addEventListener('close', () => {
    if (modal.open) return
    stack = []
    pending = null
    readSerial++
    $('body').replaceChildren()
  })
  modal.addEventListener('click', (e) => {
    if (e.target !== modal) return
    const r = modal.getBoundingClientRect()
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) modal.close()
  })
  window.addEventListener('hashchange', route)
  window.addEventListener('pagehide', () => {
    if (modal.open) modal.close()
    $('body').replaceChildren()
    $('sheetTitle').textContent = ''
    stack = []
    pending = null
    readSerial++
    if (mode === 'local') {
      data = E('demo')
      mode = 'demo'
      dirty = false
      prep()
      render()
    }
  })
  prep()
  route()
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {})
  }
})()
