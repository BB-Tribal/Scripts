/************************/
/*    InspectRaba.js    */
/*     Versión 1.7      */
/*   by Rabagalan73    */
/************************/

// ─────────────────────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DEL MUNDO
//  numUnits: 10 = sin arqueros | 12 = con arqueros
// ─────────────────────────────────────────────────────────────────────────────
var IR_CONFIG = {
    numUnits:       10,    // Unidades en este mundo
    farmVillage:    20000, // Pop disponible para tropas en un pueblo estándar
    regenInfDay:    700,   // Infantería regenerada por día (estimación media)
    regenCavDay:    600,   // Caballería regenerada por día (estimación media)
    cavAvgFarm:     4.5,   // Coste medio de pop por unidad de caballería
    fakeThreshold:  2000,  // Pop mínima enviada para considerar el informe informativo (no fake)

    // Valores iniciales (después se recuerda lo que elijas en el panel)
    analyzeNotes:   false, // "Analizar notas"
    stripReturn:    true,  // "Quitar return" al marcar con 💥 / ✔️
    theme:          'dark',// 'dark' | 'light'
    compact:        false, // Vista compacta (una línea por ataque)
    minimized:      false, // Panel minimizado a una barra
};

// Coste de granja según número de unidades del mundo
//                     lanza sword  hacha  espía  cab.lig  cab.pes  ariete  catap  palad  noble
var IR_FARM_10 = [     1,    1,     1,     2,     4,       6,       5,      8,     10,    100  ];
//                     lanza sword  hacha  arqu   espía    cab.lig  arq.m   cab.p  ariete catap  palad  noble
var IR_FARM_12 = [     1,    1,     1,     1,     2,       4,       5,      6,     5,     8,     10,    100  ];

// Índices ofensivos (para calcular % de off) por orden de unidades
//  10u: hacha(2), espía(3), cab.lig(4), cab.pes(5), ariete(6), catap(7), palad(8)
var IR_OFF_IDX_10 = [2, 3, 4, 5, 6, 7, 8];
var IR_OFF_IDX_12 = [2, 3, 4, 5, 6, 7, 8, 9, 10];

// Texto del quickedit-label → índice de unidad requerida (para desambiguar el parser)
var IR_LABEL_REQUIRED_10 = {
    'Ariete': 6, 'Hacha': 2, 'Lanza': 0, 'Espada': 1,
    'Caball': 4, 'Pesada': 5, 'Catap': 7, 'Noble': 9,
};
var IR_LABEL_REQUIRED_12 = {
    'Ariete': 8, 'Hacha': 2, 'Lanza': 0, 'Espada': 1,
    'Arquer': 3, 'Caball': 5, 'Pesada': 7, 'Catap': 9, 'Noble': 11,
};

// Tipos de pueblo → estilo visual
var IR_TYPES = {
    off:           { label: 'OFF',          color: '#c62828', bg: 'rgba(198,40,40,0.13)'  },
    off_blindado:  { label: 'OFF BLIND.',  color: '#8b0000', bg: 'rgba(139,0,0,0.18)'    },
    deff:          { label: 'DEFF',         color: '#1565c0', bg: 'rgba(21,101,192,0.11)' },
    deff_blindado: { label: 'DEFF BLIND.',  color: '#0d47a1', bg: 'rgba(13,71,161,0.17)'  },
    deff_chance:   { label: 'DEFF ★',      color: '#1976d2', bg: 'rgba(25,118,210,0.11)' },
    mixto:         { label: 'MIXTO',        color: '#2e7d32', bg: 'rgba(46,125,50,0.11)'  },
    empty:         { label: 'VACÍO',        color: '#777',    bg: 'rgba(120,120,120,0.08)'},
    barbarian:     { label: 'ABND.',        color: '#777',    bg: 'rgba(120,120,120,0.08)'},
    unknown:       { label: '?',            color: '#888',    bg: 'rgba(100,100,100,0.08)'},
    sin_nota:      { label: 'SIN NOTA',     color: '#8a8a8a', bg: 'rgba(150,150,150,0.06)'},
};

// ─────────────────────────────────────────────────────────────────────────────
//  UTILIDADES: preferencias (localStorage) y escape HTML
// ─────────────────────────────────────────────────────────────────────────────

function irLoadPref(key, def) {
    try { var v = localStorage.getItem(key); return v === null ? def : v; }
    catch (e) { return def; }
}

function irSavePref(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
}

function irEsc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ─────────────────────────────────────────────────────────────────────────────
//  DETECCIÓN DE ATAQUES YA RENOMBRADOS
//  Prefijos: [❓] etiquetado por el script | [💥] estampado | [✔️] pasa de largo
// ─────────────────────────────────────────────────────────────────────────────

function irIsRenamed(text) {
    return /^\s*\[(❓|💥|✔)\uFE0F?\]/.test(text || '');
}

// Quita el "| return dd.mm hh:mm:ss" del final del nombre de la orden
function irRemoveReturnSuffix(text) {
    return (text || '').replace(/\s*\|\s*return\b.*$/i, '').trim();
}

// ─────────────────────────────────────────────────────────────────────────────
//  PARSER DE TROPAS: divide string concatenado en N enteros sin ceros iniciales
// ─────────────────────────────────────────────────────────────────────────────

function irDFS(str, pos, remaining, current, results, minVals) {
    if (results.length >= 4) return;
    if (pos === str.length && remaining === 0) {
        if (!minVals || current.every(function(v, i){ return v >= (minVals[i] || 0); }))
            results.push(current.slice());
        return;
    }
    if (pos >= str.length || remaining === 0) return;

    var maxLen = str.length - pos - (remaining - 1);
    for (var len = 1; len <= Math.min(maxLen, 6); len++) {
        var token = str.substring(pos, pos + len);
        if (len > 1 && token[0] === '0') break; // sin ceros iniciales
        var val = parseInt(token, 10);
        if (val > 99999) break;
        current.push(val);
        irDFS(str, pos + len, remaining - 1, current, results, minVals);
        current.pop();
    }
}

function irSplitUnitString(str, numUnits, minVals) {
    if (!str || str.length === 0) return null;
    var results = [];
    irDFS(str, 0, numUnits, [], results, minVals || null);
    return results.length > 0 ? results : null;
}

// Elige la mejor solución entre los candidatos usando la unidad requerida por el label
function irPickBestSplit(candidates, requiredIdx) {
    if (!candidates || candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0];
    if (requiredIdx != null) {
        var filtered = candidates.filter(function(c){ return c[requiredIdx] > 0; });
        if (filtered.length === 1) return filtered[0];
        if (filtered.length > 0) return filtered[0];
    }
    return candidates[0];
}

// Calcula el coste de granja de un array de unidades
function irCalcFarm(units, farmArr) {
    return units.reduce(function(sum, v, i){ return sum + v * (farmArr[i] || 0); }, 0);
}

// ─────────────────────────────────────────────────────────────────────────────
//  EXTRACCIÓN DE BLOQUES DE TROPAS DESDE EL TOOLTIP
// ─────────────────────────────────────────────────────────────────────────────

function irExtractTroopBlocks(noteTitle) {
    var cantArr = [], perdArr = [];
    var cantRe  = /Cantidad:\s*(\d{5,})/g;
    var perdRe  = /Pérdidas:\s*(\d+)/g;
    var m;
    while ((m = cantRe.exec(noteTitle)) !== null) cantArr.push(m[1]);
    while ((m = perdRe.exec(noteTitle)) !== null) perdArr.push(m[1]);

    if (cantArr.length === 0) return null;

    // Nombre del atacante en el informe incrustado
    var attNameMatch = noteTitle.match(/Atacante:\s*\n?\s*(.+?)(?:\n|$)/);
    var attName = attNameMatch ? attNameMatch[1].trim() : null;

    return {
        attacker: { cant: cantArr[0] || '', perd: perdArr[0] || '0' },
        defender: { cant: cantArr[1] || '', perd: perdArr[1] || '0' },
        attackerName: attName,
    };
}

// ─────────────────────────────────────────────────────────────────────────────
//  ANÁLISIS DE TROPAS SUPERVIVIENTES
// ─────────────────────────────────────────────────────────────────────────────

function irAnalyzeTroops(noteTitle, playerName, unitLabel) {
    var n      = IR_CONFIG.numUnits;
    var farmArr = n === 12 ? IR_FARM_12 : IR_FARM_10;
    var offIdx  = n === 12 ? IR_OFF_IDX_12 : IR_OFF_IDX_10;
    var labelMap = n === 12 ? IR_LABEL_REQUIRED_12 : IR_LABEL_REQUIRED_10;

    var blocks = irExtractTroopBlocks(noteTitle);
    if (!blocks) return null;

    // Determinar si la aldea analizada es el atacante o defensor en el informe
    var useBlock = null;
    if (blocks.attackerName && playerName &&
        blocks.attackerName.toLowerCase().trim() === playerName.toLowerCase().trim()) {
        useBlock = blocks.attacker;
    } else {
        useBlock = blocks.attacker; // default: usar bloque atacante
    }

    if (!useBlock || !useBlock.cant || useBlock.cant.length === 0) return null;

    // Parsear pérdidas primero para usarlas como restricción
    var perdResults = irSplitUnitString(useBlock.perd, n, null);
    var perdUnits   = perdResults ? perdResults[0] : null;

    // Parsear cantidad con restricción mínima = pérdidas
    var cantResults = irSplitUnitString(useBlock.cant, n, perdUnits);
    if (!cantResults || cantResults.length === 0) return null;

    // Determinar la unidad requerida por el label del ataque actual
    var requiredIdx = null;
    for (var key in labelMap) {
        if (unitLabel && unitLabel.toLowerCase().indexOf(key.toLowerCase()) !== -1) {
            requiredIdx = labelMap[key];
            break;
        }
    }

    var cantUnits = irPickBestSplit(cantResults, requiredIdx);
    if (!cantUnits) return null;

    // Supervivientes = Cantidad - Pérdidas
    var survivors = cantUnits.map(function(v, i){
        return Math.max(0, v - (perdUnits ? (perdUnits[i] || 0) : 0));
    });

    // Farm de supervivientes (solo unidades ofensivas)
    var survivorFarm = 0;
    offIdx.forEach(function(i){ survivorFarm += survivors[i] * (farmArr[i] || 0); });

    // Farm total enviada (atacante)
    var totalFarm = 0;
    offIdx.forEach(function(i){ totalFarm += cantUnits[i] * (farmArr[i] || 0); });

    var survivorPct = IR_CONFIG.farmVillage > 0
        ? Math.min(100, Math.round(survivorFarm / IR_CONFIG.farmVillage * 100))
        : 0;

    return {
        survivors: survivors,
        cantUnits: cantUnits,
        survivorFarm: survivorFarm,
        survivorPct: survivorPct,
        totalFarm: totalFarm,
        ambiguous: cantResults.length > 1,
    };
}

// ─────────────────────────────────────────────────────────────────────────────
//  PARSER DE NOTA
// ─────────────────────────────────────────────────────────────────────────────

function irParseNote(title) {
    var r = {
        hasNote: false, type: 'sin_nota',
        battleDate: null, battleDaysAgo: null,
        outcome: null, outcomePlayer: null,
        points: null, blindajePop: null,
    };
    if (!title || title.trim() === '') return r;
    if (!title.includes('ANALISIS DE PUEBLO') && !title.includes('ANÁLISIS DE PUEBLO')) return r;

    r.hasNote = true;

    if      (/Posible Ofensivo Blindado/i.test(title))      r.type = 'off_blindado';
    else if (/Posible Ofensivo/i.test(title))               r.type = 'off';
    else if (/Alta Probabilidad de Defensivo/i.test(title)) r.type = 'deff_chance';
    else if (/Posible Defensivo Blindado/i.test(title))     r.type = 'deff_blindado';
    else if (/Posible Defensivo/i.test(title))              r.type = 'deff';
    else if (/Posible Mixto/i.test(title))                  r.type = 'mixto';
    else if (/Pueblo Vacío/i.test(title))                   r.type = 'empty';
    else if (/Pueblo Abandonado/i.test(title))              r.type = 'barbarian';
    else                                                     r.type = 'unknown';

    // Fecha de la batalla (Enviado:)
    var envM = title.match(/Enviado:\s*(\d{2})\.(\d{2})\.(\d{2,4})\s+(\d{2}):(\d{2}):(\d{2})/);
    if (envM) {
        var yr = parseInt(envM[3]); if (yr < 100) yr += 2000;
        r.battleDate = new Date(yr, parseInt(envM[2])-1, parseInt(envM[1]),
                                parseInt(envM[4]), parseInt(envM[5]), parseInt(envM[6]));
        r.battleDaysAgo = Math.max(0, (Date.now() - r.battleDate.getTime()) / 864e5);
    }

    // Resultado
    var outM = title.match(/(.+?)\s+ha\s+(ganado|perdido)/);
    if (outM) { r.outcomePlayer = outM[1].trim(); r.outcome = outM[2]; }

    // Puntos
    var pO = title.match(/Puntos:\s*([\d.,]+)/);
    var pN = title.match(/PUEBLO.*?([\d.,]+)\s*pts/);
    r.points = pO ? pO[1].trim() : (pN ? pN[1].trim() : null);

    // Blindaje pop
    var bM = title.match(/BLINDAJE.*?([\d.]+)\s*pop/i);
    if (bM) r.blindajePop = parseInt(bM[1].replace(/\./g,''));

    return r;
}

// ─────────────────────────────────────────────────────────────────────────────
//  ESTIMACIÓN DE REGEN
// ─────────────────────────────────────────────────────────────────────────────

function irEstimateRegen(days) {
    var regenPop = (IR_CONFIG.regenInfDay + IR_CONFIG.regenCavDay * IR_CONFIG.cavAvgFarm) * days;
    return Math.min(100, Math.round(regenPop / IR_CONFIG.farmVillage * 100));
}

// ─────────────────────────────────────────────────────────────────────────────
//  GENERADOR DE ETIQUETA
// ─────────────────────────────────────────────────────────────────────────────

function irGenerateLabel(atk) {
    var note   = atk.note;
    var troops = atk.troops;

    // Sin análisis (o aún sin cargar) → solo se pone el prefijo [❓]
    if (!window.irAnalyze || atk.pending) return '';

    if (!note.hasNote) return '[?]';

    var type = note.type;

    if (type === 'deff_blindado') return '[🛡★]';
    if (type === 'deff_chance')   return '[🛡?]';
    if (type === 'deff')          return '[🛡]';
    if (type === 'mixto')         return '[MIXTO]';
    if (type === 'empty')         return '[VACÍO]';
    if (type === 'barbarian')     return '[ABND]';
    if (type === 'unknown')       return '[?]';

    // OFF / OFF BLINDADO
    if (type === 'off' || type === 'off_blindado') {
        if (!troops) return '[🪓?]';
        if (troops.totalFarm < IR_CONFIG.fakeThreshold) return '[🪓?]';

        var regenPct = note.battleDaysAgo != null ? irEstimateRegen(note.battleDaysAgo) : 0;
        var total    = Math.min(100, troops.survivorPct + regenPct);
        var suffix   = type === 'off_blindado' ? ' B★' : '';
        return '[~' + total + '% 🪓' + suffix + ']';
    }

    return '[?]';
}

// ─────────────────────────────────────────────────────────────────────────────
//  RENOMBRAR (simulando click en rename-icon, igual que RenombrarEntrates.js)
// ─────────────────────────────────────────────────────────────────────────────

function irSleep(ms) { return new Promise(function(r){ setTimeout(r, ms); }); }

async function irRenameOne(commandId, newLabel) {
    var qe = document.querySelector('.quickedit[data-id="' + commandId + '"]');
    if (!qe) return false;
    var renameIcon = qe.querySelector('.rename-icon');
    if (!renameIcon) return false;

    // Si ya tiene cualquiera de los 3 prefijos, no tocar
    var currentLabel = qe.querySelector('.quickedit-label');
    var currentText  = currentLabel ? currentLabel.textContent.trim() : '';
    if (irIsRenamed(currentText)) return 'already';

    $(renameIcon).click();
    await irSleep(300);

    var input = $(qe).find('input[type=text]');
    if (input.length === 0) return false;
    var current = input.val().trim();
    var prefix  = newLabel ? '[❓] ' + newLabel : '[❓]';
    input.val(current ? prefix + ' ' + current : prefix);
    $(qe).find('input[type=button]').click();
    await irSleep(260); // ~4 por segundo
    return true;
}

async function irMarkAs(commandId, newPrefix) {
    var qe = document.querySelector('.quickedit[data-id="' + commandId + '"]');
    if (!qe) return false;
    var renameIcon = qe.querySelector('.rename-icon');
    if (!renameIcon) return false;

    $(renameIcon).click();
    await irSleep(300);

    var input = $(qe).find('input[type=text]');
    if (input.length === 0) return false;
    var current = input.val().trim();

    // Si la opción está activa, eliminar el "return ..." antes de montar el nombre
    if (window.irStripReturn) current = irRemoveReturnSuffix(current);

    // Sustituir cualquier prefijo existente, si no anteponer
    var updated = irIsRenamed(current)
        ? newPrefix + current.slice(current.indexOf(']') + 1)
        : newPrefix + ' ' + current;
    input.val(updated);
    $(qe).find('input[type=button]').click();
    await irSleep(260);
    return true;
}

async function irRenameAll(attacks) {
    var btn = document.getElementById('ir-btn-all');
    if (btn) { btn.disabled = true; btn.textContent = 'Renombrando...'; }

    await window.irQueue;
    attacks = attacks.filter(function(a){ return !a.renamed; });
    var done = 0;
    for (var i = 0; i < attacks.length; i++) {
        var atk   = attacks[i];
        var label = irGenerateLabel(atk);
        var ok    = await irRenameOne(atk.id, label);
        if (ok === true) done++;
        if (ok === true || ok === 'already') irMarkDone(atk, '[❓]', 'rename');

        // Actualizar progreso en el footer
        var foot = document.getElementById('ir-foot-status');
        if (foot) foot.textContent = (i + 1) + '/' + attacks.length;
    }

    if (btn) { btn.textContent = '✔ Hecho (' + done + ')'; }
}

// ─────────────────────────────────────────────────────────────────────────────
//  PARSEAR TABLA DE ATAQUES (overview_villages&mode=incomings)
// ─────────────────────────────────────────────────────────────────────────────

function irParseIncomings() {
    var results = [];
    document.querySelectorAll('#incomings_table tr.nowrap').forEach(function(row) {
        var qe = row.querySelector('.quickedit');
        if (!qe) return;
        var id = qe.getAttribute('data-id');

        var labelEl  = row.querySelector('.quickedit-label');
        var labelTxt = labelEl ? labelEl.textContent.trim() : '';

        var unitStr  = labelTxt.split('|')[0].trim();

        var cells = row.querySelectorAll('td');
        var destEl    = cells[1] ? cells[1].querySelector('a') : null;
        var originCell= cells[2];
        var originLink= originCell ? originCell.querySelector('a[href*="info_village"]') : null;
        var playerEl  = cells[3] ? cells[3].querySelector('a') : null;

        var destTxt   = destEl    ? destEl.textContent.trim()    : '—';
        var originTxt = originLink? originLink.textContent.trim() : '—';
        var playerTxt = playerEl  ? playerEl.textContent.trim()  : '—';
        var distTxt   = cells[4]  ? cells[4].textContent.trim()  : '—';
        var arrTxt    = cells[5]  ? cells[5].textContent.replace(/\s+/g,' ').trim() : '—';
        var countdownEl = cells[6] ? cells[6].querySelector('span') : null;
        var countdown = countdownEl ? countdownEl.textContent.trim() : '';

        var noteImg    = originCell ? originCell.querySelector('.icon_village_notes') : null;
        var noteTitle  = noteImg    ? noteImg.getAttribute('data-title') : '';
        var villageUrl = originLink ? originLink.href : null;
        var note     = irParseNote(noteTitle);

        // Análisis de tropas (solo si es OFF y tiene informe)
        var troops = null;
        if (note.hasNote && note.type && note.type.startsWith('off')) {
            troops = irAnalyzeTroops(noteTitle, playerTxt, unitStr);
        }

        results.push({ id: id, unitStr: unitStr, destination: destTxt, origin: originTxt,
                        player: playerTxt, distance: distTxt, arrival: arrTxt,
                        countdown: countdown, note: note, troops: troops,
                        noteTitle: noteTitle, currentLabel: labelTxt, villageUrl: villageUrl,
                        renamed: irIsRenamed(labelTxt), pending: false });
    });
    return results;
}

// ─────────────────────────────────────────────────────────────────────────────
//  CONTEXTO + PARSER PARA WIDGET (overview / info_village)
// ─────────────────────────────────────────────────────────────────────────────

function irGetContext() {
    var p = new URL(window.location.href).searchParams;
    var screen = p.get('screen'), mode = p.get('mode');
    if (screen === 'overview_villages' && mode === 'incomings' &&
        document.getElementById('incomings_table')) return 'table';
    if ((screen === 'overview' || screen === 'info_village' || screen === 'place') &&
        document.getElementById('commands_incomings')) return 'widget';
    return null;
}

function irGet(url) {
    return new Promise(function(resolve, reject) {
        $.get(url).done(resolve).fail(reject);
    });
}

function irAbsUrl(href) { return new URL(href, window.location.origin).href; }

// Convierte el HTML de la nota en texto plano con saltos de línea
function irNoteToText(el) {
    var html = el.innerHTML
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|tr|li|h\d)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ');
    var ta = document.createElement('textarea');
    ta.innerHTML = html;
    return ta.value;
}

// Abre el info_command y devuelve {text, url} del pueblo de origen
async function irFetchOrigin(cmdUrl, destVillageId) {
    var html = await irGet(cmdUrl);
    var dom  = new DOMParser().parseFromString(html, 'text/html');

    // 1) Fila cuya primera celda empieza por "Orig"
    var rows = dom.querySelectorAll('table.vis tr');
    for (var i = 0; i < rows.length; i++) {
        var first = rows[i].querySelector('td, th');
        if (first && /^\s*orig/i.test(first.textContent)) {
            var a = rows[i].querySelector('a[href*="info_village"]');
            if (a) return { text: a.textContent.trim(), url: irAbsUrl(a.getAttribute('href')) };
        }
    }
    // 2) Plan B: primer enlace a un pueblo distinto del destino
    var links = dom.querySelectorAll('a[href*="info_village"]');
    for (var j = 0; j < links.length; j++) {
        var href = links[j].getAttribute('href');
        var m = href.match(/[?&]id=(\d+)/);
        if (m && m[1] !== String(destVillageId))
            return { text: links[j].textContent.trim(), url: irAbsUrl(href) };
    }
    return null;
}

async function irFetchNote(villageUrl) {
    var html = await irGet(villageUrl);
    var dom  = new DOMParser().parseFromString(html, 'text/html');
    var note = dom.querySelector('#own_village_note .village-note');
    if (!note || !note.children[1]) return '';
    return irNoteToText(note.children[1]);
}

function irWidgetBasics(row) {
    var qe       = row.querySelector('.quickedit');
    var labelEl  = row.querySelector('.quickedit-label');
    var labelTxt = labelEl ? labelEl.textContent.replace(/\s+/g, ' ').trim() : '';
    var parts    = labelTxt.split('|');
    var cells    = row.querySelectorAll('td');
    var cdEl     = row.querySelector('span[data-endtime]');
    return {
        id:        qe.getAttribute('data-id'),
        labelTxt:  labelTxt,
        unitStr:   parts[0].trim(),
        playerTxt: parts.slice(1).join('|').replace(/^\s*player\s*/i, '').trim() || '—',
        arrTxt:    cells[1] ? cells[1].textContent.replace(/\s+/g, ' ').trim() : '—',
        countdown: cdEl ? cdEl.textContent.trim() : '',
        cmdLink:   row.querySelector('a[href*="info_command"]')
    };
}

// Versión ligera (sin peticiones); se completa al activar "Analizar notas"
function irWidgetStub(row) {
    var b = irWidgetBasics(row);
    return {
        id: b.id, unitStr: b.unitStr, destination: '—', origin: '—',
        player: b.playerTxt, distance: '—', arrival: b.arrTxt,
        countdown: b.countdown, note: irParseNote(''), troops: null,
        noteTitle: '', currentLabel: b.labelTxt, villageUrl: null,
        renamed: irIsRenamed(b.labelTxt), pending: true
    };
}

async function irAnalyzeWidgetRow(row, destId, noteCache) {
    var b = irWidgetBasics(row);

    // Origen (petición al comando)
    var origin = null;
    if (b.cmdLink) {
        try { origin = await irFetchOrigin(irAbsUrl(b.cmdLink.getAttribute('href')), destId); }
        catch (e) { origin = null; }
        await irSleep(250);
    }

    // Nota del pueblo de origen (cacheada)
    var noteTitle = '';
    if (origin) {
        if (!(origin.url in noteCache)) {
            try { noteCache[origin.url] = await irFetchNote(origin.url); }
            catch (e) { noteCache[origin.url] = ''; }
            await irSleep(250);
        }
        noteTitle = noteCache[origin.url];
    }

    var note   = irParseNote(noteTitle);
    var troops = null;
    if (note.hasNote && note.type && note.type.startsWith('off')) {
        troops = irAnalyzeTroops(noteTitle, b.playerTxt, b.unitStr);
    }

    return {
        id: b.id, unitStr: b.unitStr, destination: '—',
        origin: origin ? origin.text : '—',
        player: b.playerTxt, distance: '—', arrival: b.arrTxt,
        countdown: b.countdown, note: note, troops: troops,
        noteTitle: noteTitle, currentLabel: b.labelTxt,
        villageUrl: origin ? origin.url : null,
        renamed: irIsRenamed(b.labelTxt), pending: false
    };
}

async function irParseIncomingsWidget() {
    var box    = document.getElementById('commands_incomings');
    var destId = box ? box.getAttribute('data-village') : null;

    var rows = Array.prototype.filter.call(
        document.querySelectorAll('#commands_incomings tr.command-row'),
        function(r) {
            return !r.classList.contains('ignored_command')
                && !r.closest('#commands_outgoings')   // nunca las órdenes propias
                && r.querySelector('.quickedit')       // (las propias usan .quickedit-out)
                && r.querySelector('img[src*="attack"]');
        });

    window.irWidgetCtx = { destId: destId, noteCache: {} };
    return rows.map(function(r){ return irWidgetStub(r); });
}

// ─────────────────────────────────────────────────────────────────────────────
//  DANGER BADGE + COLORES
// ─────────────────────────────────────────────────────────────────────────────

function irDangerBadge(pct) {
    var levels = [
        { min: 80, label: '⚠ CRÍTICO',    bg: '#b71c1c', color: '#fff' },
        { min: 60, label: '⚠ MUY PELIG.', bg: '#c62828', color: '#fff' },
        { min: 40, label: '⚠ PELIGROSO',  bg: '#e65100', color: '#fff' },
        { min: 20, label: '~ MODERADO',   bg: '#f9a825', color: '#000' },
        { min:  0, label: '✓ BAJO',       bg: '#2e7d32', color: '#fff' },
    ];
    var l = levels.find(function(x){ return pct >= x.min; }) || levels[levels.length-1];
    return '<span class="ir-danger" style="background:' + l.bg + ';color:' + l.color + '">' + l.label + '</span>';
}

function irPctColor(p) {
    return p >= 80 ? '#e53935' : p >= 60 ? '#ef5350' : p >= 40 ? '#fb8c00' : p >= 20 ? '#f9a825' : '#43a047';
}

// ─────────────────────────────────────────────────────────────────────────────
//  RENDER: datos comunes, botones y cards
// ─────────────────────────────────────────────────────────────────────────────

function irCardView(atk) {
    var note   = atk.note;
    var troops = atk.troops;
    var analyzed = !!window.irAnalyze && !atk.pending;
    var v = {
        analyzed: analyzed,
        meta: analyzed ? (IR_TYPES[note.type] || IR_TYPES.sin_nota) : IR_TYPES.sin_nota,
        note: note, troops: troops,
        isFake: false, hasPct: false, noData: false,
        survivorPct: 0, regenPct: 0, totalPct: 0, barColor: '#888'
    };
    if (analyzed && troops) {
        v.isFake = troops.totalFarm < IR_CONFIG.fakeThreshold;
        if (!v.isFake) {
            v.survivorPct = troops.survivorPct;
            v.regenPct    = note.battleDaysAgo != null ? irEstimateRegen(note.battleDaysAgo) : 0;
            v.totalPct    = Math.min(100, v.survivorPct + v.regenPct);
            v.barColor    = irPctColor(v.totalPct);
            v.hasPct      = true;
        }
    } else if (analyzed && note.hasNote && note.type && note.type.startsWith('off') && note.battleDaysAgo != null) {
        v.noData = true;
    }
    return v;
}

function irFormatBattle(note) {
    var out = { battleStr: '', agoStr: '' };
    if (!note.battleDate) return out;
    var d = note.battleDate;
    out.battleStr = d.getDate().toString().padStart(2,'0') + '.'
                  + (d.getMonth()+1).toString().padStart(2,'0') + '.'
                  + String(d.getFullYear()).slice(-2)
                  + ' ' + d.getHours().toString().padStart(2,'0')
                  + ':' + d.getMinutes().toString().padStart(2,'0');
    var days = Math.floor(note.battleDaysAgo);
    var hrs  = Math.floor((note.battleDaysAgo % 1) * 24);
    out.agoStr = days > 0 ? 'hace ' + days + 'd ' + (hrs > 0 ? hrs + 'h' : '') : 'hace ' + hrs + 'h';
    return out;
}

function irActionButtons(atk, renameLabel) {
    var lbl      = atk.currentLabel || '';
    var hasAny   = irIsRenamed(lbl);
    var hasStamp = /^\s*\[💥\]/.test(lbl);
    var hasPass  = /^\s*\[✔\uFE0F?\]/.test(lbl);

    return `<button class="ir-btn-rename" data-k="rename" ${hasAny ? 'disabled' : ''}
        onclick="irAct('${atk.id}','rename','${renameLabel}')"
        title="Etiquetar: ${irEsc(renameLabel || '[❓]')}">${hasAny ? '✔' : '✏'}</button>`
        + `<button class="ir-btn-mark" data-k="stamp" ${hasStamp ? 'disabled style="opacity:.4"' : ''}
        onclick="irAct('${atk.id}','stamp','')"
        title="Revisado — estampado">💥</button>`
        + `<button class="ir-btn-mark" data-k="pass" ${hasPass ? 'disabled style="opacity:.4"' : ''}
        onclick="irAct('${atk.id}','pass','')"
        title="Revisado — pasa de largo">✔️</button>`;
}

// Vista compacta: una sola línea por ataque
function irRenderRow(atk) {
    var v    = irCardView(atk);
    var meta = v.meta, note = v.note;
    var bd   = irFormatBattle(note);

    var tip = [atk.player, atk.origin];
    if (atk.distance && atk.distance !== '—') tip.push(atk.distance + 'u');
    if (bd.battleStr)   tip.push('Batalla ' + bd.battleStr + ' (' + bd.agoStr + ')');
    if (v.hasPct)       tip.push('Vivos ' + v.survivorPct + '% + regen ' + v.regenPct + '%');
    if (note.blindajePop) tip.push('Blindaje ' + note.blindajePop.toLocaleString() + ' pop');

    var badge = v.analyzed
        ? '<span class="ir-badge ir-r-badge" style="background:' + meta.color + '">' + meta.label + '</span>'
        : '';

    var pct = '';
    if (v.hasPct)                              pct = '<span class="ir-r-pct" style="color:' + v.barColor + '">~' + v.totalPct + '%</span>';
    else if (v.isFake)                         pct = '<span class="ir-r-fake" title="Fake / sin datos">FAKE?</span>';
    else if (v.noData)                         pct = '<span class="ir-r-fake" title="Sin datos de tropas">¿?</span>';
    else if (window.irAnalyze && atk.pending)  pct = '<span class="ir-r-fake">…</span>';

    var cd = atk.countdown ? '<span class="ir-r-cd" id="ir-cd-' + atk.id + '">' + irEsc(atk.countdown) + '</span>'
                           : '<span class="ir-r-cd"></span>';

    return `
    <div class="ir-card ir-row${atk.renamed ? ' ir-done' : ''}" data-id="${atk.id}"
         title="${irEsc(tip.join(' · '))}"
         style="border-left-color:${meta.color};background:linear-gradient(${meta.bg},${meta.bg}),var(--card)">
        ${badge}
        <span class="ir-r-player">${irEsc(atk.player)}</span>
        <span class="ir-r-unit">${irEsc(atk.unitStr)}</span>
        ${pct}
        ${cd}
        <span class="ir-acts ir-mini">${irActionButtons(atk, irGenerateLabel(atk))}</span>
    </div>`;
}

// Vista detallada
function irRenderCard(atk) {
    if (window.irCompact) return irRenderRow(atk);

    var v      = irCardView(atk);
    var note   = v.note, troops = v.troops, meta = v.meta;
    var bd     = irFormatBattle(note);

    // Outcome badge
    var outBadge = '';
    if (note.outcome === 'ganado')  outBadge = '<span class="ir-out ir-won">✔ ganó</span>';
    if (note.outcome === 'perdido') outBadge = '<span class="ir-out ir-lost">✘ perdió</span>';

    // Bloque de OFF análisis
    var offBlock = '';
    if (!v.analyzed) {
        if (window.irAnalyze && atk.pending) offBlock = '<div class="ir-off-block"><span class="ir-lbl">Analizando nota…</span></div>';
    } else if (troops) {
        if (v.isFake) {
            offBlock = `
            <div class="ir-off-block">
                <div class="ir-off-row"><span class="ir-fake-badge">⚠ FAKE / SIN DATOS</span></div>
                <div class="ir-off-detail">
                    <span class="ir-lbl">Enviados:</span>
                    <span class="ir-val">${Math.round(troops.totalFarm).toLocaleString()} pop — informe no informativo</span>
                </div>
                <div class="ir-off-detail">
                    <span class="ir-lbl">Estado real:</span>
                    <span class="ir-val" style="color:#fb8c00">Desconocido — posiblemente viva</span>
                </div>
            </div>`;
        } else {
            offBlock = `
            <div class="ir-off-block">
                <div class="ir-off-row">
                    ${irDangerBadge(v.totalPct)}
                    <span class="ir-off-pct" style="color:${v.barColor}">~${v.totalPct}% OFF</span>
                    ${troops.ambiguous ? '<span class="ir-ambig" title="Múltiples interpretaciones posibles">~</span>' : ''}
                </div>
                <div class="ir-track"><div class="ir-fill" style="width:${v.totalPct}%;background:${v.barColor}"></div></div>
                <div class="ir-off-detail">
                    <span class="ir-lbl">Vivos tras batalla:</span>
                    <span class="ir-val">${v.survivorPct}% (~${Math.round(troops.survivorFarm).toLocaleString()} pop off)</span>
                </div>
                <div class="ir-off-detail">
                    <span class="ir-lbl">Regen estimada:</span>
                    <span class="ir-val ir-regen">+${v.regenPct}%</span>
                </div>
            </div>`;
        }
    } else if (v.noData) {
        offBlock = `
        <div class="ir-off-block">
            <div class="ir-off-row"><span class="ir-fake-badge">⚠ SIN DATOS DE TROPAS</span></div>
            <div class="ir-off-detail">
                <span class="ir-val" style="color:#fb8c00">Estado real desconocido — posiblemente viva</span>
            </div>
        </div>`;
    }

    // Info adicional
    var info = '';
    if (v.analyzed && note.hasNote) {
        if (bd.battleStr)   info += `<div class="ir-line"><span class="ir-lbl">Batalla:</span><span class="ir-val">${bd.battleStr} <span class="ir-ago">${bd.agoStr}</span></span></div>`;
        if (note.points)    info += `<div class="ir-line"><span class="ir-lbl">Puntos:</span><span class="ir-val">${irEsc(note.points)}</span></div>`;
        if (note.blindajePop) info += `<div class="ir-line"><span class="ir-lbl">Blindaje:</span><span class="ir-val ir-blind">${note.blindajePop.toLocaleString()} pop</span></div>`;
    }

    var renameLabel = irGenerateLabel(atk);

    return `
    <div class="ir-card${atk.renamed ? ' ir-done' : ''}" data-id="${atk.id}"
         style="border-left-color:${meta.color};background:linear-gradient(${meta.bg},${meta.bg}),var(--card)">
        <div class="ir-card-head">
            <span class="ir-player">${irEsc(atk.player)}</span>
            ${v.analyzed ? '<span class="ir-badge" style="background:' + meta.color + '">' + meta.label + '</span>' : ''}
        </div>
        <div class="ir-origin">${irEsc(atk.origin)}</div>
        <div class="ir-sub">
            <span class="ir-unit">${irEsc(atk.unitStr)}</span>
            ${atk.distance && atk.distance !== '—' ? '<span class="ir-dist">· ' + irEsc(atk.distance) + 'u</span>' : ''}
            ${atk.countdown ? '<span class="ir-countdown" id="ir-cd-' + atk.id + '">⏱ ' + irEsc(atk.countdown) + '</span>' : ''}
            ${outBadge}
        </div>
        ${offBlock}
        ${info ? '<div class="ir-info">' + info + '</div>' : ''}
        <div class="ir-card-foot">
            <div class="ir-foot-l">
                <span class="ir-rename-preview">${irEsc(renameLabel || '[❓]')}</span>
                ${v.analyzed && note.hasNote && atk.villageUrl ? '<button class="ir-btn-note" onclick="irShowNote(this)" data-url="' + irEsc(atk.villageUrl) + '" data-origin="' + irEsc(atk.origin) + '">📋 Nota</button>' : ''}
            </div>
            <div class="ir-acts">${irActionButtons(atk, renameLabel)}</div>
        </div>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────────────
//  ESTADO DEL PANEL: posición, tamaño, tema, compacto, minimizado
// ─────────────────────────────────────────────────────────────────────────────

function irSavePanelState() {
    var p = document.getElementById('ir-panel');
    if (!p) return;
    var s = {};
    try { s = JSON.parse(irLoadPref('ir_panel_state', '{}')) || {}; } catch (e) { s = {}; }

    // Posición: solo si el panel se ha movido (o se restauró una posición)
    if (p.style.left) {
        var r = p.getBoundingClientRect();
        s.left = Math.round(r.left);
        s.top  = Math.round(r.top);
    }
    // Tamaño: solo si el usuario lo ha cambiado y no está minimizado
    if (!window.irMin) {
        if (p.style.width)  s.width  = parseInt(p.style.width, 10);
        if (p.style.height) s.height = parseInt(p.style.height, 10);
    }
    irSavePref('ir_panel_state', JSON.stringify(s));
}

function irApplyPanelState(panel) {
    var s = null;
    try { s = JSON.parse(irLoadPref('ir_panel_state', 'null')); } catch (e) { s = null; }
    if (!s) return;

    if (s.width  >= 340) panel.style.width  = Math.min(s.width,  window.innerWidth  - 20) + 'px';
    if (s.height >= 160) panel.style.height = Math.min(s.height, window.innerHeight - 20) + 'px';
    if (typeof s.left === 'number' && typeof s.top === 'number') {
        panel.style.left   = Math.max(0, Math.min(s.left, window.innerWidth  - 120)) + 'px';
        panel.style.top    = Math.max(0, Math.min(s.top,  window.innerHeight - 50))  + 'px';
        panel.style.right  = 'auto';
        panel.style.bottom = 'auto';
    }
}

// Sincroniza tema, minimizado y botones de la cabecera con el estado actual
function irApplyUI() {
    var t = window.irTheme === 'light' ? 'light' : 'dark';
    $('#ir-panel, #ir-note-popup').attr('data-irt', t);

    var p = document.getElementById('ir-panel');
    if (p) p.classList.toggle('ir-min', !!window.irMin);

    var bt = document.getElementById('ir-btn-theme');
    if (bt) {
        bt.textContent = t === 'dark' ? '☀' : '☾';
        bt.title = t === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
    }
    var bc = document.getElementById('ir-btn-compact');
    if (bc) {
        bc.classList.toggle('ir-on', !!window.irCompact);
        bc.title = window.irCompact ? 'Vista detallada' : 'Vista compacta';
    }
    var bm = document.getElementById('ir-btn-min');
    if (bm) {
        bm.textContent = window.irMin ? '▢' : '–';
        bm.title = window.irMin ? 'Restaurar panel' : 'Minimizar panel';
    }
}

function irToggleTheme() {
    window.irTheme = window.irTheme === 'dark' ? 'light' : 'dark';
    irSavePref('ir_theme', window.irTheme);
    irApplyUI();
}

function irToggleCompact() {
    window.irCompact = !window.irCompact;
    irSavePref('ir_compact', window.irCompact ? '1' : '0');
    irApplyUI();
    irRefreshPanel();
}

function irToggleMin() {
    window.irMin = !window.irMin;
    irSavePref('ir_min', window.irMin ? '1' : '0');
    irApplyUI();
}

function irClosePanel() {
    irClearHighlight();
    $('#ir-note-popup').remove();
    $('#ir-panel').remove();
}

function irSetStripReturn(on) {
    window.irStripReturn = !!on;
    irSavePref('ir_strip_return', on ? '1' : '0');
}

// ─────────────────────────────────────────────────────────────────────────────
//  MODAL
// ─────────────────────────────────────────────────────────────────────────────

function irShowModal(attacks) {
    $('#ir-panel').remove();
    $('#ir-css').remove();

    $('head').append(`<style id="ir-css">
        /* ───── Temas ───── */
        .ir-themed {
            --bg:#f7f3ea; --bg2:#efe8d8; --card:#ffffff; --bd:#dccfb4;
            --tx:#2a1c12; --tx2:#5a3e2b; --tx3:#8f8068;
            --accent:#8a5a35; --unit:#9b1c1c; --cd:#1565c0; --regen:#2e7d32; --blind:#c45e00;
            --hd1:#6b4530; --hd2:#2a160a; --hdtx:#f5e6c8;
            --shadow:0 18px 50px rgba(40,20,5,.35);
            --track:rgba(0,0,0,.10); --hov:rgba(0,0,0,.06);
            --btnbg:rgba(90,58,40,.10); --btnbd:rgba(90,58,40,.28);
        }
        .ir-themed[data-irt="dark"] {
            --bg:#13161b; --bg2:#1a1e25; --card:#1e232b; --bd:#2c333e;
            --tx:#e8ecf2; --tx2:#b5bfce; --tx3:#7d8898;
            --accent:#e0b457; --unit:#ff8a80; --cd:#64b5f6; --regen:#81c784; --blind:#ffb74d;
            --hd1:#252c38; --hd2:#13161b; --hdtx:#f1f4f9;
            --shadow:0 20px 56px rgba(0,0,0,.7);
            --track:rgba(255,255,255,.10); --hov:rgba(255,255,255,.07);
            --btnbg:rgba(224,180,87,.12); --btnbd:rgba(224,180,87,.35);
        }

        /* ───── Panel ───── */
        #ir-panel {
            position:fixed; top:70px; right:20px; z-index:99999;
            width:430px; min-width:340px; max-width:96vw;
            min-height:150px; max-height:90vh;
            background:var(--bg); color:var(--tx); border-radius:14px;
            box-shadow:var(--shadow); border:1px solid var(--bd);
            font-family:'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;
            display:flex; flex-direction:column; overflow:hidden;
            resize:both;
        }
        #ir-panel.ir-min { width:270px !important; min-width:0; height:auto !important; min-height:0; resize:none; }
        #ir-panel.ir-min #ir-opts,
        #ir-panel.ir-min #ir-body,
        #ir-panel.ir-min #ir-foot { display:none; }

        #ir-head {
            background:linear-gradient(135deg,var(--hd1) 0%,var(--hd2) 100%);
            padding:10px 12px;
            display:flex; align-items:center; justify-content:space-between; gap:8px;
            cursor:move; user-select:none; flex-shrink:0;
            border-bottom:2px solid var(--accent);
        }
        #ir-head-title { font-size:14px; font-weight:800; color:var(--hdtx); letter-spacing:.4px; display:flex; align-items:center; gap:7px; }
        .ir-ver { font-size:9px; font-weight:700; color:var(--accent); border:1px solid var(--accent); border-radius:8px; padding:0 6px; letter-spacing:.3px; opacity:.9; }
        #ir-head-sub { font-size:9.5px; color:var(--hdtx); opacity:.65; text-transform:uppercase; letter-spacing:.9px; margin-top:3px; }
        .ir-head-r { display:flex; gap:5px; flex-shrink:0; }
        .ir-hbtn {
            background:rgba(255,255,255,.10); border:none; cursor:pointer;
            width:25px; height:25px; border-radius:7px; font-size:12px; font-weight:800;
            color:var(--hdtx); display:flex; align-items:center; justify-content:center;
            transition:background .12s;
        }
        .ir-hbtn:hover { background:rgba(255,255,255,.24); }
        .ir-hbtn.ir-on { background:rgba(255,255,255,.30); box-shadow:inset 0 0 0 1px rgba(255,255,255,.35); }
        .ir-hclose:hover { background:rgba(220,60,60,.65); }

        #ir-opts {
            padding:6px 12px; background:var(--bg2); border-bottom:1px solid var(--bd);
            font-size:10.5px; color:var(--tx2);
            display:flex; align-items:center; gap:14px; flex-wrap:wrap; flex-shrink:0;
        }
        #ir-opts label { cursor:pointer; display:flex; align-items:center; gap:6px; font-weight:600; }
        #ir-opts input { accent-color:var(--accent); cursor:pointer; margin:0; }

        #ir-body {
            overflow-y:auto; flex:1; padding:9px; display:flex; flex-direction:column; gap:7px;
            scrollbar-width:thin; scrollbar-color:var(--bd) transparent;
        }
        #ir-body::-webkit-scrollbar { width:8px; }
        #ir-body::-webkit-scrollbar-thumb { background:var(--bd); border-radius:8px; }

        /* ───── Cards ───── */
        .ir-card { border-radius:10px; padding:10px 12px; border:1px solid var(--bd); border-left-width:3px; color:var(--tx); }
        .ir-card-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:2px; }
        .ir-player { font-size:12.5px; font-weight:800; color:var(--tx); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .ir-badge  { font-size:9px; font-weight:800; color:#fff; padding:2px 8px; border-radius:10px; text-transform:uppercase; letter-spacing:.5px; white-space:nowrap; flex-shrink:0; }
        .ir-origin { font-size:10.5px; color:var(--tx2); margin-bottom:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .ir-sub    { display:flex; align-items:center; gap:7px; font-size:10.5px; color:var(--tx3); flex-wrap:wrap; }
        .ir-unit      { color:var(--unit); font-weight:700; }
        .ir-countdown { color:var(--cd); font-weight:800; font-variant-numeric:tabular-nums; }
        .ir-out    { font-size:9px; font-weight:800; border-radius:8px; padding:1px 7px; }
        .ir-won    { background:rgba(67,160,71,.20); color:#43a047; }
        .ir-lost   { background:rgba(229,57,53,.18); color:#e53935; }

        .ir-off-block  { margin-top:7px; border-top:1px solid var(--bd); padding-top:6px; display:flex; flex-direction:column; gap:4px; }
        .ir-off-row    { display:flex; align-items:center; gap:8px; }
        .ir-danger     { font-size:9px; font-weight:800; padding:2px 8px; border-radius:8px; }
        .ir-off-pct    { font-size:13px; font-weight:800; }
        .ir-ambig      { font-size:9px; color:#fb8c00; cursor:help; }
        .ir-fake-badge { font-size:9px; font-weight:800; color:#fb8c00; background:rgba(251,140,0,.14); padding:2px 8px; border-radius:8px; }
        .ir-track      { height:6px; border-radius:6px; background:var(--track); overflow:hidden; margin:2px 0; }
        .ir-fill       { height:100%; border-radius:6px; transition:width .25s ease; }
        .ir-off-detail { display:flex; gap:6px; font-size:10.5px; }
        .ir-info   { margin-top:6px; border-top:1px solid var(--bd); padding-top:5px; display:flex; flex-direction:column; gap:2px; }
        .ir-line   { display:flex; gap:6px; font-size:10.5px; align-items:baseline; }
        .ir-lbl    { color:var(--tx3); min-width:60px; flex-shrink:0; }
        .ir-val    { font-weight:700; color:var(--tx); }
        .ir-ago    { font-weight:400; color:var(--tx3); font-size:9.5px; }
        .ir-regen  { color:var(--regen); }
        .ir-blind  { color:var(--blind); }
        .ir-empty  { text-align:center; color:var(--tx3); font-size:11.5px; padding:22px 8px; }

        .ir-card-foot { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:8px; }
        .ir-foot-l    { display:flex; align-items:center; gap:8px; min-width:0; }
        .ir-rename-preview { font-size:9.5px; color:var(--tx3); font-style:italic; white-space:nowrap; }
        .ir-btn-note {
            background:rgba(100,181,246,.12); border:1px solid rgba(100,181,246,.35); border-radius:6px;
            padding:2px 8px; font-size:9.5px; cursor:pointer; color:var(--cd); font-weight:700;
        }
        .ir-btn-note:hover { background:rgba(100,181,246,.24); }

        /* ───── Botones de acción ───── */
        .ir-acts { display:flex; gap:4px; flex-shrink:0; }
        .ir-btn-rename, .ir-btn-mark {
            background:var(--btnbg); border:1px solid var(--btnbd); border-radius:6px;
            padding:2px 8px; font-size:11px; cursor:pointer; color:var(--accent); line-height:1.5;
            transition:background .12s, transform .08s;
        }
        .ir-btn-mark { background:transparent; border-color:var(--bd); color:var(--tx); }
        .ir-btn-rename:hover, .ir-btn-mark:hover { background:var(--hov); }
        .ir-btn-rename:active, .ir-btn-mark:active { transform:scale(.93); }
        .ir-btn-rename:disabled, .ir-btn-mark:disabled { cursor:default; }
        .ir-btn-rename:disabled { opacity:.5; }
        .ir-mini .ir-btn-rename, .ir-mini .ir-btn-mark { padding:0 5px; font-size:10.5px; line-height:1.55; }

        /* ───── Vista compacta ───── */
        .ir-row { display:flex; align-items:center; gap:7px; padding:5px 9px; font-size:11px; white-space:nowrap; border-radius:8px; }
        .ir-r-badge  { font-size:8px; padding:1px 6px; }
        .ir-r-player { font-weight:700; max-width:96px; overflow:hidden; text-overflow:ellipsis; color:var(--tx); }
        .ir-r-unit   { color:var(--unit); font-weight:700; max-width:64px; overflow:hidden; text-overflow:ellipsis; }
        .ir-r-pct    { font-weight:800; min-width:34px; }
        .ir-r-fake   { font-size:9px; font-weight:800; color:#fb8c00; }
        .ir-r-cd     { margin-left:auto; color:var(--cd); font-weight:700; font-variant-numeric:tabular-nums; }

        /* ───── Footer ───── */
        #ir-foot {
            background:var(--bg2); border-top:1px solid var(--bd);
            padding:7px 22px 7px 12px; font-size:10px; color:var(--tx3);
            display:flex; justify-content:space-between; align-items:center; flex-shrink:0; gap:8px; flex-wrap:wrap;
        }
        #ir-btn-all {
            background:linear-gradient(135deg,var(--hd1),var(--hd2)); color:var(--hdtx);
            border:1px solid var(--accent); border-radius:7px; padding:4px 12px;
            font-size:10.5px; font-weight:700; cursor:pointer; white-space:nowrap;
        }
        #ir-btn-all:hover { filter:brightness(1.2); }
        #ir-btn-all:disabled { opacity:.5; cursor:default; }
        #ir-btn-toggle {
            background:var(--btnbg); color:var(--accent); border:1px solid var(--btnbd);
            border-radius:7px; padding:4px 10px; font-size:10.5px; font-weight:700; cursor:pointer; white-space:nowrap;
        }
        #ir-btn-toggle:hover { background:var(--hov); }
        #ir-btn-toggle:disabled { opacity:.6; cursor:default; }

        /* ───── Estados / animaciones ───── */
        .ir-done { opacity:.7; }
        tr.ir-hl > td { background:rgba(255,204,0,.42) !important; box-shadow:inset 0 2px 0 #e6a800, inset 0 -2px 0 #e6a800; transition:background .1s; }
        tr.ir-hl > td:first-child { box-shadow:inset 4px 0 0 #c62828, inset 0 2px 0 #e6a800, inset 0 -2px 0 #e6a800; }
        .ir-card { transition: opacity .14s ease, transform .16s ease, max-height .2s ease, padding .2s ease, margin .2s ease, border-width .2s ease; }
        .ir-card.ir-leaving { opacity:0; transform:translateX(26px); max-height:0 !important; padding-top:0; padding-bottom:0; margin-bottom:-7px; border-width:0; border-left-width:0 !important; overflow:hidden; }

        /* ───── Popup de nota ───── */
        #ir-note-popup {
            position:fixed; z-index:999999; width:480px; max-width:96vw; max-height:520px;
            background:var(--bg); color:var(--tx); border:1px solid var(--bd); border-radius:12px;
            box-shadow:var(--shadow); display:flex; flex-direction:column; overflow:hidden;
            font-family:'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;
        }
        #ir-note-popup-head {
            background:linear-gradient(135deg,var(--hd1),var(--hd2)); border-bottom:2px solid var(--accent);
            padding:8px 12px; display:flex; justify-content:space-between; align-items:center;
            color:var(--hdtx); font-size:11px; font-weight:700; flex-shrink:0; cursor:move; user-select:none;
        }
        #ir-note-popup-head button { background:rgba(255,255,255,.12); border:none; color:var(--hdtx); border-radius:5px; width:21px; height:21px; cursor:pointer; font-weight:800; font-size:11px; }
        #ir-note-popup-head button:hover { background:rgba(220,60,60,.65); }
        #ir-note-popup-body { overflow-y:auto; padding:10px 12px; font-size:10.5px; line-height:1.6; color:var(--tx); word-break:break-word; scrollbar-width:thin; scrollbar-color:var(--bd) transparent; }
    </style>`);

    $('body').append(`
    <div id="ir-panel" class="ir-themed" data-irt="${window.irTheme}">
        <div id="ir-head">
            <div>
                <div id="ir-head-title">⚔ InspectRaba <span class="ir-ver">v1.7</span></div>
                <div id="ir-head-sub"></div>
            </div>
            <div class="ir-head-r">
                <button class="ir-hbtn" id="ir-btn-theme"   onclick="irToggleTheme()">◐</button>
                <button class="ir-hbtn" id="ir-btn-compact" onclick="irToggleCompact()">☰</button>
                <button class="ir-hbtn" id="ir-btn-min"     onclick="irToggleMin()">–</button>
                <button class="ir-hbtn ir-hclose" id="ir-close" onclick="irClosePanel()" title="Cerrar">✕</button>
            </div>
        </div>
        <div id="ir-opts">
            <label title="Desactivado: sin consultas, solo renombrar"><input type="checkbox" id="ir-chk-analyze" onchange="irSetAnalyze(this.checked)"> Analizar notas</label>
            <label title="Al marcar con 💥 o ✔️ elimina el «| return ...» del nombre"><input type="checkbox" id="ir-chk-return" onchange="irSetStripReturn(this.checked)"> Quitar «return»</label>
        </div>
        <div id="ir-body"></div>
        <div id="ir-foot">
            <span>InspectRaba v1.7 · Raba</span>
            <span id="ir-foot-status"></span>
            <button id="ir-btn-toggle" onclick="irToggleAll()" style="display:none"></button>
            <button id="ir-btn-all" onclick="irRenameAll(irCurrentAttacks)">Renombrar todo</button>
        </div>
    </div>`);

    var panel = document.getElementById('ir-panel');
    irApplyPanelState(panel);
    irApplyUI();
    irRefreshPanel();

    $('#ir-body')
        .on('mouseenter', '.ir-card', function(){ irHighlightRow(this.getAttribute('data-id')); })
        .on('mouseleave', '.ir-card', irClearHighlight);

    var head = document.getElementById('ir-head');
    irMakeDraggable(panel, head);

    // Doble clic en la cabecera: minimizar / restaurar
    head.addEventListener('dblclick', function(e) {
        if (e.target.closest('button')) return;
        irToggleMin();
    });

    // Guardar posición y tamaño al soltar el ratón (mover o redimensionar)
    if (!window.irMouseBound) {
        window.irMouseBound = true;
        document.addEventListener('mouseup', function() { setTimeout(irSavePanelState, 0); });
    }

    irStartCountdownSync(attacks);
}

function irVisibleAttacks() {
    var all = window.irCurrentAttacks || [];
    return window.irShowAll ? all : all.filter(function(a){ return !a.renamed; });
}

var irHlTimer = null;

function irClearHighlight() {
    clearTimeout(irHlTimer);
    document.querySelectorAll('tr.ir-hl').forEach(function(r){ r.classList.remove('ir-hl'); });
}

// Resalta en la tabla de la página la fila del ataque; si queda fuera de pantalla, la trae al centro
function irHighlightRow(id) {
    irClearHighlight();
    var rows = [];
    document.querySelectorAll('.quickedit[data-id="' + id + '"]').forEach(function(q) {
        var tr = q.closest('tr');
        if (tr) { tr.classList.add('ir-hl'); rows.push(tr); }
    });
    if (!rows.length) return;
    var r = rows[0].getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
        // pequeña espera para no hacer scroll al pasar el ratón rápido por encima
        irHlTimer = setTimeout(function() {
            rows[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 180);
    }
}

function irUpdateHeader() {
    var all          = window.irCurrentAttacks || [];
    var vis          = irVisibleAttacks();
    var renamedCount = all.filter(function(a){ return a.renamed; }).length;

    var withNote  = vis.filter(function(a){ return a.note.hasNote; }).length;
    var offCount  = vis.filter(function(a){ return a.note.type && a.note.type.startsWith('off'); }).length;
    var deffCount = vis.filter(function(a){ return a.note.type && a.note.type.startsWith('deff'); }).length;
    var hiddenTxt = (!window.irShowAll && renamedCount > 0) ? ' · ' + renamedCount + ' ocultos' : '';

    $('#ir-head-sub').text(window.irAnalyze
        ? vis.length + ' ataques · ' + withNote + ' con nota · ' + offCount + ' OFF · ' + deffCount + ' DEFF' + hiddenTxt
        : vis.length + ' ataques' + hiddenTxt);
    $('#ir-chk-analyze').prop('checked', !!window.irAnalyze);
    $('#ir-chk-return').prop('checked', !!window.irStripReturn);

    var btn = document.getElementById('ir-btn-toggle');
    if (btn && !btn.disabled) {
        btn.style.display = renamedCount > 0 ? '' : 'none';
        btn.textContent   = window.irShowAll ? 'Ocultar renombrados' : 'Mostrar todos (' + renamedCount + ')';
    }
}

var IR_EMPTY_HTML = '<div class="ir-empty">Todos los ataques ya están renombrados.</div>';

function irRefreshPanel() {
    irClearHighlight();
    var vis = irVisibleAttacks();
    $('#ir-body').html(vis.length
        ? vis.map(function(a){ return irRenderCard(a); }).join('')
        : IR_EMPTY_HTML);
    irUpdateHeader();
}

// ─────────────────────────────────────────────────────────────────────────────
//  ACCIONES POR CARD: la card desaparece al momento y la orden se renombra en cola
// ─────────────────────────────────────────────────────────────────────────────

window.irQueue = window.irQueue || Promise.resolve();

function irFindAttack(id) {
    return (window.irCurrentAttacks || []).find(function(a){ return String(a.id) === String(id); });
}

// Card fuera con animación corta (fade + colapso)
function irLeaveCard(id) {
    irClearHighlight();
    var el = document.querySelector('#ir-body .ir-card[data-id="' + id + '"]');
    if (!el) return;
    el.style.maxHeight    = el.offsetHeight + 'px';
    el.style.pointerEvents = 'none';
    void el.offsetHeight; // fuerza el reflow para que anime
    el.classList.add('ir-leaving');
    setTimeout(function() {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (!window.irShowAll && !document.querySelector('#ir-body .ir-card')) {
            var body = document.getElementById('ir-body');
            if (body) body.innerHTML = IR_EMPTY_HTML;
        }
    }, 220);
}

// Con "Mostrar todos" activo la card se queda, solo atenuada y con el botón usado desactivado
function irDimCard(id, kind) {
    var el = document.querySelector('#ir-body .ir-card[data-id="' + id + '"]');
    if (!el) return;
    el.classList.add('ir-done');
    var r = el.querySelector('button[data-k="rename"]');
    if (r) { r.disabled = true; r.textContent = '✔'; }
    var k = el.querySelector('button[data-k="' + kind + '"]');
    if (k) { k.disabled = true; k.style.opacity = '.4'; }
}

function irMarkDone(atk, prefix, kind) {
    atk.currentLabel = prefix + ' ' + (atk.currentLabel || '');
    atk.renamed = true;
    if (window.irShowAll) irDimCard(atk.id, kind); else irLeaveCard(atk.id);
    irUpdateHeader();
}

function irAct(id, kind, label) {
    var atk = irFindAttack(id);
    if (!atk) return;
    if (kind === 'rename' && atk.renamed) return;

    var prefix   = kind === 'rename' ? '[❓]' : kind === 'stamp' ? '[💥]' : '[✔️]';
    var oldLabel = atk.currentLabel;
    var oldFlag  = atk.renamed;

    // Optimista: la card se va ya; la orden se renombra en segundo plano, de una en una
    irMarkDone(atk, prefix, kind);

    window.irQueue = window.irQueue.then(async function() {
        var ok = kind === 'rename' ? await irRenameOne(id, label) : await irMarkAs(id, prefix);
        if (ok === false) {
            atk.currentLabel = oldLabel;
            atk.renamed      = oldFlag;
            UI.ErrorMessage('InspectRaba: no se pudo renombrar la orden de ' + atk.player, 2500);
            irRefreshPanel();
        }
    });
}

async function irToggleAll() {
    if (window.irShowAll) {
        window.irShowAll = false;
        irRefreshPanel();
        return;
    }
    window.irShowAll = true;
    irRefreshPanel();
    if (window.irAnalyze) await irLoadPending();
}

// Carga origen + nota de los ataques visibles que aún no se han analizado (solo overview/info_village)
async function irLoadPending() {
    if (window.irLoading || !window.irWidgetCtx) return;
    var list = (window.irCurrentAttacks || []).filter(function(a) {
        return a.pending && (window.irShowAll || !a.renamed);
    });
    if (!list.length) return;

    window.irLoading = true;
    var btnAll = document.getElementById('ir-btn-all');
    var chk    = document.getElementById('ir-chk-analyze');
    var foot   = document.getElementById('ir-foot-status');
    if (btnAll) btnAll.disabled = true;
    if (chk)    chk.disabled = true;

    for (var i = 0; i < list.length; i++) {
        if (foot) foot.textContent = 'Analizando ' + (i + 1) + '/' + list.length;
        var qe  = document.querySelector('.quickedit[data-id="' + list[i].id + '"]');
        var row = qe ? qe.closest('tr') : null;
        if (!row) { list[i].pending = false; continue; }
        var full = await irAnalyzeWidgetRow(row, window.irWidgetCtx.destId, window.irWidgetCtx.noteCache);
        Object.assign(list[i], full);
    }

    if (foot)   foot.textContent = '';
    if (btnAll) btnAll.disabled = false;
    if (chk)    chk.disabled = false;
    window.irLoading = false;
    irRefreshPanel();
}

async function irSetAnalyze(on) {
    window.irAnalyze = !!on;
    irSavePref('ir_analyze_notes', on ? '1' : '0');
    irRefreshPanel();
    if (on) await irLoadPending();
}

function irShowNote(btn) {
    $('#ir-note-popup').remove();
    var url    = btn.getAttribute('data-url');
    var origin = btn.getAttribute('data-origin');

    $('body').append(`
    <div id="ir-note-popup" class="ir-themed" data-irt="${window.irTheme}">
        <div id="ir-note-popup-head">
            <span>📋 ${irEsc(origin)}</span>
            <button onclick="$('#ir-note-popup').remove()">✕</button>
        </div>
        <div id="ir-note-popup-body"><span style="opacity:.6;font-size:11px">Cargando...</span></div>
    </div>`);

    irPositionPopup(btn);
    irMakeDraggable(document.getElementById('ir-note-popup'), document.getElementById('ir-note-popup-head'));

    $.get(url, function(html) {
        var dom  = new DOMParser().parseFromString(html, 'text/html');
        var note = dom.querySelector('#own_village_note .village-note');
        var body = document.getElementById('ir-note-popup-body');
        if (!body) return;
        if (note && note.children[1]) {
            body.innerHTML = note.children[1].innerHTML;
        } else {
            body.innerHTML = '<span style="opacity:.6">Sin nota registrada.</span>';
        }
        irPositionPopup(btn);
    });
}

function irPositionPopup(btn) {
    var popup = document.getElementById('ir-note-popup');
    if (!popup) return;
    var rect = btn.getBoundingClientRect();
    popup.style.top  = Math.max(10, Math.min(rect.bottom + 6, window.innerHeight - 420)) + 'px';
    popup.style.left = Math.max(10, Math.min(rect.left,       window.innerWidth  - 340)) + 'px';
}

function irStartCountdownSync(attacks) {
    if (window.irCountdownInterval) clearInterval(window.irCountdownInterval);
    window.irCountdownInterval = setInterval(function() {
        if (!document.getElementById('ir-panel')) {
            clearInterval(window.irCountdownInterval);
            return;
        }
        // Minimizado o vista compacta: el texto del contador no lleva el reloj delante
        var prefix = window.irCompact ? '' : '⏱ ';
        attacks.forEach(function(atk) {
            var display = document.getElementById('ir-cd-' + atk.id);
            if (!display) return;
            var qe  = document.querySelector('.quickedit[data-id="' + atk.id + '"]');
            if (!qe) return;
            var row = qe.closest('tr');
            if (!row) return;
            var cells = row.querySelectorAll('td');
            var src   = row.querySelector('span[data-endtime]')
                     || (cells[6] ? cells[6].querySelector('span') : null);
            if (src) display.textContent = prefix + src.textContent.trim();
        });
    }, 1000);
}

function irMakeDraggable(el, handle) {
    var sx, sy, sl, st;
    handle.addEventListener('mousedown', function(e) {
        if (e.target.closest('button')) return; // no arrastrar al pulsar botones
        var r = el.getBoundingClientRect();
        sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
        el.style.left = sl+'px'; el.style.top = st+'px'; el.style.right='auto'; el.style.bottom='auto';
        function mv(e){ el.style.left=(sl+e.clientX-sx)+'px'; el.style.top=(st+e.clientY-sy)+'px'; }
        function up(){ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); }
        document.addEventListener('mousemove',mv);
        document.addEventListener('mouseup',up);
    });
}

// ─────────────────────────────────────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────────────────────────────────────

(async function() {
    var ctx = irGetContext();
    if (!ctx) {
        UI.ErrorMessage('InspectRaba: Ejecuta desde Entrantes, el resumen, la info del pueblo o la plaza.', 3500);
        return;
    }
    var attacks = ctx === 'table' ? irParseIncomings() : await irParseIncomingsWidget();
    if (!attacks.length) {
        UI.ErrorMessage('InspectRaba: No se encontraron ataques.', 3000);
        return;
    }

    // Preferencias guardadas (con los valores de IR_CONFIG como punto de partida)
    window.irAnalyze     = irLoadPref('ir_analyze_notes', IR_CONFIG.analyzeNotes ? '1' : '0') === '1';
    window.irStripReturn = irLoadPref('ir_strip_return',  IR_CONFIG.stripReturn  ? '1' : '0') === '1';
    window.irTheme       = irLoadPref('ir_theme', IR_CONFIG.theme) === 'light' ? 'light' : 'dark';
    window.irCompact     = irLoadPref('ir_compact', IR_CONFIG.compact   ? '1' : '0') === '1';
    window.irMin         = irLoadPref('ir_min',     IR_CONFIG.minimized ? '1' : '0') === '1';
    window.irShowAll     = false;
    window.irCurrentAttacks = attacks;

    irShowModal(attacks);
    if (window.irAnalyze && ctx === 'widget') irLoadPending();
})();