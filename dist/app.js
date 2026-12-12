(() => {
  'use strict';
  const C = window.PriceLensCore;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const texts = {
    ru: {
      privacy:'Файлы остаются в вашем браузере',eyebrow:'ПРАЙС ПОСТАВЩИКА ПОД КОНТРОЛЕМ',heading:'Что изменилось в новом прайсе?',intro:'Сравните два файла по артикулу. Проверьте изменения цен и исключения до обновления своего каталога.',demoHint:'Сначала посмотрите, как это работает.',demo:'Открыть демо-пример',demoFoot:'Вымышленные товары · без регистрации',filesHeading:'Выберите файлы и столбцы',limits:'CSV / TSV · до 25 000 строк на файл · 8 МБ',before:'БЫЛО',after:'СТАЛО',oldFile:'Предыдущий прайс',newFile:'Новый прайс',chooseCSV:'Выбрать CSV или TSV',notSelected:'Файл ещё не выбран',encoding:'Кодировка',separator:'Разделитель',auto:'Авто',basis:'Я проверил, что сопоставляемые цены указаны за одинаковую единицу и упаковку, в одной валюте и на одинаковых условиях. Смену упаковки и валюты отмечу соответствующими столбцами.',basisFoot:'Артикулы сравниваются как текст с учётом регистра. Ведущие нули сохраняются. Отсутствие товара в файле не означает прекращение поставок.',compare:'Сравнить прайсы',noUpload:'Файлы не загружаются на сервер. Ничего в исходниках не меняется.',review:'ПРОВЕРКА ПЕРЕД ОБНОВЛЕНИЕМ',resultsHeading:'Изменения и исключения',exportCSV:'Скачать CSV',exportHTML:'Отчёт для печати',search:'Поиск по артикулу или названию',filter:'Статус',status:'Статус',sku:'Артикул',name:'Название',price:'Цена',oldPrice:'Было',newPrice:'Стало',delta:'Разница',notes:'Примечания',noRows:'По этим условиям строк нет.',more:'Показать ещё 200',issueHint:'Дубли и строки с ошибочной ценой не участвуют в сравнении. Исправьте данные в копии файла и повторите проверку.',exportIssues:'Скачать ошибки CSV',file:'Файл',row:'Строка',problem:'Проблема',value:'Значение',scopeHeading:'Узкая проверка с понятными границами',scopeOne:'Для файлов одного поставщика со стабильными артикулами. PriceLens не угадывает, что два разных артикула — один товар.',scopeTwo:'Не конвертирует валюты, единицы и упаковки. Если они изменились, цена помечается как несопоставимая.',scopeThree:'Excel сохраните как CSV UTF-8. XLSX, PDF и сканы в этой версии не поддерживаются. Данные не сохраняются после закрытия страницы.',footer:'Без аккаунта, аналитики и внешних библиотек',sampleOld:'Пример старого CSV',sampleNew:'Пример нового CSV',select:'Выберите столбец',none:'Не указан',numberFormat:'Формат чисел',comma:'Запятая: 1 234,56',point:'Точка: 1,234.56',numberHint:'До 4 знаков после разделителя. Без знаков валюты и формул.',optional:'Дополнительно — в обоих файлах или ни в одном',currency:'Валюта',unit:'Единица',pack:'Упаковка',loaded:'Строк данных',reading:'Читаю файл…',synthetic:'Демо: вымышленные значения',changes:'Все изменения',all:'Все строки',up:'Цена выросла',down:'Цена снизилась',unchanged:'Без изменений',renamed:'Название изменилось',added:'Только в новом',missing:'Не найден в новом',incomparable:'Несопоставимо',excluded:'Артикулов исключено',issues:'Ошибки данных',preview:'Предварительный результат: есть ошибки данных. Исключённые артикулы не входят в сравнение. Для отсутствующих в файле позиций требуется ручная проверка.',zeroBase:'Базовая цена — ноль',changedName:'Название изменилось',printed:'Создано',print:'Печать / сохранить PDF',reportBasis:'Сравнение по текстовому артикулу с учётом регистра. Равенство условий цены подтверждено пользователем. Отсутствие в новом файле не означает прекращение поставок.',allExport:'Экспорт включает все статусы, в том числе строки без изменений; ошибки — отдельным файлом.',shown:'Показано',of:'из',demoPrefix:'Демо',issuesLimit:'В таблице показаны первые 200 ошибок. Полный список — в CSV.',reportWarn:'Есть ошибки данных; результат требует проверки.',noIssues:'Ошибок данных не обнаружено',datesHint:'Даты действия цен, налоги и условия поставки проверьте самостоятельно.',old:'Предыдущий',new:'Новый'
    },
    en: {
      privacy:'Your files stay in your browser',eyebrow:'REVIEW YOUR SUPPLIER UPDATE',heading:'What changed in the new price list?',intro:'Compare two files by SKU. Review price changes and exceptions before updating your catalog.',demoHint:'See a worked example first.',demo:'Try the demo',demoFoot:'Fictional products · no signup',filesHeading:'Choose files and columns',limits:'CSV / TSV · up to 25,000 rows per file · 8 MB',before:'BEFORE',after:'AFTER',oldFile:'Previous price list',newFile:'New price list',chooseCSV:'Choose a CSV or TSV',notSelected:'No file selected',encoding:'Encoding',separator:'Delimiter',auto:'Auto',basis:'I have checked that matched prices use the same currency, unit, pack size and price basis. I will map currency, unit and pack columns where these can change.',basisFoot:'SKUs are trimmed and matched as case-sensitive text. Leading zeros are preserved. Missing from a file does not mean discontinued.',compare:'Compare price lists',noUpload:'Files are not uploaded. Source files are never modified.',review:'REVIEW BEFORE YOU UPDATE',resultsHeading:'Changes and exceptions',exportCSV:'Download CSV',exportHTML:'Printable report',search:'Search by SKU or product name',filter:'Status',status:'Status',sku:'SKU',name:'Product name',price:'Price',oldPrice:'Before',newPrice:'After',delta:'Difference',notes:'Notes',noRows:'No rows match these filters.',more:'Show 200 more',issueHint:'Duplicate SKUs and invalid prices are excluded. Fix the data in a copy of the file, then compare again.',exportIssues:'Download issues CSV',file:'File',row:'Row',problem:'Issue',value:'Value',scopeHeading:'A focused check with clear limits',scopeOne:'For one supplier with stable SKUs. PriceLens does not guess whether different SKUs refer to the same product.',scopeTwo:'No currency, unit or pack conversions. Changes to mapped fields are flagged as incomparable.',scopeThree:'Export Excel as CSV UTF-8 first. XLSX, PDF and scans are not supported yet. Data is cleared when you close the page.',footer:'No account, analytics or external libraries',sampleOld:'Previous CSV example',sampleNew:'New CSV example',select:'Choose a column',none:'Not mapped',numberFormat:'Number format',comma:'Comma: 1 234,56',point:'Point: 1,234.56',numberHint:'Up to 4 decimal places. No currency symbols or formulas.',optional:'Optional — map in both files or neither',currency:'Currency',unit:'Unit',pack:'Pack size',loaded:'Data rows',reading:'Reading file…',synthetic:'Demo: fictional values',changes:'All changes',all:'All rows',up:'Price increased',down:'Price decreased',unchanged:'Unchanged',renamed:'Name changed',added:'Only in new file',missing:'Not found in new',incomparable:'Incomparable',excluded:'SKUs excluded',issues:'Data issues',preview:'Preliminary result: data issues found. Excluded SKUs are not compared. Items missing from either file need manual review.',zeroBase:'Previous price is zero',changedName:'Name changed',printed:'Created',print:'Print / save PDF',reportBasis:'Matched by trimmed, case-sensitive SKU. Equal price basis confirmed by the user. Missing from the new file does not mean discontinued.',allExport:'CSV export includes every status, including unchanged rows. Data issues are exported separately.',shown:'Showing',of:'of',demoPrefix:'Demo',issuesLimit:'The first 200 issues are shown. Download the CSV for the complete list.',reportWarn:'Data issues found; review this result.',noIssues:'No data issues found',datesHint:'Check effective dates, taxes and delivery terms separately.',old:'Previous',new:'New'
    }
  };
  const errors = {
    ru:{NO_DELIMITER:'Не определён разделитель. Выберите его вручную; нужно минимум два столбца.',EMPTY_FILE:'Файл пуст.',FILE_TOO_LARGE:'Файл больше 8 МБ.',TOO_MANY_ROWS:'В файле больше 25 000 строк данных.',TOO_FEW_COLUMNS:'Нужно минимум два столбца.',EMPTY_HEADER:'В заголовке есть пустой столбец.',DUPLICATE_HEADER:'Названия столбцов повторяются. Сделайте заголовки уникальными.',NO_DATA:'После заголовка нет данных.',UNCLOSED_QUOTE:'Не закрыта кавычка в CSV.',AFTER_QUOTE:'Недопустимый символ после закрывающей кавычки.',UNEXPECTED_QUOTE:'Кавычка внутри неэкранированного поля.',MAPPING_REQUIRED:'Укажите столбцы артикула и цены в обоих файлах.',MAPPING_REUSED:'Один столбец выбран для нескольких полей.',PAIR_MAPPING:'Валюту, единицу и упаковку нужно выбрать в обоих файлах или ни в одном.',CONFIRM_BASIS:'Подтвердите одинаковые условия цены.',COLUMN_COUNT:'Число столбцов отличается от заголовка',EMPTY_SKU:'Пустой артикул',DUPLICATE_SKU:'Дублирующийся артикул: все его строки исключены',EMPTY_NUMBER:'Цена не указана',INVALID_NUMBER:'Цена не соответствует выбранному формату',NEGATIVE_PRICE:'Отрицательная цена',NUMBER_TOO_LARGE:'Слишком большое значение цены',EMPTY_METADATA:'Пустое значение сопоставляемого поля',BAD_ENCODING:'Не удалось прочитать кодировку. Попробуйте Windows-1251 или экспорт CSV UTF-8.',UNSUPPORTED:'Поддерживаются только CSV, TSV и TXT. Экспортируйте Excel в CSV UTF-8.',GENERIC:'Не удалось обработать файл. Проверьте формат и попробуйте снова.'},
    en:{NO_DELIMITER:'Delimiter not detected. Choose it manually; at least two columns are required.',EMPTY_FILE:'The file is empty.',FILE_TOO_LARGE:'The file exceeds 8 MB.',TOO_MANY_ROWS:'The file exceeds 25,000 data rows.',TOO_FEW_COLUMNS:'At least two columns are required.',EMPTY_HEADER:'A header is empty.',DUPLICATE_HEADER:'Duplicate column names. Use unique headers.',NO_DATA:'No data rows after the header.',UNCLOSED_QUOTE:'An opening quote is not closed.',AFTER_QUOTE:'Unexpected character after a closing quote.',UNEXPECTED_QUOTE:'Unexpected quote in an unquoted field.',MAPPING_REQUIRED:'Map SKU and price columns in both files.',MAPPING_REUSED:'The same column is mapped to multiple fields.',PAIR_MAPPING:'Map currency, unit and pack in both files or neither.',CONFIRM_BASIS:'Confirm the same price basis.',COLUMN_COUNT:'Column count differs from the header',EMPTY_SKU:'Empty SKU',DUPLICATE_SKU:'Duplicate SKU: all matching rows excluded',EMPTY_NUMBER:'Missing price',INVALID_NUMBER:'Price does not match the selected number format',NEGATIVE_PRICE:'Negative price',NUMBER_TOO_LARGE:'Price is too large',EMPTY_METADATA:'Mapped metadata is empty',BAD_ENCODING:'Cannot decode this encoding. Try Windows-1251 or export as CSV UTF-8.',UNSUPPORTED:'Only CSV, TSV and TXT are supported. Export Excel as CSV UTF-8.',GENERIC:'Could not process the file. Check its format and try again.'}
  };
  errors.ru.MIXED_INPUTS='Загрузите оба своих файла: нельзя сравнивать реальный прайс с демонстрационным.';
  errors.en.MIXED_INPUTS='Load both of your files: a real price list cannot be compared with a demo file.';
  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ru';
  const state = { old:{doc:null,map:null,file:null,name:'',format:'comma',token:0,raw:null}, new:{doc:null,map:null,file:null,name:'',format:'comma',token:0,raw:null}, result:null, limit:200 };
  const t = key => texts[lang][key] || key;
  Object.assign(texts.ru, {demo:'Посмотреть готовый пример',demoHint:'Готовый отчёт за один клик.',demoFoot:'Вымышленные товары · без файлов и регистрации',demoResult:'Демо-результат · вымышленные данные',demoBasis:'Демонстрационные файлы: одинаковая основа цен задана в примере. Это вымышленные данные.'});
  Object.assign(texts.en, {demo:'View a worked example',demoHint:'A ready-made report in one click.',demoFoot:'Fictional products · no files or signup',demoResult:'Demo result · fictional data',demoBasis:'Demo files: the sample defines a matching price basis. These are fictional data.'});
  const errorText = error => (errors[lang][error.code] || errors[lang].GENERIC) + (error.line ? ` (${t('row')}: ${error.line})` : '');
  const samples = {
    old:'Артикул;Название;Цена;Валюта;Единица;Упаковка\r\n001;Кисть;100,00;RUB;шт;1\r\n002;Клей;75,00;RUB;шт;1\r\n003;Кабель;250,00;RUB;м;1\r\n004;Футляр;500,00;RUB;шт;1\r\n005;Краска;900,00;RUB;л;1л\r\n006;Дрель;1600,00;RUB;шт;1\r\n006;Дрель дубль;1750,00;RUB;шт;1\r\n007;Ключ;0;RUB;шт;1\r\n008;Лента;45,00;RUB;шт;1\r\n',
    new:'Артикул;Название;Цена;Валюта;Единица;Упаковка\r\n001;Кисть;115,00;RUB;шт;1\r\n002;Клей;65,00;RUB;шт;1\r\n003;Кабель;250,00;RUB;м;1\r\n005;Краска;950,00;RUB;л;5л\r\n006;Дрель;1700,00;RUB;шт;1\r\n007;Ключ;20,00;RUB;шт;1\r\n008;Лента;по запросу;RUB;шт;1\r\n009;Адаптер;300,00;RUB;шт;1\r\n'
  };
  function invalidate() { state.result=null; state.resultIsDemo=false; $('results').hidden=true; $('global-message').hidden=true; updateButton(); }
  function updateButton() {
    $('compare').disabled = !($('confirm-basis').checked && state.old.doc && state.new.doc &&
      state.old.map?.sku>=0 && state.old.map?.price>=0 && state.new.map?.sku>=0 && state.new.map?.price>=0);
  }
  function renderMapping(side) {
    const s=state[side], target=$(`${side}-mapping`);
    if (!s.doc) { target.innerHTML=''; return; }
    function select(key,required=false) {
      const value=s.map[key] ?? -1;
      return `<label class="map-field ${required?'required':''}"><span>${esc(t(key))}</span><select data-side="${side}" data-field="${key}" aria-label="${esc(t(side)+' '+t(key))}"><option value="-1">${esc(t(required?'select':'none'))}</option>${s.doc.headers.map((h,i)=>`<option value="${i}" ${value===i?'selected':''}>${esc(h)}</option>`).join('')}</select></label>`;
    }
    target.innerHTML=`<div class="map-grid">${select('sku',true)}${select('price',true)}${select('name')}</div><label class="number-field"><span>${esc(t('numberFormat'))}</span><select data-side="${side}" data-format="true" aria-label="${esc(t(side)+' '+t('numberFormat'))}"><option value="comma" ${s.format==='comma'?'selected':''}>${esc(t('comma'))}</option><option value="point" ${s.format==='point'?'selected':''}>${esc(t('point'))}</option></select></label><p class="number-hint">${esc(t('numberHint'))}</p><p class="optional-label">${esc(t('optional'))}</p><div class="map-grid">${select('currency')}${select('unit')}${select('pack')}</div>`;
    target.querySelectorAll('select').forEach(el=>el.addEventListener('change',()=>{
      if (el.dataset.format) s.format=el.value; else s.map[el.dataset.field]=Number(el.value);
      invalidate();
    }));
  }
  function message(side,text,isError=false) {
    const el=$(`${side}-message`);el.textContent=text;el.classList.toggle('error',isError);
  }
  async function loadFile(side) {
    const s=state[side],token=++s.token;
    s.doc=null;s.map=null;invalidate();
    if (!s.file) { renderMapping(side);message(side,'');return; }
    $(`${side}-filename`).textContent=s.file.name;
    message(side,t('reading'));
    try {
      if (s.file.size>C.MAX_CHARS) throw {code:'FILE_TOO_LARGE'};
      if (!/\.(csv|tsv|txt)$/i.test(s.file.name)) throw {code:'UNSUPPORTED'};
      const bytes=await s.file.arrayBuffer();
      if (token!==s.token) return;
      let raw;
      try { raw=new TextDecoder($(`${side}-encoding`).value,{fatal:true}).decode(bytes); }
      catch { throw {code:'BAD_ENCODING'}; }
      const delim=$(`${side}-delimiter`).value;
      const doc=C.parseCSV(raw,delim==='tab'?'\t':delim);
      s.doc=doc;s.map=C.guessMapping(doc.headers);s.name=s.file.name;s.raw=null;
      message(side,`${t('loaded')}: ${doc.rows.length.toLocaleString(lang)}`);
    } catch (e) { message(side,errorText(e),true); }
    renderMapping(side);updateButton();
  }
  function notes(r) {
    const parts=[];
    if (r.reasons.length) {
      for (const key of r.reasons) {
        const k=key[0].toUpperCase()+key.slice(1);
        parts.push(`${t(key)}: ${r['old'+k]} / ${r['new'+k]}`);
      }
    }
    if (r.oldPrice==='0' && r.newPrice!=='' && r.status!=='incomparable') parts.push(t('zeroBase'));
    if (r.nameChanged) parts.push(t('changedName'));
    if (r.oldLine || r.newLine) parts.push(`${t('row')}: ${r.oldLine||'—'} / ${r.newLine||'—'}`);
    return parts.join(' · ');
  }
  const money = value => value===''?'—':value.replace('.',lang==='ru'?',':'.');
  function tableRow(r) {
    return `<tr><td><span class="badge ${r.status}">${esc(t(r.status))}</span></td><td class="sku-code">${esc(r.sku)}</td><td>${esc(r.name)}</td><td>${esc(money(r.oldPrice))}</td><td>${esc(money(r.newPrice))}</td><td>${esc(money(r.delta))}</td><td>${r.percent===null?'—':esc(r.percent.toFixed(2).replace('.',lang==='ru'?',':'.'))+'%'}</td><td>${esc(notes(r))}</td></tr>`;
  }
  function renderRows() {
    if (!state.result) return;
    const query=$('search').value.toLocaleLowerCase().trim(),filter=$('status-filter').value;
    const rows=state.result.rows.filter(r=>(filter==='all'||filter==='changes'&&r.status!=='unchanged'||r.status===filter) &&
      (!query||(r.sku+' '+r.name+' '+r.oldName).toLocaleLowerCase().includes(query)));
    $('result-body').innerHTML=rows.slice(0,state.limit).map(tableRow).join('');
    $('empty-results').hidden=rows.length!==0;
    $('visible-count').textContent=`${t('shown')} ${Math.min(rows.length,state.limit)} ${t('of')} ${rows.length}`;
    $('show-more').hidden=rows.length<=state.limit;
    $('pagination-note').textContent=t('allExport');
  }
  function renderResult() {
    if (!state.result) return;
    const result=state.result;
    $('results').hidden=false;
    $('result-caption').textContent=`${state.resultIsDemo?t('demoResult')+' · ':''}${state.old.name} (${result.oldRows}) / ${state.new.name} (${result.newRows})`;
    const summary=[['up',result.counts.up],['down',result.counts.down],['added',result.counts.added],['missing',result.counts.missing],['incomparable',result.counts.incomparable],['excluded',result.counts.excluded]];
    $('summary').innerHTML=summary.map(([key,n])=>`<div class="metric ${key==='excluded'||key==='incomparable'?'alert':key==='down'?'good':''}"><strong>${n}</strong><span>${esc(t(key))}</span></div>`).join('');
    $('result-warning').hidden=result.issues.length===0;
    $('result-warning').textContent=t('preview');
    const filter=$('status-filter').value||'changes';
    $('status-filter').innerHTML=['changes','all','up','down','added','missing','incomparable','renamed','unchanged'].map(k=>`<option value="${k}" ${k===filter?'selected':''}>${esc(t(k))}</option>`).join('');
    $('issues-summary').textContent=`${t('issues')}: ${result.issues.length}`;
    $('issues-panel').hidden=result.issues.length===0;
    $('issues-body').innerHTML=result.issues.slice(0,200).map(r=>`<tr><td>${esc(t(r.side))}</td><td>${esc(r.line)}</td><td class="sku-code">${esc(r.sku)}</td><td>${esc(errors[lang][r.code]||r.code)}</td><td>${esc(r.value)}</td></tr>`).join('');
    if (result.issues.length>200) $('issues-summary').textContent+=` · ${t('issuesLimit')}`;
    renderRows();
  }
  function download(name,content,type) {
    const url=URL.createObjectURL(new Blob([content],{type}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function reportHTML() {
    const result=state.result;
    const heads=['status','sku','name','oldPrice','newPrice','delta','%','notes'].map(k=>`<th>${esc(t(k))}</th>`).join('');
    const issues=result.issues.map(r=>`<tr><td>${esc(t(r.side))}</td><td>${esc(r.line)}</td><td>${esc(r.sku)}</td><td>${esc(errors[lang][r.code]||r.code)}</td><td>${esc(r.value)}</td></tr>`).join('');
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PriceLens report</title><style>body{font:14px/1.5 system-ui,sans-serif;color:#172e40;margin:32px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{text-align:left;padding:8px;border:1px solid #dce4ec;vertical-align:top}th{background:#edf3f7}h1{font-size:26px}p{max-width:1000px}.warning{background:#fff0d6;padding:12px}.badge{font-weight:bold}td{overflow-wrap:anywhere}@media print{body{margin:0}thead{display:table-header-group}tr{break-inside:avoid}}</style></head><body><h1>PriceLens — ${esc(t('resultsHeading'))}</h1><p>${esc(state.old.name)} / ${esc(state.new.name)}</p><p>${esc(t('printed'))}: ${esc(new Date().toLocaleString(lang))}</p><p>${esc(t(state.resultIsDemo?'demoBasis':'reportBasis'))} ${esc(t('datesHint'))}</p><p class="warning">${esc(t(result.issues.length?'reportWarn':'noIssues'))} · ${esc(t('excluded'))}: ${result.counts.excluded}</p><table><thead><tr>${heads}</tr></thead><tbody>${result.rows.map(tableRow).join('')}</tbody></table><h2>${esc(t('issues'))}: ${result.issues.length}</h2><table><thead><tr>${['file','row','sku','problem','value'].map(k=>`<th>${esc(t(k))}</th>`).join('')}</tr></thead><tbody>${issues}</tbody></table><p>PriceLens prototype v0.1 · ${esc(t('noUpload'))}</p></body></html>`;
  }
  function renderLanguage() {
    document.documentElement.lang=lang;$('language').value=lang;
    document.title=lang==='ru'?'PriceLens — сравнение прайс-листов':'PriceLens — supplier price comparison';
    document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
    $('search').placeholder=t('search');
    for (const side of ['old','new']) {
      renderMapping(side);
      if (state[side].doc) message(side,`${t('loaded')}: ${state[side].doc.rows.length.toLocaleString(lang)}${state[side].raw?' · '+t('synthetic'):''}`);
    }
    renderResult();
  }
  for (const side of ['old','new']) {
    $(`${side}-file`).addEventListener('change',e=>{
      const s=state[side];s.file=e.target.files[0]||null;s.raw=null;
      if (!s.file) {s.name='';$(`${side}-filename`).textContent=t('notSelected');}
      loadFile(side);
    });
    for (const field of ['encoding','delimiter']) $(`${side}-${field}`).addEventListener('change',()=>{
      if (state[side].file) loadFile(side);
      else if (state[side].raw) {
        try { const val=$(`${side}-delimiter`).value;state[side].doc=C.parseCSV(state[side].raw,val==='tab'?'\t':val);state[side].map=C.guessMapping(state[side].doc.headers);message(side,`${t('loaded')}: ${state[side].doc.rows.length}`); }
        catch(e) {state[side].doc=null;message(side,errorText(e),true);}
        renderMapping(side);invalidate();
      }
    });
  }
  $('confirm-basis').addEventListener('change',()=>{invalidate();});
  $('demo').addEventListener('click',()=>{
    for (const side of ['old','new']) {
      let raw=samples[side];
      if(lang==='en') {
        const words={'Артикул':'SKU','Название':'Name','Цена':'Price','Валюта':'Currency','Единица':'Unit','Упаковка':'Pack','Дрель дубль':'Drill duplicate','Кисть':'Brush','Клей':'Glue','Кабель':'Cable','Футляр':'Case','Краска':'Paint','Дрель':'Drill','Ключ':'Key','Лента':'Tape','Адаптер':'Adapter','по запросу':'ask for price','RUB':'USD','шт':'pc','1л':'1L','5л':'5L',';л;':';L;',';м;':';m;'};
        for(const [a,b] of Object.entries(words))raw=raw.split(a).join(b);
      }
      const s=state[side];s.token++;s.file=null;s.raw=raw;s.doc=C.parseCSV(s.raw);s.map=C.guessMapping(s.doc.headers);s.name=`${t('demoPrefix')}-${side}.csv`;s.format='comma';
      $(`${side}-file`).value='';$(`${side}-filename`).textContent=s.name;$(`${side}-encoding`).value='utf-8';$(`${side}-delimiter`).value='auto';
      message(side,`${t('loaded')}: ${s.doc.rows.length} · ${t('synthetic')}`);renderMapping(side);
    }
    $('confirm-basis').checked=false;invalidate();
    comparePrices(true);
  });
  function comparePrices(isDemo=false) {
    try {
      const oldIsDemo=state.old.raw!==null,newIsDemo=state.new.raw!==null;
      if(oldIsDemo!==newIsDemo) throw {code:'MIXED_INPUTS'};
      const usesDemo=oldIsDemo&&newIsDemo;
      state.result=C.compare(state.old.doc,state.new.doc,state.old.map,state.new.map,{confirmBasis:(isDemo&&usesDemo)||$('confirm-basis').checked,oldFormat:state.old.format,newFormat:state.new.format});
      state.resultIsDemo=usesDemo;
      state.limit=200;$('search').value='';$('status-filter').innerHTML='';$('global-message').hidden=true;renderResult();
    } catch(e) {state.result=null;$('results').hidden=true;$('global-message').textContent=errorText(e);$('global-message').hidden=false;return;}
    // Scrolling is optional: a browser animation issue must not discard the report.
    try { $('results').scrollIntoView({behavior:'auto',block:'start'}); } catch {}
    try { $('results-heading').focus({preventScroll:true}); } catch {}
  }
  $('compare').addEventListener('click',()=>comparePrices());
  $('language').addEventListener('change',e=>{lang=e.target.value;renderLanguage();});
  $('search').addEventListener('input',()=>{state.limit=200;renderRows();});
  $('status-filter').addEventListener('change',()=>{state.limit=200;renderRows();});
  $('show-more').addEventListener('click',()=>{state.limit+=200;renderRows();});
  const downloadName = suffix => `pricelens-${state.resultIsDemo?'demo-':''}${suffix}`;
  $('export-csv').addEventListener('click',()=>{if(state.result)download(downloadName('comparison.csv'),C.exportCSV(state.result),'text/csv;charset=utf-8');});
  $('export-issues').addEventListener('click',()=>{if(state.result)download(downloadName('issues.csv'),C.exportIssuesCSV(state.result),'text/csv;charset=utf-8');});
  $('export-html').addEventListener('click',()=>{if(state.result)download(downloadName('report.html'),reportHTML(),'text/html;charset=utf-8');});
  renderLanguage();updateButton();
})();
