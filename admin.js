/* BikeRental&Delivery — admin / mini-CRM. Russian UI. Data in the artifact db. */
window.BRDAdmin = (() => {
  let root, DB, esc, ctx, A = null, TAB = 'sum', PER = 7, FROM = null, TO = null;
  let ORD = [], RRQ = [], VIS = [], BK = [], REPL = [], SALE = [], SET = {};
  const $ = s => root.querySelector(s);
  const eur = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('ru-RU') + ' €';
  const dt = ts => ts ? new Date(ts).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
  const day = d => new Date(d).toLocaleDateString('sv');
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0 };
  const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const ST = { new: 'Новая', ok: 'Подтверждена', out: 'Выдана', back: 'Возвращена', cancel: 'Отменена' };
  const DS = { pending: 'Ожидается', held: 'Заблокирован / получен', returned: 'Возвращён', kept: 'Удержан' };
  const RS = { new: 'Новая', quoted: 'Назначена цена', work: 'В работе', done: 'Готово', cancel: 'Отменена' };
  const SRC = { search: 'Поиск (Google и др.)', social: 'Соцсети', msg: 'Мессенджеры', ref: 'Другие сайты', direct: 'Прямой заход', test: 'Тест в claude.ai' };
  const DEV = { mobile: 'Телефон', tablet: 'Планшет', desktop: 'Компьютер' };
  const CITY = { guardamar: 'Гуардамар', alicante: 'Аликанте', benidorm: 'Бенидорм' };

  const css = `
  .ad{max-width:1240px;margin:0 auto;padding:16px max(3vw,12px) 80px;font-size:15px}
  .ad h1{font-size:26px;margin:0}.ad h2{font-size:19px;margin:22px 0 10px}
  .ad .top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
  .ad .tabs2{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:14px;scroll-snap-type:x mandatory}
  .ad .tabs2 button{flex:none;scroll-snap-align:start;min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid var(--line);background:var(--card);font-weight:800;cursor:pointer;color:var(--ink)}
  .ad .tabs2 button[aria-pressed=true]{background:var(--red);border-color:var(--red);color:#fff}
  .ad .kp{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
  .ad .k{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.ad .k b{display:block;font-size:24px;white-space:nowrap}.ad .k span{color:var(--mut);font-size:13px}
  .ad .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
  .ad .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px}
  .ad .bar{display:grid;grid-template-columns:minmax(0,9em) 1fr auto;gap:8px;align-items:center;margin:5px 0;font-size:14px}
  .ad .bar i{display:block;height:12px;border-radius:6px;background:var(--red);min-width:2px}.ad .bar span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ad .cols{display:flex;align-items:flex-end;gap:3px;height:170px;padding-top:8px;overflow-x:auto}
  .ad .col{flex:1 0 14px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;height:100%}
  .ad .col i{width:100%;border-radius:4px 4px 0 0;background:#E7A39D}.ad .col i.o{background:var(--red)}.ad .col small{font-size:10px;color:var(--mut);white-space:nowrap}
  .ad .leg{display:flex;gap:14px;font-size:13px;color:var(--mut)}.ad .leg b{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  .ad .pp{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
  .ad .pp button{min-height:40px;padding:6px 12px;border-radius:10px;border:2px solid var(--line);background:var(--card);font-weight:700;cursor:pointer;color:var(--ink)}
  .ad .pp button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
  .ad input,.ad select,.ad textarea{font:inherit;font-size:16px;min-height:42px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);width:100%}
  .ad textarea{min-height:60px}.ad label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700;color:var(--mut)}
  .ad .f3{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.ad .f6{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
  .ad .list{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
  .ad .o h3{margin:0 0 4px;font-size:17px;display:flex;justify-content:space-between;gap:8px}.ad .o p{margin:3px 0}.ad .mut{color:var(--mut);font-size:13px}
  .ad .tag{display:inline-block;padding:2px 8px;border-radius:8px;font-size:12px;font-weight:800;background:var(--soft)}.ad .tag.new{background:#FDE2DF;color:#8A1C14}
  .ad .row2{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.ad .b{min-height:42px;padding:8px 14px;border-radius:10px;border:0;font-weight:800;cursor:pointer;background:var(--ink);color:var(--bg)}
  .ad .b.r{background:var(--red);color:#fff}.ad .b.g{background:var(--soft);color:var(--ink)}
  .ad .ph2{width:100%;aspect-ratio:4/3;border-radius:12px;background:var(--soft) center/cover;display:grid;place-items:center;color:var(--mut);font-size:13px;margin-bottom:8px}
  .ad .toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:12px;font-weight:700;z-index:90}
  .ad .note{background:#FFF4CC;color:#3B2F00;border-radius:12px;padding:10px 12px;font-size:14px}
  @media(max-width:600px){.ad .f6{grid-template-columns:repeat(3,minmax(0,1fr))}.ad .list{grid-template-columns:1fr}.ad .bar{grid-template-columns:minmax(0,7em) 1fr auto}}`;

  function toast(m) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; root.append(d); setTimeout(() => d.remove(), 2600) }
  async function q(col, ord, lim) { try { const s = await DB.collection(col).orderBy(ord, 'desc').limit(lim || 1000).get(); return s.docs.map(d => ({ ...d.data(), id: d.id })) } catch (e) { return [] } }
  async function load() {
    const flat = async (col, key) => { try { const s = await DB.collection(col).limit(1000).get(); const out = []; s.docs.forEach(d => { const v = d.data() || {}; (Array.isArray(v[key]) ? v[key] : []).forEach((x, i) => out.push({ ...x, _u: d.id, _i: i, id: d.id + ':' + (x.id || x.sid || i) })) }); return out.sort((x, y) => (y.ts || y.start || 0) - (x.ts || x.start || 0)) } catch (e) { return [] } };
    [ORD, RRQ, VIS] = await Promise.all([flat('orders', 'list'), flat('rreq', 'list'), flat('visits', 'sessions')]);
    BK = (await q('bikes', 'order')).reverse(); REPL = (await q('repairs', 'order')).reverse(); SALE = await q('sale', 'ts');
    try { const s = await DB.doc('site/settings').get(); SET = s.exists ? { ...s.data() } : {} } catch (e) { SET = {} }
  }
  function range() { const now = Date.now(); if (TAB === 'sum' && FROM && TO) return [new Date(FROM + 'T00:00').getTime(), new Date(TO + 'T23:59:59').getTime()]; return [PER === 1 ? new Date(new Date().toDateString()).getTime() : now - PER * 864e5, now] }
  const inR = (ts, r) => ts >= r[0] && ts <= r[1];
  function bars(title, obj, lim, fmt) {
    const e = Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, lim || 8); const mx = Math.max(1, ...e.map(x => x[1]));
    return `<div class="card"><b>${esc(title)}</b>${e.length ? e.map(([k, v]) => `<div class="bar"><span title="${esc(k)}">${esc(k)}</span><i style="width:${Math.round(v / mx * 100)}%"></i><b>${esc(fmt ? fmt(v) : v)}</b></div>`).join('') : '<p class="mut">Пока нет данных</p>'}</div>`
  }
  const cnt = (arr, f) => arr.reduce((o, x) => { const k = f(x); if (k) o[k] = (o[k] || 0) + 1; return o }, {});

  function sum() {
    const r = range(), V = VIS.filter(v => inR(v.start, r)), O = ORD.filter(o => inR(o.ts, r)), live = O.filter(o => o.status !== 'cancel'), R = RRQ.filter(x => inR(x.ts, r));
    const rev = live.reduce((s, o) => s + num(o.total), 0), devs = new Set(V.map(v => v.did)).size, booked = V.filter(v => v.book > 0).length;
    const avgDur = V.length ? Math.round(V.reduce((s, v) => s + (v.dur || 0), 0) / V.length) : 0;
    const days = {}; for (let t = r[0]; t <= r[1] + 1; t += 864e5) days[day(t)] = [0, 0]; V.forEach(v => { const k = day(v.start); if (days[k]) days[k][0]++ }); O.forEach(o => { const k = day(o.ts); if (days[k]) days[k][1]++ });
    const dk = Object.keys(days), mx = Math.max(1, ...dk.map(k => days[k][0]), ...dk.map(k => days[k][1]));
    const pages = {}, clicks = {}, scr = {}, scrN = {}; V.forEach(v => { (v.pages || []).forEach(p => pages[p] = (pages[p] || 0) + 1); Object.entries(v.clicks || {}).forEach(([k, n]) => clicks[k] = (clicks[k] || 0) + n); Object.entries(v.scroll || {}).forEach(([k, n]) => { scr[k] = (scr[k] || 0) + n; scrN[k] = (scrN[k] || 0) + 1 }) });
    const scrAvg = {}; Object.keys(scr).forEach(k => scrAvg[k] = Math.round(scr[k] / scrN[k]));
    const f1 = V.filter(v => (v.pages || []).some(p => p === 'inicio')).length, f2 = V.filter(v => (v.pages || []).some(p => /^reservar/.test(p))).length;
    const items = {}; live.forEach(o => (o.items || []).forEach(i => items[i.name] = (items[i.name] || 0) + (+i.q || 0)));
    return `<div class="pp" style="margin-bottom:12px">${[[1, 'Сегодня'], [7, '7 дней'], [30, '30 дней'], [90, '90 дней'], [365, 'Год']].map(([d, l]) => `<button data-per="${d}" aria-pressed="${!FROM && PER === d}">${l}</button>`).join('')}
      <label style="flex-direction:row;align-items:center;gap:6px">с <input type="date" id="aF" value="${esc(FROM || '')}" style="width:auto"></label><label style="flex-direction:row;align-items:center;gap:6px">по <input type="date" id="aT" value="${esc(TO || '')}" style="width:auto"></label><button data-act="range">Показать</button></div>
    <div class="kp">${[[V.length, 'Визиты'], [devs, 'Уникальные устройства'], [O.length, 'Брони'], [V.length ? Math.round(booked / V.length * 1000) / 10 + ' %' : '—', 'Конверсия в бронь'], [eur(rev), 'Сумма броней'], [live.length ? eur(rev / live.length) : '—', 'Средний чек'], [R.length, 'Заявки на ремонт'], [Math.floor(avgDur / 60) + ' мин ' + avgDur % 60 + ' с', 'Среднее время на сайте']].map(([b, s]) => `<div class="k"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
    <h2>Визиты и брони по дням</h2><div class="card"><div class="leg"><span><b style="background:#E7A39D"></b>Визиты</span><span><b style="background:var(--red)"></b>Брони</span></div>
    <div class="cols">${dk.map(k => `<div class="col" title="${esc(k)}: ${days[k][0]} визитов, ${days[k][1]} броней"><i style="height:${days[k][0] / mx * 140}px"></i><i class="o" style="height:${days[k][1] / mx * 140}px"></i><small>${esc(k.slice(5))}</small></div>`).join('')}</div></div>
    <h2>Откуда и с чего заходят</h2><div class="grid2">
    ${bars('Источники', cnt(V, v => v.src ? (SRC[v.src.type] || v.src.type) + (v.src.name && v.src.name !== '—' && v.src.type !== 'direct' ? ' · ' + v.src.name : '') : ''))}
    ${bars('Устройства', cnt(V, v => DEV[v.dev] || v.dev))}${bars('Системы', cnt(V, v => v.os))}${bars('Браузеры', cnt(V, v => v.br))}
    ${bars('Язык сайта', cnt(V, v => ({ es: 'Испанский', en: 'Английский', ru: 'Русский' })[v.lang] || v.lang))}${bars('Регион (часовой пояс)', cnt(V, v => v.tz))}</div>
    <h2>Что смотрят и нажимают</h2><div class="grid2">${bars('Страницы', pages)}${bars('Нажатия', clicks, 12)}${bars('Прокрутка, в среднем', scrAvg, 8, v => v + ' %')}
    ${bars('Воронка', { '1. Главная': f1, '2. Открыли бронь': f2, '3. Забронировали': booked })}${bars('Брони по городам', cnt(live, o => CITY[o.city] || o.city))}${bars('Что берут (штук)', items)}</div>
    <p class="note" style="margin-top:14px">Статистика собирается только у тех, кто нажал «Принять» в баннере cookies. Источник «Google» и регион точнее определятся на настоящем домене; в тестовой версии внутри claude.ai источник будет «Тест в claude.ai».</p>`
  }

  function orders() {
    const f = root._of || { s: 'all', c: 'all', q: '' };
    const L = ORD.filter(o => (f.s === 'all' || o.status === f.s) && (f.c === 'all' || o.city === f.c) && (!f.q || (o.name + ' ' + o.phone).toLowerCase().includes(f.q.toLowerCase())));
    const live = L.filter(o => o.status !== 'cancel');
    return `<div class="f3" style="margin-bottom:10px"><label>Статус<select id="oS"><option value="all">Все</option>${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${f.s === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>Город<select id="oC"><option value="all">Все</option>${Object.entries(CITY).map(([k, v]) => `<option value="${k}" ${f.c === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>Поиск<input id="oQ" value="${esc(f.q)}" placeholder="Имя или телефон"></label></div>
    <div class="kp" style="margin-bottom:12px">${[[L.length, 'Броней'], [eur(live.reduce((s, o) => s + num(o.total), 0)), 'Сумма'], [eur(live.reduce((s, o) => s + num(o.advance), 0)), 'Авансы получены'], [eur(live.filter(o => o.depStatus === 'held').reduce((s, o) => s + num(o.deposit), 0)), 'Залоги на руках']].map(([b, s]) => `<div class="k"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
    <div class="row2" style="margin-bottom:12px"><button class="b g" data-act="csv">Скопировать таблицей (для Excel)</button></div>
    <div class="list">${L.map(o => { const ret = o.start ? new Date(new Date(o.start + 'T12:00').getTime() + (o.days || 0) * 864e5).toLocaleDateString('ru-RU') : '—'; const wa = String(o.phone || '').replace(/\D/g, '');
      return `<div class="card o" data-o="${esc(o.id)}"><h3><span>${esc(CITY[o.city] || o.city)} · ${esc(eur(o.total))}</span><span class="tag ${o.status === 'new' ? 'new' : ''}">${esc(ST[o.status] || o.status)}</span></h3>
      <p class="mut">Создана ${esc(dt(o.ts))} · язык ${esc(o.lang)}</p>
      <p><b>${esc(o.start ? new Date(o.start + 'T12:00').toLocaleDateString('ru-RU') : '—')} ${esc(o.time || '')}</b> → ${esc(ret)} · ${esc(o.days)} дн.</p>
      <p>${(o.items || []).map(i => esc(i.q + ' × ' + i.name + ' (' + i.sum + ' €)')).join('<br>')}${o.extras && o.extras.sum ? '<br>Допы: ' + esc(o.extras.sum) + ' €' : ''}</p>
      <p>${o.delivery ? 'Доставка: ' + esc(o.addr) : 'Самовывоз'}</p>
      <p><b>${esc(o.name)}</b> · ${esc(o.phone)} ${wa ? `· <a href="https://wa.me/${esc(wa)}">WhatsApp</a>` : ''}</p>
      <p class="mut">Оплата: ${o.pay === 'card' ? 'картой' : 'на месте'} · залог ${esc(eur(o.deposit))} (${o.depHow === 'card' ? 'блокировка на карте' : 'наличными'})</p>
      <div class="f3"><label>Статус<select data-f="status">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>Аванс, €<input data-f="advance" inputmode="decimal" value="${esc(o.advance || 0)}"></label>
      <label>Залог<select data-f="depStatus">${Object.entries(DS).map(([k, v]) => `<option value="${k}" ${o.depStatus === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
      <label style="margin-top:6px">Заметка<textarea data-f="note" maxlength="500">${esc(o.note || '')}</textarea></label>
      <div class="row2"><button class="b r" data-act="saveO">Сохранить</button></div></div>` }).join('') || '<p class="mut">Броней нет</p>'}</div>`
  }

  function repairs() {
    return `<h2 style="margin-top:0">Заявки</h2><div class="list">${RRQ.map(x => `<div class="card o" data-r="${esc(x.id)}"><h3><span>${esc(x.type)} · ${esc(x.problem)}</span><span class="tag ${x.status === 'new' ? 'new' : ''}">${esc(RS[x.status] || x.status)}</span></h3>
      <p class="mut">${esc(dt(x.ts))} · ${x.pickup ? 'забрать у клиента' : 'привезёт сам'} · фото: ${esc(x.photos || 0)}</p><p><b>${esc(x.name)}</b> · ${esc(x.phone)}</p>
      <div class="f3"><label>Статус<select data-f="status">${Object.entries(RS).map(([k, v]) => `<option value="${k}" ${x.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Цена, €<input data-f="price" inputmode="decimal" value="${esc(x.price || 0)}"></label></div>
      <label style="margin-top:6px">Заметка<textarea data-f="note" maxlength="500">${esc(x.note || '')}</textarea></label><div class="row2"><button class="b r" data-act="saveR">Сохранить</button></div></div>`).join('') || '<p class="mut">Заявок нет</p>'}</div>
    <h2>Прайс мастерской</h2><p class="mut">Эти услуги видны на сайте в блоке мастерской и в заявке на ремонт.</p>
    <div class="list">${REPL.map(r => `<div class="card" data-rp="${esc(r.id)}"><div class="f3"><label>Испанский<input data-f="es" value="${esc(r.name && r.name.es)}" maxlength="60"></label><label>Английский<input data-f="en" value="${esc(r.name && r.name.en)}" maxlength="60"></label><label>Русский<input data-f="ru" value="${esc(r.name && r.name.ru)}" maxlength="60"></label>
      <label>Цена от, €<input data-f="from" inputmode="decimal" value="${esc(r.from || '')}"></label><label>Порядок<input data-f="order" inputmode="numeric" value="${esc(r.order || 0)}"></label><label>Показывать<select data-f="active"><option value="1" ${r.active !== false ? 'selected' : ''}>Да</option><option value="0" ${r.active === false ? 'selected' : ''}>Нет</option></select></label></div>
      <div class="row2"><button class="b r" data-act="saveRP">Сохранить</button><button class="b g" data-act="delRP">Удалить</button></div></div>`).join('')}</div>
    <div class="row2"><button class="b" data-act="addRP">+ Добавить услугу</button></div>`
  }

  function photoBox(p, kind, id) { const u = typeof p === 'string' && (/^\/_blob\/[A-Za-z0-9_-]+$/.test(p) || /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(p)) ? p : ''; return `<div class="ph2" style="${u ? `background-image:url(${u})` : ''}">${u ? '' : 'Нет фото'}</div><label class="b g" style="display:inline-flex;align-items:center;justify-content:center;flex-direction:row;color:var(--ink);font-size:15px">Загрузить фото<input type="file" accept="image/*" data-up="${kind}:${esc(id)}" style="display:none"></label>` }
  function bikes() {
    return `<p class="mut" style="margin-top:0">Фото автоматически обрезается до 4:3 и уменьшается до 1200×900, сайт показывает его в карточке и в брони. Цены — за 1–6 дней; 7-й день бесплатный.</p>
    <div class="list">${BK.map(b => `<div class="card" data-b="${esc(b.id)}">${photoBox(b.photo, 'bike', b.id)}
      <div class="f3" style="margin-top:8px"><label>Название ES<input data-f="n_es" value="${esc(b.name && b.name.es)}" maxlength="40"></label><label>EN<input data-f="n_en" value="${esc(b.name && b.name.en)}" maxlength="40"></label><label>RU<input data-f="n_ru" value="${esc(b.name && b.name.ru)}" maxlength="40"></label></div>
      <div class="f3"><label>Описание ES<input data-f="s_es" value="${esc(b.spec && b.spec.es)}" maxlength="80"></label><label>EN<input data-f="s_en" value="${esc(b.spec && b.spec.en)}" maxlength="80"></label><label>RU<input data-f="s_ru" value="${esc(b.spec && b.spec.ru)}" maxlength="80"></label></div>
      <p class="mut" style="margin:8px 0 4px">Цена за 1, 2, 3, 4, 5, 6 дней, €</p><div class="f6">${[0, 1, 2, 3, 4, 5].map(i => `<input aria-label="${i + 1} дн." data-p="${i}" inputmode="decimal" value="${esc(b.p ? b.p[i] : 0)}">`).join('')}</div>
      <div class="f3" style="margin-top:6px"><label>Залог, €<input data-f="dep" inputmode="decimal" value="${esc(b.dep || 0)}"></label><label>Мин. дней<input data-f="min" inputmode="numeric" value="${esc(b.min || 1)}"></label><label>Порядок<input data-f="order" inputmode="numeric" value="${esc(b.order || 0)}"></label><label>Показывать<select data-f="active"><option value="1" ${b.active !== false ? 'selected' : ''}>Да</option><option value="0" ${b.active === false ? 'selected' : ''}>Нет</option></select></label></div>
      <div class="row2"><button class="b r" data-act="saveB">Сохранить</button></div></div>`).join('')}</div>
    <div class="row2"><button class="b" data-act="addB">+ Добавить модель</button></div>`
  }
  function sale() {
    return `<p class="mut" style="margin-top:0">Велосипеды на продажу. Видны на сайте в разделе «En venta», когда стоит «Показывать».</p>
    <div class="list">${SALE.map(s => `<div class="card" data-s="${esc(s.id)}">${photoBox(s.photo, 'sale', s.id)}
      <div class="f3" style="margin-top:8px"><label>Модель<input data-f="title" value="${esc(s.title)}" maxlength="60"></label><label>Размер<input data-f="size" value="${esc(s.size)}" maxlength="20"></label><label>Состояние<select data-f="cond"><option value="new" ${s.cond === 'new' ? 'selected' : ''}>Новый</option><option value="used" ${s.cond !== 'new' ? 'selected' : ''}>Б/у</option></select></label>
      <label>Цена, €<input data-f="price" inputmode="decimal" value="${esc(s.price || 0)}"></label><label>Показывать<select data-f="active"><option value="1" ${s.active !== false ? 'selected' : ''}>Да</option><option value="0" ${s.active === false ? 'selected' : ''}>Нет</option></select></label></div>
      <div class="row2"><button class="b r" data-act="saveS">Сохранить</button><button class="b g" data-act="delS">Удалить</button></div></div>`).join('') || '<p class="mut">Пока ничего</p>'}</div>
    <div class="row2"><button class="b" data-act="addS">+ Добавить велосипед на продажу</button></div>`
  }
  function settings() {
    return `<div class="card" style="max-width:640px"><div class="f3"><label>Телефон (как показать)<input id="sPh" value="${esc(SET.phone || '')}" maxlength="24"></label><label>WhatsApp (только цифры, с кодом страны)<input id="sWa" value="${esc(SET.wa || '')}" inputmode="numeric" maxlength="15"></label></div>
      <label style="margin-top:8px">Адрес магазина<input id="sAd" value="${esc(SET.addr || '')}" maxlength="120"></label>
      <div class="f3" style="margin-top:8px"><label>Доставка 1 велосипеда, € (0 = «уточняется»)<input id="sD1" inputmode="decimal" value="${esc(SET.del1 || 0)}"></label><label>Бесплатная отмена, часов<input id="sCa" inputmode="numeric" value="${esc(SET.cancel || 48)}"></label></div>
      <div class="row2"><button class="b r" data-act="saveSet">Сохранить</button></div></div>
      <h2>Безопасность</h2><div class="card mut" style="max-width:640px">Админку видят только редакторы и владелец страницы. Клиенты могут только создавать брони и заявки, читать их не могут. Все тексты из базы экранируются, фото принимаются только из хранилища сайта.</div>`
  }

  function render() {
    const tabs = [['sum', 'Сводка'], ['ord', 'Заказы' + (ORD.filter(o => o.status === 'new').length ? ' · ' + ORD.filter(o => o.status === 'new').length : '')], ['rep', 'Ремонт' + (RRQ.filter(x => x.status === 'new').length ? ' · ' + RRQ.filter(x => x.status === 'new').length : '')], ['bk', 'Техника и цены'], ['sale', 'Продажа'], ['set', 'Настройки']];
    root.innerHTML = `<style>${css}</style><div class="ad">${ctx.demo ? '<p class="note" style="margin:0 0 12px">Демо-кабинет: данные хранятся только в вашем браузере, примеры заказов и статистики придуманы для показа. Ваши брони с этого устройства тоже появятся здесь.</p>' : ''}<div class="top"><h1>Кабинет</h1><button class="b g" data-act="reload" style="margin-left:auto">Обновить</button><a class="b g" href="#inicio" style="text-decoration:none">На сайт</a></div>
    <div class="tabs2" role="tablist">${tabs.map(([k, l]) => `<button data-tab="${k}" aria-pressed="${TAB === k}">${esc(l)}</button>`).join('')}</div>
    <div id="aBody">${({ sum, ord: orders, rep: repairs, bk: bikes, sale, set: settings })[TAB]()}</div></div>`;
  }

  async function img(file) {
    const bmp = await createImageBitmap(file); const W = 1200, H = 900, r = Math.max(W / bmp.width, H / bmp.height), sw = W / r, sh = H / r;
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(bmp, (bmp.width - sw) / 2, (bmp.height - sh) / 2, sw, sh, 0, 0, W, H);
    let b = await new Promise(res => c.toBlob(res, 'image/webp', .85)); if (!b || b.type !== 'image/webp') b = await new Promise(res => c.toBlob(res, 'image/jpeg', .85)); return b
  }
  const val = (card, f) => { const e = card.querySelector(`[data-f="${f}"]`); return e ? e.value : '' };

  async function act(a, el) {
    const card = el.closest('[data-o],[data-r],[data-rp],[data-b],[data-s]');
    try {
      if (a === 'reload') { await load(); render(); toast('Обновлено'); return }
      if (a === 'range') { FROM = $('#aF').value || null; TO = $('#aT').value || null; if (FROM && TO && FROM > TO) [FROM, TO] = [TO, FROM]; render(); return }
      if (a === 'saveO') { const id = card.dataset.o, d = { status: val(card, 'status'), advance: num(val(card, 'advance')), depStatus: val(card, 'depStatus'), note: str(val(card, 'note'), 500) }; await patchItem('orders', ORD.find(o => o.id === id), d); toast('Заказ сохранён'); render(); return }
      if (a === 'saveR') { const id = card.dataset.r, d = { status: val(card, 'status'), price: num(val(card, 'price')), note: str(val(card, 'note'), 500) }; await patchItem('rreq', RRQ.find(o => o.id === id), d); toast('Заявка сохранена'); render(); return }
      if (a === 'saveRP') { const id = card.dataset.rp, d = { name: { es: str(val(card, 'es'), 60), en: str(val(card, 'en'), 60), ru: str(val(card, 'ru'), 60) }, from: num(val(card, 'from')), order: num(val(card, 'order')), active: val(card, 'active') === '1' }; await DB.doc('repairs/' + id).set(d); Object.assign(REPL.find(o => o.id === id), d); toast('Сохранено'); ctx.reload(); return }
      if (a === 'delRP') { if (!confirmIn(el)) return; await DB.doc('repairs/' + card.dataset.rp).delete(); REPL = REPL.filter(r => r.id !== card.dataset.rp); render(); ctx.reload(); return }
      if (a === 'addRP') { const ref = DB.collection('repairs').doc(); const d = { name: { es: 'Nuevo servicio', en: 'New service', ru: 'Новая услуга' }, from: 0, order: REPL.length + 1, active: false }; await ref.set(d); REPL.push({ ...d, id: ref.id }); render(); return }
      if (a === 'saveB') { const id = card.dataset.b, p = [...card.querySelectorAll('[data-p]')].map(e => num(e.value)); const old = BK.find(o => o.id === id) || {};
        const d = { ...old, name: { es: str(val(card, 'n_es'), 40), en: str(val(card, 'n_en'), 40), ru: str(val(card, 'n_ru'), 40) }, spec: { es: str(val(card, 's_es'), 80), en: str(val(card, 's_en'), 80), ru: str(val(card, 's_ru'), 80) }, p, dep: num(val(card, 'dep')), min: Math.max(1, Math.min(6, Math.round(num(val(card, 'min'))) || 1)), order: num(val(card, 'order')), active: val(card, 'active') === '1' }; delete d.id;
        await DB.doc('bikes/' + id).set(d); Object.assign(old, d); toast('Модель сохранена'); ctx.reload(); return }
      if (a === 'addB') { const ref = DB.collection('bikes').doc(); const d = { name: { es: 'Nueva bici', en: 'New bike', ru: 'Новая модель' }, spec: { es: '', en: '', ru: '' }, p: [0, 0, 0, 0, 0, 0], dep: 30, min: 1, order: BK.length + 1, active: false, photo: '' }; await ref.set(d); BK.push({ ...d, id: ref.id }); render(); return }
      if (a === 'saveS') { const id = card.dataset.s, old = SALE.find(o => o.id === id) || {}; const d = { ...old, title: str(val(card, 'title'), 60), size: str(val(card, 'size'), 20), cond: val(card, 'cond'), price: num(val(card, 'price')), active: val(card, 'active') === '1' }; delete d.id; await DB.doc('sale/' + id).set(d); Object.assign(old, d); toast('Сохранено'); ctx.reload(); return }
      if (a === 'delS') { if (!confirmIn(el)) return; await DB.doc('sale/' + card.dataset.s).delete(); SALE = SALE.filter(s => s.id !== card.dataset.s); render(); ctx.reload(); return }
      if (a === 'addS') { const ref = DB.collection('sale').doc(); const d = { title: 'Модель', size: '', cond: 'used', price: 0, active: false, photo: '', ts: Date.now() }; await ref.set(d); SALE.unshift({ ...d, id: ref.id }); render(); return }
      if (a === 'saveSet') { const d = { phone: str($('#sPh').value, 24), wa: str($('#sWa').value, 15).replace(/\D/g, ''), addr: str($('#sAd').value, 120), del1: num($('#sD1').value), cancel: Math.round(num($('#sCa').value)) || 48 }; await DB.doc('site/settings').set(d); SET = d; toast('Настройки сохранены'); ctx.reload(); return }
      if (a === 'csv') { const h = ['Создана', 'Город', 'Начало', 'Дней', 'Состав', 'Доставка', 'Имя', 'Телефон', 'Оплата', 'Сумма', 'Аванс', 'Залог', 'Залог статус', 'Статус', 'Заметка'];
        const rows = ORD.map(o => [dt(o.ts), CITY[o.city] || o.city, o.start + ' ' + (o.time || ''), o.days, (o.items || []).map(i => i.q + 'x ' + i.name).join(', '), o.delivery ? o.addr : 'самовывоз', o.name, o.phone, o.pay, o.total, o.advance || 0, o.deposit, DS[o.depStatus] || '', ST[o.status] || '', o.note || '']);
        const t = [h, ...rows].map(r => r.map(x => String(x ?? '').replace(/[\t\n]/g, ' ')).join('\t')).join('\n'); try { await navigator.clipboard.writeText(t); toast('Скопировано: вставьте в Excel или Google Таблицы') } catch (e) { toast('Браузер не дал скопировать') } return }
    } catch (e) { toast('Не сохранилось: ' + (e && e.code || 'ошибка')) }
  }
  async function patchItem(col, item, d) { const ref = DB.doc(col + '/' + item._u), s = await ref.get(); if (!s.exists) throw { code: 'missing' }; const v = JSON.parse(JSON.stringify(s.data())); const list = Array.isArray(v.list) ? v.list : [];
    let k = list.findIndex(x => x.id && x.id === item.id.split(':')[1]); if (k < 0) k = item._i; if (!list[k]) throw { code: 'missing' }; Object.assign(list[k], d); await ref.set({ ...v, list }); Object.assign(item, d) }
  function confirmIn(el) { if (el.dataset.sure) return true; el.dataset.sure = '1'; el.textContent = 'Точно удалить?'; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = 'Удалить' } }, 4000); return false }

  async function upload(inp) {
    const f = inp.files && inp.files[0]; if (!f) return; const [kind, id] = inp.dataset.up.split(':');
    if (!A) { toast('Загрузка фото недоступна для вашей роли'); return }
    if (f.size > 25e6) { toast('Файл больше 25 МБ'); return }
    toast('Обрабатываю фото…');
    try { const blob = await img(f); const r = await A.upload(blob); const url = r.url || ('/_blob/' + r.id);
      if (kind === 'bike') { const b = BK.find(x => x.id === id); const d = { ...b, photo: url }; delete d.id; await DB.doc('bikes/' + id).set(d); b.photo = url }
      else { const s = SALE.find(x => x.id === id); const d = { ...s, photo: url }; delete d.id; await DB.doc('sale/' + id).set(d); s.photo = url }
      render(); ctx.reload(); toast('Фото загружено: ' + Math.round(blob.size / 1024) + ' КБ') } catch (e) { toast('Фото не загрузилось: ' + (e && (e.code || e.message) || '')) }
  }

  async function mount(el, c) {
    root = el; ctx = c; DB = c.DB; esc = c.esc;
    if (!DB) { root.innerHTML = '<div class="wrap" style="padding:40px 16px"><h1>Кабинет</h1><p>База данных недоступна в этом окне. Откройте сайт в claude.ai под своей учётной записью.</p></div>'; return }
    let ok = false; try { const u = await claude.use('user'); ok = u ? !!(await u.canEdit()) : false } catch (e) { ok = false }
    if (!ok) { root.innerHTML = '<div class="wrap" style="padding:40px 16px"><h1>Кабинет</h1><p>Доступ только для владельца и редакторов.</p><p><a href="#inicio">На сайт</a></p></div>'; return }
    try { A = await claude.use('assets') } catch (e) { A = null }
    root.innerHTML = '<div class="wrap" style="padding:40px 16px">Загружаю…</div>';
    await load(); render();
    root.addEventListener('click', e => { const t = e.target.closest('[data-tab],[data-per],[data-act]'); if (!t) return;
      if (t.dataset.tab) { TAB = t.dataset.tab; render(); return } if (t.dataset.per) { PER = +t.dataset.per; FROM = TO = null; render(); return } act(t.dataset.act, t) });
    root.addEventListener('change', e => { const t = e.target; if (t.dataset.up) upload(t);
      if (t.id === 'oS' || t.id === 'oC') { root._of = { ...(root._of || { s: 'all', c: 'all', q: '' }), [t.id === 'oS' ? 's' : 'c']: t.value }; render() } });
    let qt; root.addEventListener('input', e => { if (e.target.id === 'oQ') { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => { root._of = { ...(root._of || { s: 'all', c: 'all', q: '' }), q: v }; render(); const i = root.querySelector('#oQ'); i.focus(); i.setSelectionRange(v.length, v.length) }, 400) } });
  }
  return { mount, refresh: async () => { if (root && DB) { await load(); render() } } };
})();
