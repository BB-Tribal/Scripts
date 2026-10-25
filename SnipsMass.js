/*
 * Script Name: Mass Snipe
 * Version: v1.5.0
 * Last Updated: 2026-10-25
 * Author: RedAlert
 * Author URL: https://twscripts.dev/
 * Author Contact: redalert_tw (Discord)
 * Approved: N/A
 * Approved Date: 2023-01-20
 * Mod: JawJaw
 * Edit: ventana flotante, resultados agrupados por pueblo propio (2 columnas,
 *       colapsables y con color propio), vista de resultados con botón para
 *       volver, importación automática desde mensajes (MP), bloque de
 *       detección que se descarta solo, correcciones de uso diario y nuevo
 *       diseño dark con iconos Lucide (SVG inline)
 */

/* Copyright (c) RedAlert
By uploading a user-generated mod (script) for use with Tribal Wars, you grant InnoGames a perpetual, irrevocable, worldwide, royalty-free, non-exclusive license to use, reproduce, distribute, publicly display, modify, and create derivative works of the mod. This license permits InnoGames to incorporate the mod into any aspect of the game and its related services, including promotional and commercial endeavors, without any requirement for compensation or attribution to you. InnoGames is entitled but not obligated to name you when exercising its rights. You represent and warrant that you have the legal right to grant this license and that the mod does not infringe upon any third-party rights. You are - with the exception of claims of infringement by third parties – not liable for any usage of the mod by InnoGames. German law applies.
*/

// User Input
if (typeof DEBUG !== 'boolean') DEBUG = false;

// ===== Iconos Lucide (SVG inline, sin dependencias externas) =====
var RA_ICONS = {
    crosshair:
        '<circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    'trash-2':
        '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    'rotate-ccw':
        '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'refresh-cw':
        '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    'map-pin':
        '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    'list-checks':
        '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    'circle-help':
        '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    'check-circle':
        '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    'x-circle':
        '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'alert-triangle':
        '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevrons-down-up':
        '<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>',
    'chevrons-up-down':
        '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    'bell-ring':
        '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/><path d="M22 8c0-2.3-.8-4.3-2-6"/>',
};

function raIcon(name, size) {
    size = size || 16;
    return (
        '<svg class="ra-icon" xmlns="http://www.w3.org/2000/svg" width="' +
        size +
        '" height="' +
        size +
        '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (RA_ICONS[name] || '') +
        '</svg>'
    );
}

// Escapa texto antes de insertarlo en HTML / atributos
function raEscape(value) {
    return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ===== Notificaciones (toasts) con el estilo del script =====
function raNotify(message, type) {
    type = type || 'info';
    const STYLE_ID = 'raMassSnipeToastStyle';

    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            #raToastWrap {
                position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
                z-index: 1000000; display: flex; flex-direction: column; align-items: center;
                gap: 8px; pointer-events: none; width: max-content; max-width: 92vw;
            }
            .ra-toast {
                display: flex; align-items: center; gap: 10px; padding: 11px 16px;
                border-radius: 12px; border: 1px solid; backdrop-filter: blur(10px);
                box-shadow: 0 14px 36px rgba(0,0,0,.55);
                font-family: 'Inter','Segoe UI',system-ui,-apple-system,Roboto,Arial,sans-serif;
                font-size: 13px; font-weight: 500; line-height: 1.4; color: #e8ebf3;
                opacity: 0; transform: translateY(10px);
                transition: opacity .22s ease, transform .22s ease;
            }
            .ra-toast.is-in { opacity: 1; transform: translateY(0); }
            .ra-toast .ra-icon { flex-shrink: 0; }
            .ra-toast-success { background: rgba(8,28,18,.95); border-color: rgba(52,211,153,.45); }
            .ra-toast-success .ra-icon { color: #34d399; }
            .ra-toast-error { background: rgba(32,10,14,.95); border-color: rgba(244,63,94,.5); }
            .ra-toast-error .ra-icon { color: #fb7185; }
            .ra-toast-info { background: rgba(12,16,38,.95); border-color: rgba(129,140,248,.5); }
            .ra-toast-info .ra-icon { color: #a5b4fc; }
            .ra-toast-warning { background: rgba(32,24,8,.95); border-color: rgba(251,191,36,.5); }
            .ra-toast-warning .ra-icon { color: #fbbf24; }
        `;
        document.head.appendChild(style);
    }

    let wrap = document.getElementById('raToastWrap');
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'raToastWrap';
        document.body.appendChild(wrap);
    }

    const iconByType = {
        success: 'check-circle',
        error: 'x-circle',
        info: 'info',
        warning: 'alert-triangle',
    };

    const toast = document.createElement('div');
    toast.className = 'ra-toast ra-toast-' + type;
    toast.innerHTML = raIcon(iconByType[type] || 'info', 18);
    const text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(text);
    wrap.appendChild(toast);

    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            toast.classList.add('is-in');
        });
    });

    setTimeout(function () {
        toast.classList.remove('is-in');
        setTimeout(function () {
            toast.remove();
            if (!wrap.children.length) wrap.remove();
        }, 260);
    }, 3600);
}

// Script Config
var scriptConfig = {
    scriptData: {
        prefix: 'massSnipe',
        name: 'Mass Snipe',
        version: 'v1.5.0',
        author: 'RedAlert',
        authorUrl: 'https://twscripts.dev/',
        helpLink:
            'https://forum.tribalwars.net/index.php?threads/mass-snipe.290217/',
    },
    translations: {
        en_DK: {
            'Mass Snipe': 'Mass Snipe',
            Help: 'Help',
            'There was an error!': 'There was an error!',
            'There was an error while fetching the data!':
                'There was an error while fetching the data!',
            'Redirecting...': 'Redirecting...',
            'There was an error fetching villages by group!':
                'There was an error fetching villages by group!',
            'An error occured while fetching troop counts!':
                'An error occured while fetching troop counts!',
            Village: 'Village',
            'Landing Time': 'Landing Time',
            Sigil: 'Sigil',
            'Min. Amount': 'Min. Amount',
            'Min. Total Troops': 'Min. Total Troops',
            Action: 'Action',
            'Add new Snipe': 'Add new Snipe',
            'Calculate Times': 'Calculate Times',
            From: 'From',
            To: 'To',
            Unit: 'Unit',
            Distance: 'Distance',
            'Launch Time': 'Launch Time',
            'Send in': 'Send in',
            Send: 'Send',
            'No possible snipe options found!':
                'No possible snipe options found!',
            'combinations found': 'combinations found',
            'Export as BB Code': 'Export as BB Code',
            'Nothing to export!': 'Nothing to export!',
            'Copied on clipboard!': 'Copied on clipboard!',
            Command: 'Command',
            Status: 'Status',
            'Reset Script': 'Reset Script',
            'Script configuration has been reset!':
                'Script configuration has been reset!',
            'Already exists!': 'Already exists!',
            'Mass Import': 'Mass Import',
            'Paste text here from a forum thread':
                'Paste text here from a forum thread',
            'There has been an error while parsing the text!':
                'There has been an error while parsing the text!',
            'No trains could be found!': 'No trains could be found!',
            'This field can not be empty!': 'This field can not be empty!',
            'Remove combination': 'Remove combination',
            Target: 'Target',
            Targets: 'Targets',
            Units: 'Units',
            Hide: 'Hide',
            'Detected in this message': 'Detected in this message',
            Add: 'Add',
            'Add all': 'Add all',
            nobles: 'nobles',
            'First noble': 'First noble',
            'Added to the table!': 'Added to the table!',
            snipes: 'snipes',
            Back: 'Back',
            'Collapse all': 'Collapse all',
            'Expand all': 'Expand all',
            Recalculate: 'Recalculate',
            Close: 'Close',
            'Select at least one unit!': 'Select at least one unit!',
            'Add at least one valid target!':
                'Add at least one valid target!',
            'Some rows have invalid data (check the coordinates and the dd/mm/yyyy HH:mm:ss format)!':
                'Some rows have invalid data (check the coordinates and the dd/mm/yyyy HH:mm:ss format)!',
            'Could not copy to the clipboard!':
                'Could not copy to the clipboard!',
            'Unit data is not available, reload the page!':
                'Unit data is not available, reload the page!',
            'Expand or collapse village': 'Expand or collapse village',
            'Sound alert': 'Sound alert for this order (1 min, 30 s, 10 s)',
            Complete: 'Complete',
            'Mark as complete': 'Mark as complete (removes it from the list)',
            'Marked as complete!': 'Marked as complete!',
            'Confirm complete': 'Confirm',
            'Cancel': 'Cancel',
            'Complete this target?': 'Mark this target as complete?',
            'It will also be removed from the targets list.':
                'It will also be removed from the targets list.',
            // string identifiers which need to be translated for text parser to identify them on other languages
            Noble: 'Noble',
            'Village:': 'Village:',
            'Arrival time:': 'Arrival time:',
        },
        pt_BR: {
            'Mass Snipe': 'Snip em massa',
            Help: 'Ajuda',
            'There was an error!': 'Ocorreu um erro!',
            'There was an error while fetching the data!':
                'Ocorreu um erro ao buscar os dados!',
            'Redirecting...': 'Redirecionando...',
            'There was an error fetching villages by group!':
                'Ocorreu um erro ao buscar aldeias no grupo!',
            'An error occured while fetching troop counts!':
                'Ocorreu um erro ao buscar a quantidade de tropas!',
            Village: 'Aldeia',
            'Landing Time': 'Hora de chegada',
            Sigil: 'Afli\u00e7\u00e3o',
            'Min. Amount': 'Quantidade m\u00edn.',
            'Min. Total Troops': 'M\u00edn. tropas totais',
            Action: 'A\u00e7\u00e3o',
            'Add new Snipe': 'Add novo snip',
            'Calculate Times': 'Calcular tempos',
            From: 'Origem',
            To: 'Destino',
            Unit: 'Unidade',
            Distance: 'Dist\u00e2ncia',
            'Launch Time': 'Hora de sa\u00edda',
            'Send in': 'Enviar em',
            Send: 'Enviar',
            'No possible snipe options found!':
                'Nenhuma op\u00e7\u00e3o poss\u00edvel de snip encontrada!',
            'combinations found': 'combina\u00e7\u00f5es encontradas',
            'Export as BB Code': 'Exportar como C\u00f3digo BB',
            'Nothing to export!': 'Nada para exportar!',
            'Copied on clipboard!':
                'Copiado na \u00e1rea de transfer\u00eancia!',
            Command: 'Comando',
            Status: 'Status',
            'Reset Script': 'Redefinir script',
            'Script configuration has been reset!':
                'A configura\u00e7\u00e3o do script foi redefinida!',
            'Already exists!': 'J\u00e1 existe!',
            'Mass Import': 'Import. em massa',
            'Paste text here from a forum thread':
                'Cole aqui o texto de um t\u00f3pico do f\u00f3rum',
            'There has been an error while parsing the text!':
                'Ocorreu um erro ao analisar o texto!',
            'No trains could be found!': 'Nenhum noble train foi encontrado!',
            'This field can not be empty!':
                'Este campo n\u00e3o pode ficar vazio!',
            'Remove combination': 'Remover combina\u00e7\u00e3o',
            Target: 'Alvo',
            Targets: 'Alvos',
            Units: 'Unidades',
            Hide: 'Ocultar',
            'Detected in this message': 'Detectado nesta mensagem',
            Add: 'Adicionar',
            'Add all': 'Adicionar todos',
            nobles: 'nobres',
            'First noble': 'Primeiro nobre',
            'Added to the table!': 'Adicionado \u00e0 tabela!',
            snipes: 'snips',
            Back: 'Voltar',
            'Collapse all': 'Recolher tudo',
            'Expand all': 'Expandir tudo',
            Recalculate: 'Recalcular',
            Close: 'Fechar',
            'Select at least one unit!': 'Selecione pelo menos uma unidade!',
            'Add at least one valid target!':
                'Adicione pelo menos um alvo v\u00e1lido!',
            'Some rows have invalid data (check the coordinates and the dd/mm/yyyy HH:mm:ss format)!':
                'Algumas linhas t\u00eam dados inv\u00e1lidos (verifique as coordenadas e o formato dd/mm/aaaa HH:mm:ss)!',
            'Could not copy to the clipboard!':
                'N\u00e3o foi poss\u00edvel copiar para a \u00e1rea de transfer\u00eancia!',
            'Unit data is not available, reload the page!':
                'Os dados das unidades n\u00e3o est\u00e3o dispon\u00edveis, recarregue a p\u00e1gina!',
            'Expand or collapse village': 'Expandir ou recolher aldeia',
            'Sound alert': 'Alerta sonoro para esta ordem (1 min, 30 s, 10 s)',
            Complete: 'Completo',
            'Mark as complete': 'Marcar como completo (remove da lista)',
            'Marked as complete!': 'Marcado como completo!',
            'Confirm complete': 'Confirmar',
            'Cancel': 'Cancelar',
            'Complete this target?': 'Marcar este alvo como completo?',
            'It will also be removed from the targets list.':
                'Tamb\u00e9m ser\u00e1 removido da lista de alvos.',
            // string identifiers which need to be translated for text parser to identify them on other languages
            Noble: 'Nobre',
            'Village:': 'Aldeia:',
            'Arrival time:': 'Arrival time:',
        },
        es_ES: {
            'Mass Snipe': 'Snip en masa',
            Help: 'Ayuda',
            'There was an error!': '¡Ocurrió un error!',
            'There was an error while fetching the data!':
                '¡Se produjo un error al obtener los datos!',
            'Redirecting...': 'Redireccionando...',
            'There was an error fetching villages by group!':
                '¡Se produjo un error al buscar pueblos por grupo!',
            'An error occured while fetching troop counts!':
                '¡Se produjo un error al obtener el recuento de tropas!',
            Village: 'Pueblo',
            'Landing Time': 'Hora de llegada',
            Sigil: 'Sigil',
            'Min. Amount': 'Cantidad mínima',
            'Min. Total Troops': 'Tropas totales mín.',
            Action: 'Acción',
            'Add new Snipe': 'Añadir nuevo snip',
            'Calculate Times': 'Calcular tiempos',
            From: 'Origen',
            To: 'Destino',
            Unit: 'Unidad',
            Distance: 'Distancia',
            'Launch Time': 'Hora de salida',
            'Send in': 'Mandar',
            Send: 'Enviar',
            'No possible snipe options found!': '¡No hay snips posibles!',
            'combinations found': 'combinaciones encontradas',
            'Export as BB Code': 'Exportar como Código BB',
            'Nothing to export!': '¡Nada para exportar!',
            'Copied on clipboard!': '¡Copiado al portapapeles!',
            Command: 'Orden',
            Status: 'Status',
            'Reset Script': 'Resetear script',
            'Script configuration has been reset!':
                '¡La configuración se ha reseteado!',
            'Already exists!': '¡Ya existe!',
            'Mass Import': 'Importar en masa',
            'Paste text here from a forum thread':
                'Pega aquí el texto del foro o del mensaje',
            'There has been an error while parsing the text!':
                '¡Ocurrió un error al analizar el texto!',
            'No trains could be found!': '¡Ningún tren encontrado!',
            'This field can not be empty!': '¡Este campo no puede estar vacío!',
            'Remove combination': 'Eliminar combinación',
            Target: 'Objetivo',
            Targets: 'Objetivos',
            Units: 'Unidades',
            Hide: 'Ocultar',
            'Detected in this message': 'Detectado en este mensaje',
            Add: 'Añadir',
            'Add all': 'Añadir todos',
            nobles: 'nobles',
            'First noble': 'Primer noble',
            'Added to the table!': '¡Añadido a la tabla!',
            snipes: 'snips',
            Back: 'Volver',
            'Collapse all': 'Colapsar todo',
            'Expand all': 'Expandir todo',
            Recalculate: 'Recalcular',
            Close: 'Cerrar',
            'Select at least one unit!': '¡Selecciona al menos una unidad!',
            'Add at least one valid target!':
                '¡Añade al menos un objetivo válido!',
            'Some rows have invalid data (check the coordinates and the dd/mm/yyyy HH:mm:ss format)!':
                'Hay filas con datos no válidos (revisa las coordenadas y el formato dd/mm/aaaa HH:mm:ss).',
            'Could not copy to the clipboard!':
                '¡No se pudo copiar al portapapeles!',
            'Unit data is not available, reload the page!':
                '¡No hay datos de unidades, recarga la página!',
            'Expand or collapse village': 'Expandir o colapsar pueblo',
            'Sound alert': 'Alerta sonora para esta orden (1 min, 30 s, 10 s)',
            Complete: 'Completo',
            'Mark as complete': 'Marcar como completo (lo quita de la lista)',
            'Marked as complete!': '¡Marcado como completo!',
            'Confirm complete': 'Confirmar',
            'Cancel': 'Cancelar',
            'Complete this target?': '¿Marcar este objetivo como completo?',
            'It will also be removed from the targets list.':
                'También se quitará de la lista de pueblos.',
            // string identifiers which need to be translated for text parser to identify them on other languages
            Noble: 'Noble',
            'Village:': 'Pueblo:',
            'Arrival time:': 'Arrival time:',
        },
    },
    allowedMarkets: [],
    allowedScreens: [],
    allowedModes: [],
    isDebug: DEBUG,
    enableCountApi: true,
};

// twSDK (versión reducida: solo lo que usa este script)
window.twSDK = {
    // variables
    scriptData: {},
    translations: {},
    allowedMarkets: [],
    allowedScreens: [],
    allowedModes: [],
    enableCountApi: true,
    isDebug: false,
    // helper variables
    market: game_data.market,
    units: game_data.units,
    village: game_data.village,
    coordsRegex: /\d{1,3}\|\d{1,3}/g,
    dateTimeMatch:
        /(?:[A-Z][a-z]{2}\s+\d{1,2},\s*\d{0,4}\s+|today\s+at\s+|tomorrow\s+at\s+)\d{1,2}:\d{2}:\d{2}:?\.?\d{0,3}/,
    unitInfoInterface: '/interface.php?func=get_unit_info',
    worldDataVillages: '/map/village.txt',

    // internal methods
    _initDebug: function () {
        const scriptInfo = this.scriptInfo();
        console.debug(`${scriptInfo} It works!`);
        console.debug(`${scriptInfo} HELP:`, this.scriptData.helpLink);
        if (this.isDebug) {
            console.debug(`${scriptInfo} Market:`, game_data.market);
            console.debug(`${scriptInfo} World:`, game_data.world);
            console.debug(`${scriptInfo} Screen:`, game_data.screen);
            console.debug(`${scriptInfo} Locale:`, game_data.locale);
        }
    },

    // public methods
    calculateDistance: function (from, to) {
        const [x1, y1] = from.split('|').map(Number);
        const [x2, y2] = to.split('|').map(Number);
        const deltaX = Math.abs(x1 - x2);
        const deltaY = Math.abs(y1 - y2);
        return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    },
    cleanString: function (string) {
        try {
            return decodeURIComponent(string).replace(/\+/g, ' ');
        } catch (error) {
            console.error(error, string);
            return string;
        }
    },
    // Copia al portapapeles (con alternativa si el navegador bloquea la API moderna)
    copyToClipboard: async function (string) {
        try {
            await navigator.clipboard.writeText(string);
            return true;
        } catch (error) {
            try {
                const area = document.createElement('textarea');
                area.value = string;
                area.setAttribute('readonly', '');
                area.style.cssText =
                    'position:fixed;top:-1000px;left:-1000px;opacity:0;';
                document.body.appendChild(area);
                area.select();
                const ok = document.execCommand('copy');
                area.remove();
                return !!ok;
            } catch (fallbackError) {
                console.error(fallbackError);
                return false;
            }
        }
    },
    csvToArray: function (strData, strDelimiter = ',') {
        var objPattern = new RegExp(
            '(\\' +
                strDelimiter +
                '|\\r?\\n|\\r|^)' +
                '(?:"([^"]*(?:""[^"]*)*)"|' +
                '([^"\\' +
                strDelimiter +
                '\\r\\n]*))',
            'gi'
        );
        var arrData = [[]];
        var arrMatches = null;
        while ((arrMatches = objPattern.exec(strData))) {
            var strMatchedDelimiter = arrMatches[1];
            if (
                strMatchedDelimiter.length &&
                strMatchedDelimiter !== strDelimiter
            ) {
                arrData.push([]);
            }
            var strMatchedValue;

            if (arrMatches[2]) {
                strMatchedValue = arrMatches[2].replace(
                    new RegExp('""', 'g'),
                    '"'
                );
            } else {
                strMatchedValue = arrMatches[3];
            }
            arrData[arrData.length - 1].push(strMatchedValue);
        }
        return arrData;
    },
    formatAsNumber: function (number) {
        return parseInt(number).toLocaleString('de');
    },
    formatDateTime: function (dateTime) {
        dateTime = new Date(dateTime);
        return (
            this.zeroPad(dateTime.getDate(), 2) +
            '/' +
            this.zeroPad(dateTime.getMonth() + 1, 2) +
            '/' +
            dateTime.getFullYear() +
            ' ' +
            this.zeroPad(dateTime.getHours(), 2) +
            ':' +
            this.zeroPad(dateTime.getMinutes(), 2) +
            ':' +
            this.zeroPad(dateTime.getSeconds(), 2)
        );
    },
    // Igual que formatDateTime pero con milésimas: dd/mm/yyyy HH:mm:ss:mmm
    formatDateTimeMs: function (dateTime) {
        dateTime = new Date(dateTime);
        return (
            this.formatDateTime(dateTime) +
            ':' +
            this.zeroPad(dateTime.getMilliseconds(), 3)
        );
    },
    // Hora del servidor como Date (se construye por componentes: así no depende
    // de cómo cada navegador interprete cadenas de fecha)
    getServerDateTimeObject: function () {
        const [day, month, year] = jQuery('#serverDate')
            .text()
            .trim()
            .split('/')
            .map(Number);
        const [hours, minutes, seconds] = jQuery('#serverTime')
            .text()
            .trim()
            .split(':')
            .map(Number);
        return new Date(year, month - 1, day, hours, minutes, seconds || 0);
    },
    // Convierte "hoy a las 10:44:20:244" / "mañana a las..." / "el 26.10. a las..."
    // en "dd/mm/yyyy HH:mm:ss"
    getTimeFromString: function (timeLand) {
        const pad = (n) => this.zeroPad(n, 2);
        const serverDate = jQuery('#serverDate')
            .text()
            .trim()
            .split('/')
            .map(Number);
        const [sDay, sMonth, sYear] = serverDate;

        const timeMatch = String(timeLand).match(/\d{1,2}:\d{2}:\d{2}(?::\d{1,3})?/);
        if (!timeMatch) {
            throw new Error('No time found in: ' + timeLand);
        }
        const time = timeMatch[0];

        const lang = window.lang || {};
        const patterns = {
            today: lang['aea2b0aa9ae1534226518faaefffdaad'] || 'today at %s',
            tomorrow:
                lang['57d28d1b211fddbb7a499ead5bf23079'] || 'tomorrow at %s',
        };

        const isToday = new RegExp(
            patterns.today.replace('%s', '([\\d+|:]+)')
        ).test(timeLand);
        const isTomorrow = new RegExp(
            patterns.tomorrow.replace('%s', '([\\d+|:]+)')
        ).test(timeLand);

        if (isToday) {
            return `${pad(sDay)}/${pad(sMonth)}/${sYear} ${time}`;
        }

        if (isTomorrow) {
            const tomorrow = new Date(sYear, sMonth - 1, sDay + 1);
            return `${pad(tomorrow.getDate())}/${pad(
                tomorrow.getMonth() + 1
            )}/${tomorrow.getFullYear()} ${time}`;
        }

        const dateMatch = String(timeLand).match(/(\d{1,2})[./](\d{1,2})/);
        if (!dateMatch) {
            throw new Error('No date found in: ' + timeLand);
        }
        const day = parseInt(dateMatch[1], 10);
        const month = parseInt(dateMatch[2], 10);
        let year = sYear;
        // pasamos de diciembre a enero
        if (month < sMonth - 6) year += 1;
        return `${pad(day)}/${pad(month)}/${year} ${time}`;
    },
    getWorldUnitInfo: async function () {
        const TIME_INTERVAL = 60 * 60 * 1000 * 24 * 7;
        const lastUpdated =
            parseInt(localStorage.getItem('units_info_last_updated')) || 0;
        const stored = localStorage.getItem('units_info');

        if (stored && Date.now() < lastUpdated + TIME_INTERVAL) {
            try {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.config) return parsed;
            } catch (error) {
                console.warn('units_info cache is corrupted, refetching');
            }
        }

        const response = await jQuery.ajax({
            url: this.unitInfoInterface,
        });
        const unitInfo = this.xml2json(jQuery(response));
        localStorage.setItem('units_info', JSON.stringify(unitInfo));
        localStorage.setItem('units_info_last_updated', Date.now());

        return unitInfo;
    },
    scriptInfo: function (scriptData = this.scriptData) {
        return `[${scriptData.name} ${scriptData.version}]`;
    },
    secondsToHms: function (timestamp) {
        timestamp = Math.max(0, Math.floor(timestamp));
        const hours = Math.floor(timestamp / 60 / 60);
        const minutes = Math.floor(timestamp / 60) - hours * 60;
        const seconds = timestamp % 60;
        return (
            hours.toString().padStart(2, '0') +
            ':' +
            minutes.toString().padStart(2, '0') +
            ':' +
            seconds.toString().padStart(2, '0')
        );
    },
    tt: function (string) {
        const locale = this.translations[game_data.locale];
        if (locale !== undefined && locale[string] !== undefined) {
            return locale[string];
        }
        const fallback = this.translations['en_DK'];
        if (fallback !== undefined && fallback[string] !== undefined) {
            return fallback[string];
        }
        return string;
    },
    xml2json: function ($xml) {
        let data = {};
        const _self = this;
        $.each($xml.children(), function (i) {
            let $this = $(this);
            if ($this.children().length > 0) {
                data[$this.prop('tagName')] = _self.xml2json($this);
            } else {
                data[$this.prop('tagName')] = $.trim($this.text());
            }
        });
        return data;
    },
    worldDataAPI: async function (entity) {
        const TIME_INTERVAL = 60 * 60 * 1000; // fetch data every hour
        const LAST_UPDATED_TIME = localStorage.getItem(
            `${entity}_last_updated`
        );

        // check if entity is allowed and can be fetched
        const allowedEntities = ['village'];
        if (!allowedEntities.includes(entity)) {
            throw new Error(`Entity ${entity} does not exist!`);
        }

        // initial world data
        const worldData = {};

        const dbConfig = {
            village: {
                dbName: 'villagesDb',
                dbTable: 'villages',
                key: 'villageId',
                url: twSDK.worldDataVillages,
            },
        };

        // Helpers: Fetch entity data and save to IndexedDB
        const fetchDataAndSave = async () => {
            const DATA_URL = dbConfig[entity].url;

            let responseData = [];
            try {
                // fetch data
                const response = await jQuery.ajax(DATA_URL);
                const data = twSDK.csvToArray(response);

                // prepare data to be saved in db
                responseData = data
                    .filter((item) => item[0] != '')
                    .map((item) => {
                        return {
                            villageId: parseInt(item[0]),
                            villageName: twSDK.cleanString(item[1]),
                            villageX: item[2],
                            villageY: item[3],
                            playerId: parseInt(item[4]),
                            villagePoints: parseInt(item[5]),
                            villageType: parseInt(item[6]),
                        };
                    });
            } catch (error) {
                throw Error(`Error fetching ${DATA_URL}`);
            }

            // save data in db: si falla seguimos con los datos en memoria
            try {
                await saveToIndexedDbStorage(
                    dbConfig[entity].dbName,
                    dbConfig[entity].dbTable,
                    dbConfig[entity].key,
                    responseData
                );
                localStorage.setItem(`${entity}_last_updated`, Date.now());
            } catch (error) {
                console.warn(
                    'Could not cache world data in IndexedDB:',
                    error
                );
            }

            return responseData;
        };

        // Helpers: IndexedDB database/store management
        // Repairs databases created by older or interrupted script versions.
        const indexedDbStoreConfig = {
            villagesDb: { villages: { keyPath: 'villageId' } },
        };

        function createIndexedDbStore(db, dbName, table, keyId = '') {
            if (db.objectStoreNames.contains(table)) return;

            const config =
                indexedDbStoreConfig[dbName] &&
                indexedDbStoreConfig[dbName][table];

            if (keyId) {
                db.createObjectStore(table, { keyPath: keyId });
            } else if (config && config.keyPath) {
                db.createObjectStore(table, { keyPath: config.keyPath });
            } else {
                db.createObjectStore(table, { autoIncrement: true });
            }
        }

        function openDatabaseWithStore(dbName, table, keyId = '') {
            return new Promise((resolve, reject) => {
                let settled = false;
                const fail = (error) => {
                    if (settled) return;
                    settled = true;
                    reject(
                        error instanceof Error
                            ? error
                            : new Error(String(error || 'IndexedDB error'))
                    );
                };
                const succeed = (db) => {
                    if (settled) {
                        db.close();
                        return;
                    }
                    settled = true;
                    resolve(db);
                };

                let request;
                try {
                    request = indexedDB.open(dbName);
                } catch (error) {
                    fail(error);
                    return;
                }

                request.onupgradeneeded = () => {
                    try {
                        createIndexedDbStore(
                            request.result,
                            dbName,
                            table,
                            keyId
                        );
                    } catch (error) {
                        fail(error);
                    }
                };

                request.onerror = () =>
                    fail(
                        request.error ||
                            new Error(
                                `Could not open IndexedDB database "${dbName}".`
                            )
                    );

                request.onsuccess = () => {
                    const db = request.result;
                    db.onversionchange = () => db.close();

                    // A database may already exist but lack the store this script needs.
                    // IndexedDB only fires onupgradeneeded for a new or upgraded version,
                    // so explicitly upgrade the version when the store is missing.
                    if (db.objectStoreNames.contains(table)) {
                        succeed(db);
                        return;
                    }

                    const nextVersion = db.version + 1;
                    db.close();

                    let upgradeRequest;
                    try {
                        upgradeRequest = indexedDB.open(dbName, nextVersion);
                    } catch (error) {
                        fail(error);
                        return;
                    }

                    upgradeRequest.onupgradeneeded = () => {
                        try {
                            createIndexedDbStore(
                                upgradeRequest.result,
                                dbName,
                                table,
                                keyId
                            );
                        } catch (error) {
                            fail(error);
                        }
                    };
                    upgradeRequest.onerror = () =>
                        fail(
                            upgradeRequest.error ||
                                new Error(
                                    `Could not repair IndexedDB store "${table}" in "${dbName}".`
                                )
                        );
                    upgradeRequest.onsuccess = () => {
                        const upgradedDb = upgradeRequest.result;
                        upgradedDb.onversionchange = () => upgradedDb.close();
                        if (!upgradedDb.objectStoreNames.contains(table)) {
                            upgradedDb.close();
                            fail(
                                new Error(
                                    `IndexedDB store "${table}" is missing from "${dbName}" after upgrade.`
                                )
                            );
                            return;
                        }
                        succeed(upgradedDb);
                    };
                };
            });
        }

        // Save data to IndexedDB. If the object store is missing, it is created
        // through a real database version upgrade instead of assuming it exists.
        async function saveToIndexedDbStorage(dbName, table, keyId, data) {
            const db = await openDatabaseWithStore(dbName, table, keyId);

            return new Promise((resolve, reject) => {
                let transaction;
                try {
                    transaction = db.transaction(table, 'readwrite');
                    const store = transaction.objectStore(table);
                    store.clear();
                    (Array.isArray(data) ? data : []).forEach((item) =>
                        store.put(item)
                    );
                } catch (error) {
                    db.close();
                    reject(error);
                    return;
                }

                transaction.oncomplete = () => {
                    db.close();
                    resolve();
                };
                transaction.onerror = () => {
                    const error =
                        transaction.error ||
                        new Error(
                            `Could not save data to IndexedDB store "${table}".`
                        );
                    db.close();
                    reject(error);
                };
                transaction.onabort = () => {
                    const error =
                        transaction.error ||
                        new Error(
                            `Saving IndexedDB store "${table}" was aborted.`
                        );
                    db.close();
                    reject(error);
                };
            });
        }

        // Read all records from IndexedDB using a readonly transaction.
        // Also repairs a missing object store before attempting the transaction.
        async function getAllData(dbName, table) {
            const config =
                indexedDbStoreConfig[dbName] &&
                indexedDbStoreConfig[dbName][table];
            const keyId = config && config.keyPath ? config.keyPath : '';
            const db = await openDatabaseWithStore(dbName, table, keyId);

            return new Promise((resolve, reject) => {
                let transaction;
                let dbQuery;
                try {
                    transaction = db.transaction(table, 'readonly');
                    dbQuery = transaction.objectStore(table).getAll();
                } catch (error) {
                    db.close();
                    reject(error);
                    return;
                }

                dbQuery.onsuccess = () => {
                    const result = dbQuery.result || [];
                    db.close();
                    resolve(result);
                };
                dbQuery.onerror = () => {
                    const error =
                        dbQuery.error ||
                        new Error(
                            `Could not read IndexedDB store "${table}".`
                        );
                    db.close();
                    reject(error);
                };
                transaction.onabort = () => {
                    const error =
                        transaction.error ||
                        new Error(
                            `Reading IndexedDB store "${table}" was aborted.`
                        );
                    db.close();
                    reject(error);
                };
            });
        }

        // Helpers: Transform an array of objects into an array of arrays
        function objectToArray(arrayOfObjects) {
            return arrayOfObjects.map((item) => [
                item.villageId,
                item.villageName,
                item.villageX,
                item.villageY,
                item.playerId,
                item.villagePoints,
                item.villageType,
            ]);
        }

        // Si la caché está vigente se usa; si está vacía, rota o caducada se vuelve a descargar
        let cached = null;
        if (
            LAST_UPDATED_TIME !== null &&
            Date.now() < parseInt(LAST_UPDATED_TIME) + TIME_INTERVAL
        ) {
            try {
                cached = await getAllData(
                    dbConfig[entity].dbName,
                    dbConfig[entity].dbTable
                );
            } catch (error) {
                console.warn('Could not read cached world data:', error);
            }
        }

        worldData[entity] =
            cached && cached.length ? cached : await fetchDataAndSave();

        // transform the data so at the end an array of array is returned
        return objectToArray(worldData[entity]);
    },
    zeroPad: function (num, count) {
        var numZeropad = num + '';
        while (numZeropad.length < count) {
            numZeropad = '0' + numZeropad;
        }
        return numZeropad;
    },

    // initialize library
    init: async function (scriptConfig) {
        const {
            scriptData,
            translations,
            allowedMarkets,
            allowedScreens,
            allowedModes,
            isDebug,
            enableCountApi,
        } = scriptConfig;

        this.scriptData = scriptData;
        this.translations = translations;
        this.allowedMarkets = allowedMarkets;
        this.allowedScreens = allowedScreens;
        this.allowedModes = allowedModes;
        this.enableCountApi = enableCountApi;
        this.isDebug = isDebug;

        twSDK._initDebug();
    },
};

(async function () {
    // Si el script se ejecuta dos veces, paramos lo de la ejecución anterior
    if (typeof window.__raMassSnipeCleanup === 'function') {
        try {
            window.__raMassSnipeCleanup();
        } catch (error) {
            console.warn(error);
        }
    }

    // Initialize Library
    await twSDK.init(scriptConfig);
    const scriptInfo = twSDK.scriptInfo();
    const tt = (string) => twSDK.tt(string);
    const notify = raNotify;
    const icon = raIcon;
    const esc = raEscape;

    const PREFIX = scriptConfig.scriptData.prefix;
    const ORIGINAL_TITLE =
        window.__raMassSnipeTitle || (window.__raMassSnipeTitle = document.title);

    const DEFAULT_VALUES = {
        SELECTED_UNITS: ['spear', 'sword', 'archer', 'heavy'],
    };

    // Un color distinto por pueblo propio (se repiten a partir del 10º)
    const VILLAGE_COLORS = [
        '#818cf8', // índigo
        '#34d399', // esmeralda
        '#fbbf24', // ámbar
        '#22d3ee', // cian
        '#c084fc', // violeta
        '#a3e635', // lima
        '#fb923c', // naranja
        '#f472b6', // rosa
        '#60a5fa', // azul
        '#2dd4bf', // turquesa
    ];

    // Patrones para leer mensajes (MP) con trenes de nobles
    const VILLAGE_LABEL_REGEX =
        /\b(?:Pueblo|Village|Aldeia|Dorf|Villaggio)\s*:/i;
    const NOBLE_LINE_REGEX = /noble|nobre|nobile|adels|snob/i;
    const MESSAGE_DATETIME_REGEX =
        /(\d{1,2})\.(\d{1,2})\.(\d{2,4})\s+(\d{1,2}):(\d{2}):(\d{2})(?::(\d{1,3}))?/;
    const COORD_ONLY_REGEX = /^\s*(\d{1,3})\|(\d{1,3})\s*$/;
    const LANDING_REGEX =
        /^\s*(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})(?::(\d{1,3}))?\s*$/;

    const { worldUnitInfo, villages = [] } =
        (await fetchWorldConfigData()) || {};

    // coordenada -> id de pueblo (para enlazar al pueblo objetivo)
    const villageIdByCoord = new Map();
    const villageNameByCoord = new Map();
    villages.forEach((village) => {
        villageIdByCoord.set(village[2] + '|' + village[3], village[0]);
        villageNameByCoord.set(village[2] + '|' + village[3], village[1]);
    });

    // snipes detectados en el mensaje actual (si lo hay)
    let detectedSnipes = [];
    let resizeObserver = null;

    // Estado de la aplicación (se reinicia al resetear el script)
    let state = createState();

    function createState() {
        return {
            snipes: [], // combinaciones calculadas
            collapsed: new Set(), // ids de pueblos colapsados
            villageStyle: new Map(), // id de pueblo -> { number, color }
            cols: 2,
            calculating: false,
            clockOffset: 0,
            lastClockText: null,
            completed: new Set(), // objetivos marcados como completos
            alerts: new Map(), // uid -> umbrales (segundos) ya avisados
            audioCtx: null,
            lastTitle: null,
            tickerId: null,
        };
    }

    // Entry Point
    (async function () {
        try {
            mountApp();
        } catch (error) {
            notify(tt('There was an error!'), 'error');
            console.error(`${scriptInfo} Error:`, error);
        }
    })();

    window.__raMassSnipeCleanup = function () {
        stopTicker();
        if (resizeObserver) resizeObserver.disconnect();
        jQuery(document).off('.raMs');
        document.title = ORIGINAL_TITLE;
    };

    // Monta (o vuelve a montar) toda la interfaz
    function mountApp() {
        stopTicker();
        if (resizeObserver) resizeObserver.disconnect();
        state = createState();

        // build user interface
        buildUI();

        // register event handlers
        handlePanelControls();
        handleAddNewSnipeNeeded();
        handleRemoveSnipeNeeded();
        handleCalculateTimes();
        handleAddSnipeNeededFromDOM();
        handleMassImport();
        handleExportBBCode();
        handleResetScript();
        handleResultsInteractions();
        handleDetectedImport();
        handleInputPersistence();

        syncClock();
        startTicker();
        watchPanelWidth();
    }

    // ===================================================================
    // Render: Build user interface
    // ===================================================================
    function buildUI() {
        const { selectedUnits, snipesNeeded } = initDefaultValues();

        // solo se ofrece lo que aún no está guardado en la tabla de objetivos
        detectedSnipes = detectMessageSnipes().filter(
            (item) => !isAlreadySaved(item, snipesNeeded || [])
        );

        const unitPickerHtml = buildUnitsPicker(selectedUnits, [
            'spy',
            'militia',
        ]);
        const snipesNeededTable = buildSnipesNeededTable(snipesNeeded);
        const detectedBlock = buildDetectedBlock(detectedSnipes);

        const content = `
            <div id="raSetupView" class="ra-view">
                ${detectedBlock}

                <section class="ra-card">
                    <div class="ra-card-head">
                        ${icon('shield', 15)}
                        <span>${tt('Units')}</span>
                    </div>
                    <div class="ra-card-body">
                        ${unitPickerHtml}
                    </div>
                </section>

                <section class="ra-card">
                    <div class="ra-card-head">
                        ${icon('crosshair', 15)}
                        <span>${tt('Targets')}</span>
                        <a href="javascript:void(0);" id="raAddNewSnipeNeededBtn" class="ra-btn ra-btn-sm ra-spacer">
                            ${icon('plus', 14)} ${tt('Add new Snipe')}
                        </a>
                    </div>
                    <div class="ra-card-body">
                        ${snipesNeededTable}
                    </div>
                </section>

                <div class="ra-actions">
                    <a href="javascript:void(0);" class="ra-btn ra-btn-primary ra-calc-btn">
                        ${icon('zap', 15)} ${tt('Calculate Times')}
                    </a>
                    <a href="javascript:void(0);" id="raMassImportBtn" class="ra-btn">
                        ${icon('upload', 15)} ${tt('Mass Import')}
                    </a>
                    <a href="javascript:void(0);" class="ra-btn ra-export-btn">
                        ${icon('copy', 15)} ${tt('Export as BB Code')}
                    </a>
                    <a href="javascript:void(0);" id="raResetScriptBtn" class="ra-btn ra-btn-ghost ra-spacer">
                        ${icon('rotate-ccw', 15)} ${tt('Reset Script')}
                    </a>
                </div>
            </div>

            <div id="raResultsView" class="ra-view" style="display:none;">
                <div class="ra-toolbar">
                    <a href="javascript:void(0);" id="raBackBtn" class="ra-btn">
                        ${icon('arrow-left', 15)} ${tt('Back')}
                    </a>
                    <div class="ra-results-head">
                        <span class="ra-count-big" id="raPossibleCombinationsCount">0</span>
                        <span>${tt('combinations found')}</span>
                    </div>
                    <div class="ra-toolbar-actions ra-spacer">
                        <a href="javascript:void(0);" id="raCollapseAllBtn" class="ra-btn ra-btn-sm ra-btn-ghost" title="${esc(
                            tt('Collapse all')
                        )}">
                            ${icon('chevrons-down-up', 14)} ${tt('Collapse all')}
                        </a>
                        <a href="javascript:void(0);" id="raExpandAllBtn" class="ra-btn ra-btn-sm ra-btn-ghost" title="${esc(
                            tt('Expand all')
                        )}">
                            ${icon('chevrons-up-down', 14)} ${tt('Expand all')}
                        </a>
                        <a href="javascript:void(0);" class="ra-btn ra-btn-sm ra-export-btn">
                            ${icon('copy', 14)} ${tt('Export as BB Code')}
                        </a>
                        <a href="javascript:void(0);" class="ra-btn ra-btn-sm ra-btn-primary ra-calc-btn">
                            ${icon('refresh-cw', 14)} ${tt('Recalculate')}
                        </a>
                    </div>
                </div>
                <div id="raResults"></div>
            </div>
        `;

        renderFloatingPanel(content);
    }

    // Render: Floating panel (ventana flotante, arrastrable y ocultable)
    function renderFloatingPanel(body) {
        // si el script se ejecuta dos veces, sustituimos la ventana anterior
        jQuery(`#${PREFIX}`).remove();
        jQuery('#raMassSnipeToggle').remove();
        jQuery('#raMassSnipeStyle').remove();

        // tipografía profesional (si el juego la bloquea, se usa la de sistema)
        if (!document.getElementById('raMassSnipeFonts')) {
            const link = document.createElement('link');
            link.id = 'raMassSnipeFonts';
            link.rel = 'stylesheet';
            link.href =
                'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap';
            document.head.appendChild(link);
        }

        const html = `
            <style id="raMassSnipeStyle">
                /* ===== Variables de diseño ===== */
                .ra-ms-panel, .ra-ms-toggle {
                    --ra-bg: #0a0c12;
                    --ra-surface: #10131b;
                    --ra-surface-2: #161a25;
                    --ra-surface-3: #1d2230;
                    --ra-border: #212839;
                    --ra-border-strong: #2e374d;
                    --ra-text: #e8ebf3;
                    --ra-muted: #8c96ad;
                    --ra-faint: #5b657c;
                    --ra-accent: #6d72f6;
                    --ra-accent-2: #8b5cf6;
                    --ra-accent-soft: rgba(109,114,246,.15);
                    --ra-danger: #ef4444;
                    --ra-success: #34d399;
                    --ra-warning: #fbbf24;
                    --ra-font: 'Inter','Segoe UI',system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;
                    --ra-mono: 'JetBrains Mono','SF Mono','Cascadia Code',Consolas,'Courier New',monospace;
                }

                /* ===== Botón flotante para mostrar / ocultar ===== */
                .ra-ms-toggle {
                    position: fixed; right: 18px; bottom: 18px; z-index: 99998;
                    width: 46px; height: 46px; border-radius: 14px;
                    display: flex; align-items: center; justify-content: center;
                    color: #fff; cursor: pointer; user-select: none;
                    background: linear-gradient(135deg, var(--ra-accent), var(--ra-accent-2));
                    border: 1px solid rgba(255,255,255,.18);
                    box-shadow: 0 8px 24px rgba(109,114,246,.45);
                    transition: transform .15s ease, box-shadow .15s ease;
                }
                .ra-ms-toggle:hover { transform: translateY(-2px); }
                .ra-ms-toggle.is-active { box-shadow: 0 0 0 3px rgba(109,114,246,.35), 0 8px 24px rgba(109,114,246,.45); }

                /* ===== Ventana flotante ===== */
                .ra-ms-panel {
                    position: fixed; top: 70px; right: 20px; z-index: 99999;
                    width: 940px; min-width: 440px; max-width: 96vw; max-height: 88vh;
                    display: flex; flex-direction: column;
                    resize: both; overflow: hidden; color-scheme: dark;
                    background: var(--ra-bg); color: var(--ra-text);
                    font-family: var(--ra-font); font-size: 13px; line-height: 1.45;
                    font-variant-numeric: tabular-nums;
                    border: 1px solid var(--ra-border-strong); border-radius: 14px;
                    box-shadow: 0 28px 70px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.03) inset;
                }
                .ra-ms-panel.ra-hidden { display: none !important; }
                .ra-ms-panel * { box-sizing: border-box; }
                .ra-ms-panel a { text-decoration: none; }
                .ra-ms-panel table, .ra-ms-panel td, .ra-ms-panel th,
                .ra-ms-panel input, .ra-ms-panel textarea, .ra-ms-panel button {
                    font-family: var(--ra-font); font-size: 13px;
                }
                .ra-ms-panel .ra-icon { flex-shrink: 0; pointer-events: none; }
                .ra-ms-panel .ra-view { display: flex; flex-direction: column; gap: 14px; }
                .ra-spacer { margin-left: auto; }
                .ra-tac { text-align: center !important; }

                /* Cabecera */
                .ra-ms-header {
                    display: flex; align-items: center; justify-content: space-between; gap: 10px;
                    padding: 11px 14px; cursor: grab; user-select: none; flex: 0 0 auto;
                    background: linear-gradient(180deg, #141a2b 0%, #0e1322 100%);
                    border-bottom: 1px solid var(--ra-border);
                }
                .ra-ms-header:active { cursor: grabbing; }
                .ra-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
                .ra-logo {
                    width: 30px; height: 30px; border-radius: 9px; flex-shrink: 0;
                    display: flex; align-items: center; justify-content: center; color: #fff;
                    background: linear-gradient(135deg, var(--ra-accent), var(--ra-accent-2));
                    box-shadow: 0 4px 14px rgba(109,114,246,.4);
                }
                .ra-title { font-size: 14px; font-weight: 700; letter-spacing: .1px; color: var(--ra-text); white-space: nowrap; }
                .ra-badge {
                    padding: 2px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 600;
                    color: #a5b4fc; background: var(--ra-accent-soft); border: 1px solid rgba(109,114,246,.35);
                }

                /* Botones */
                .ra-icon-btn {
                    width: 28px; height: 28px; flex-shrink: 0; cursor: pointer;
                    display: inline-flex; align-items: center; justify-content: center;
                    border-radius: 8px; border: 1px solid transparent; background: transparent;
                    color: var(--ra-muted) !important; transition: all .15s ease;
                }
                .ra-icon-btn:hover { color: var(--ra-text) !important; background: var(--ra-surface-3); border-color: var(--ra-border); }
                .ra-icon-btn.is-danger:hover { color: #fda4af !important; background: rgba(244,63,94,.12); border-color: rgba(244,63,94,.38); }
                .ra-btn {
                    display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; cursor: pointer;
                    padding: 8px 14px; border-radius: 9px; line-height: 1;
                    border: 1px solid var(--ra-border-strong); background: var(--ra-surface-2);
                    color: var(--ra-text) !important; font-weight: 600; font-size: 12.5px;
                    transition: background .15s ease, border-color .15s ease, transform .15s ease;
                }
                .ra-btn:hover { border-color: #4a5578; background: var(--ra-surface-3); }
                .ra-btn:active { transform: translateY(1px); }
                .ra-btn:focus-visible, .ra-icon-btn:focus-visible, .ra-village-head:focus-visible {
                    outline: 2px solid #a5b4fc; outline-offset: 2px;
                }
                .ra-btn-primary {
                    padding: 9px 18px; color: #fff !important; border-color: transparent;
                    background: linear-gradient(135deg, var(--ra-accent), var(--ra-accent-2));
                    box-shadow: 0 6px 18px rgba(109,114,246,.35);
                }
                .ra-btn-primary:hover {
                    border-color: transparent; filter: brightness(1.1);
                    background: linear-gradient(135deg, var(--ra-accent), var(--ra-accent-2));
                }
                .ra-btn-ghost { background: transparent; color: var(--ra-muted) !important; border-color: transparent; }
                .ra-btn-ghost:hover { color: var(--ra-text) !important; background: var(--ra-surface-2); border-color: var(--ra-border); }
                .ra-btn-sm { padding: 6px 10px; font-size: 12px; border-radius: 8px; }
                .ra-btn-primary.ra-btn-sm { padding: 6px 12px; }
                .ra-btn-send { color: #6ee7b7 !important; background: rgba(52,211,153,.1); border-color: rgba(52,211,153,.38); }
                .ra-btn-send:hover { background: rgba(52,211,153,.2); border-color: var(--ra-success); }
                .ra-btn.is-loading { opacity: .65; pointer-events: none; }
                .ra-btn.is-loading .ra-icon { animation: ra-spin 1s linear infinite; }
                @keyframes ra-spin { to { transform: rotate(360deg); } }

                /* Cuerpo y pie */
                .ra-ms-body {
                    padding: 14px; flex: 1 1 auto; min-height: 0; overflow-y: auto;
                    scrollbar-width: thin; scrollbar-color: #2a3550 transparent;
                }
                .ra-ms-body::-webkit-scrollbar { width: 8px; }
                .ra-ms-body::-webkit-scrollbar-track { background: transparent; }
                .ra-ms-body::-webkit-scrollbar-thumb { background: #2a3550; border-radius: 8px; }
                .ra-ms-footer {
                    display: flex; align-items: center; justify-content: space-between; gap: 8px; flex: 0 0 auto;
                    padding: 7px 14px; font-size: 11px; color: var(--ra-muted);
                    background: #080b12; border-top: 1px solid var(--ra-border);
                }
                .ra-ms-footer a { color: #a5b4fc !important; display: inline-flex; align-items: center; gap: 5px; }
                .ra-ms-footer a:hover { color: #fff !important; }

                /* Tarjetas / secciones */
                .ra-card { background: var(--ra-surface); border: 1px solid var(--ra-border); border-radius: 12px; overflow: hidden; }
                .ra-card-head {
                    display: flex; align-items: center; gap: 8px; padding: 9px 14px;
                    font-size: 12.5px; font-weight: 600; color: var(--ra-text);
                    background: rgba(255,255,255,.02); border-bottom: 1px solid var(--ra-border);
                }
                .ra-card-head .ra-icon { color: #a5b4fc; }
                .ra-card-body { padding: 12px 14px; }
                .ra-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
                .ra-label { display: block; margin-bottom: 6px; font-size: 12px; font-weight: 600; color: var(--ra-muted); }

                /* Barra de la vista de resultados */
                .ra-toolbar {
                    position: sticky; top: 0; z-index: 5;
                    display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
                    margin: -14px -14px 14px; padding: 10px 14px;
                    background: rgba(10,12,18,.94); backdrop-filter: blur(8px);
                    border-bottom: 1px solid var(--ra-border);
                }
                .ra-toolbar-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
                .ra-results-head { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--ra-muted); }
                .ra-count-big {
                    min-width: 26px; padding: 2px 9px; text-align: center; border-radius: 999px;
                    font-weight: 700; color: #fff; background: linear-gradient(135deg, var(--ra-accent), var(--ra-accent-2));
                }

                /* Inputs */
                .ra-ms-panel input[type="text"], .ra-ms-panel textarea {
                    width: 100%; height: auto !important; padding: 7px 10px !important; outline: none;
                    color: var(--ra-text) !important; background: #080b12 !important;
                    border: 1px solid var(--ra-border-strong) !important; border-radius: 8px !important;
                    box-shadow: none !important; font-weight: 500; transition: border-color .15s, box-shadow .15s;
                }
                .ra-ms-panel input[type="text"]:focus, .ra-ms-panel textarea:focus {
                    border-color: var(--ra-accent) !important; box-shadow: 0 0 0 3px rgba(109,114,246,.25) !important;
                }
                .ra-ms-panel tr.ra-row-invalid input[type="text"] {
                    border-color: rgba(244,63,94,.7) !important; box-shadow: 0 0 0 3px rgba(244,63,94,.15) !important;
                }
                .ra-ms-panel input::placeholder, .ra-ms-panel textarea::placeholder { color: var(--ra-faint); }

                /* Tabla de objetivos */
                .ra-tbl { width: 100%; border-collapse: separate; border-spacing: 0 6px; margin: -6px 0; background: transparent; }
                .ra-ms-panel .ra-tbl thead th {
                    padding: 8px 6px !important; text-align: center !important;
                    font-size: 11.5px; font-weight: 700; letter-spacing: .2px;
                    color: #c7d2fe !important; text-shadow: none !important;
                    background: #1a2140 !important; background-image: none !important;
                    border: 0 !important; border-bottom: 1px solid var(--ra-border-strong) !important;
                }
                .ra-ms-panel .ra-tbl thead th:first-child { border-radius: 8px 0 0 8px; }
                .ra-ms-panel .ra-tbl thead th:last-child { border-radius: 0 8px 8px 0; }
                .ra-tbl td { padding: 0 4px; background: transparent; border: 0; }

                /* Selector de unidades */
                .ra-units { display: flex; flex-wrap: wrap; gap: 8px; }
                .ra-unit-chip { position: relative; cursor: pointer; margin: 0; }
                .ra-unit-chip input { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
                .ra-chip-body {
                    display: flex; align-items: center; justify-content: center;
                    width: 36px; height: 36px; border-radius: 10px;
                    background: var(--ra-surface-2); border: 1px solid var(--ra-border-strong);
                    transition: all .15s ease;
                }
                .ra-chip-body img { width: 18px; height: 18px; image-rendering: auto; opacity: .45; filter: grayscale(.8); transition: all .15s ease; }
                .ra-unit-chip:hover .ra-chip-body { border-color: var(--ra-accent); }
                .ra-unit-chip input:focus-visible + .ra-chip-body { outline: 2px solid #a5b4fc; outline-offset: 2px; }
                .ra-unit-chip input:checked + .ra-chip-body {
                    background: var(--ra-accent-soft); border-color: var(--ra-accent);
                    box-shadow: 0 0 0 3px rgba(109,114,246,.18);
                }
                .ra-unit-chip input:checked + .ra-chip-body img { opacity: 1; filter: none; }

                /* Coordenada del pueblo objetivo (siempre en rojo) */
                a.ra-target-coord, a.ra-target-coord:visited, span.ra-target-coord {
                    display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; width: max-content;
                    padding: 3px 9px; border-radius: 7px; color: #fff !important;
                    font-family: var(--ra-mono); font-size: 12.5px; font-weight: 700; letter-spacing: .2px;
                    background: linear-gradient(135deg, #dc2626, #ef4444);
                    box-shadow: 0 0 0 1px rgba(239,68,68,.45), 0 3px 12px rgba(239,68,68,.3);
                }
                a.ra-target-coord:hover { filter: brightness(1.12); color: #fff !important; }

                /* Detección en mensajes (MP) */
                .ra-detected {
                    padding: 12px 14px; border-radius: 12px;
                    border: 1px solid rgba(109,114,246,.5);
                    background: linear-gradient(135deg, rgba(109,114,246,.16), rgba(139,92,246,.05));
                }
                .ra-detected-title { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-weight: 700; color: #c7d2fe; }
                .ra-detected-row {
                    display: flex; flex-wrap: wrap; align-items: center; gap: 14px;
                    padding: 9px 0; border-top: 1px solid rgba(109,114,246,.22);
                }
                .ra-detected-row .ra-btn { margin-left: auto; }
                .ra-detected-footer { padding-top: 8px; border-top: 1px solid rgba(109,114,246,.22); text-align: right; }
                .ra-meta { display: inline-flex; align-items: center; gap: 6px; color: var(--ra-muted); font-size: 12px; }
                .ra-meta b { color: var(--ra-text); font-family: var(--ra-mono); font-weight: 600; }

                /* Resultados: pueblos propios en dos columnas */
                .ra-cols { display: flex; align-items: flex-start; gap: 12px; }
                .ra-col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
                .ra-village {
                    --vc: #818cf8; --vc-rgb: 129,140,248;
                    overflow: hidden; background: var(--ra-surface);
                    border: 1px solid var(--ra-border); border-left: 3px solid var(--vc); border-radius: 12px;
                }
                .ra-village-head {
                    display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding: 10px 12px;
                    cursor: pointer; user-select: none;
                    background: linear-gradient(90deg, rgba(var(--vc-rgb),.17), rgba(var(--vc-rgb),.02) 75%);
                    transition: background .15s ease;
                }
                .ra-village-head:hover { background: linear-gradient(90deg, rgba(var(--vc-rgb),.26), rgba(var(--vc-rgb),.04) 75%); }
                .ra-village-num {
                    width: 24px; height: 24px; flex-shrink: 0; border-radius: 7px;
                    display: inline-flex; align-items: center; justify-content: center;
                    font-family: var(--ra-mono); font-size: 11.5px; font-weight: 700;
                    color: #0a0c12; background: var(--vc);
                }
                /* la cabecera se reparte en dos filas: objetivo + contadores arriba; hora de llegada + Completo debajo */
                .ra-village-title { display: contents; }
                a.ra-village-coord, a.ra-village-coord:visited {
                    display: inline-flex; align-items: center; gap: 5px; width: max-content; max-width: 100%;
                    color: var(--vc) !important; font-family: var(--ra-mono); font-size: 13px; font-weight: 700;
                }
                a.ra-village-coord:hover { filter: brightness(1.2); text-decoration: underline; }
                .ra-village-name { display: inline-flex; align-items: center; gap: 5px; order: 5; flex: 1 1 auto; font-size: 11.5px; color: var(--ra-muted); white-space: nowrap; }
                .ra-village-name b { color: var(--ra-text); font-family: var(--ra-mono); font-weight: 600; }
                .ra-village-title a.ra-target-coord, .ra-village-title span.ra-target-coord { flex-shrink: 0; }
                .ra-target-line { display: flex; align-items: center; gap: 8px; flex: 1 1 0; min-width: 0; }
                .ra-target-name {
                    min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                    font-size: 12.5px; font-weight: 600; color: var(--ra-text);
                }
                .ra-btn-done { order: 6; margin-left: auto; color: #6ee7b7 !important; background: rgba(52,211,153,.08); border-color: rgba(52,211,153,.35); }
                .ra-btn-done:hover { background: rgba(52,211,153,.18); border-color: var(--ra-success); }
                .ra-count {
                    padding: 2px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 600; white-space: nowrap;
                    color: var(--vc); background: rgba(var(--vc-rgb),.12); border: 1px solid rgba(var(--vc-rgb),.35);
                }
                .ra-next { display: inline-flex; align-items: center; gap: 5px; color: var(--ra-muted); }
                .ra-chevron { display: inline-flex; color: var(--ra-muted); transition: transform .2s ease; }
                .ra-village.is-collapsed .ra-chevron { transform: rotate(-90deg); }
                .ra-village-body { display: flex; flex-direction: column; border-top: 1px solid var(--ra-border); }
                .ra-village.is-collapsed .ra-village-body { display: none; }

                /* Combinación dentro de un pueblo */
                .ra-snipe {
                    display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 12px;
                    padding: 9px 12px; border-bottom: 1px solid var(--ra-border); transition: background .15s ease;
                }
                .ra-snipe:last-child { border-bottom: 0; }
                .ra-snipe:hover { background: rgba(var(--vc-rgb),.07); }
                .ra-snipe-info { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; min-width: 0; }
                .ra-snipe-line { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
                .ra-snipe-unit { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ra-muted); }
                .ra-snipe-unit img { width: 18px; height: 18px; }
                .ra-snipe-unit b { color: var(--ra-text); font-weight: 600; }
                .ra-snipe-time { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; text-align: right; }
                .ra-launch { font-family: var(--ra-mono); font-size: 10.5px; font-weight: 500; color: var(--ra-muted); white-space: nowrap; }
                .ra-timer {
                    font-family: var(--ra-mono); font-size: 15px; font-weight: 700; letter-spacing: .4px;
                    color: var(--ra-text); white-space: nowrap;
                }
                .ra-next .ra-timer { font-size: 12.5px; }
                .ra-timer.is-soon { color: var(--ra-warning); }
                .ra-timer.is-urgent { color: #fb7185; animation: ra-pulse 1s ease-in-out infinite; }
                @keyframes ra-pulse { 50% { opacity: .55; } }
                .ra-snipe-actions { display: flex; align-items: center; gap: 6px; }
                .ra-icon-btn.ra-alert-toggle.is-armed {
                    color: var(--ra-warning) !important; background: rgba(251,191,36,.14);
                    border-color: rgba(251,191,36,.45);
                }

                /* Modal interno */
                .ra-modal {
                    position: absolute; inset: 0; z-index: 10; padding: 20px;
                    display: flex; align-items: center; justify-content: center;
                    background: rgba(4,6,12,.75); backdrop-filter: blur(3px);
                }
                .ra-modal-card {
                    width: 100%; max-width: 540px; background: var(--ra-surface);
                    border: 1px solid var(--ra-border-strong); border-radius: 14px;
                    box-shadow: 0 24px 60px rgba(0,0,0,.6);
                }
                .ra-modal-header {
                    display: flex; align-items: center; justify-content: space-between; padding: 12px 14px;
                    font-weight: 700; border-bottom: 1px solid var(--ra-border);
                }
                .ra-modal-header > span { display: inline-flex; align-items: center; gap: 8px; }
                .ra-modal-body { display: flex; flex-direction: column; gap: 12px; padding: 14px; }
                .ra-modal-body textarea { height: 150px; resize: vertical; }
                .ra-modal-actions { display: flex; justify-content: flex-end; }

                @media (prefers-reduced-motion: reduce) {
                    .ra-ms-panel *, .ra-ms-toggle { animation: none !important; transition: none !important; }
                }

                /* Móvil */
                @media (max-width: 600px) {
                    .ra-ms-panel {
                        top: 10px; left: 2vw !important; right: 2vw !important;
                        width: 96vw; min-width: 0; resize: none;
                    }
                    .ra-ms-header { cursor: default; }
                    .ra-snipe { grid-template-columns: minmax(0, 1fr) auto; }
                    .ra-snipe-actions { grid-column: 1 / -1; justify-content: flex-end; }
                }
            </style>

            <div class="ra-ms-toggle" id="raMassSnipeToggle" title="${esc(
                tt('Mass Snipe')
            )}">${icon('crosshair', 22)}</div>

            <div class="ra-ms-panel" id="${PREFIX}">
                <div class="ra-ms-header" id="raMassSnipeHandle">
                    <div class="ra-brand">
                        <span class="ra-logo">${icon('crosshair', 18)}</span>
                        <span class="ra-title">${tt('Mass Snipe')}</span>
                        <span class="ra-badge">${
                            scriptConfig.scriptData.version
                        }</span>
                    </div>
                    <a href="javascript:void(0);" class="ra-icon-btn" id="raMassSnipeHide" title="${esc(
                        tt('Hide')
                    )}">${icon('minus', 16)}</a>
                </div>
                <div class="ra-ms-body" id="raMassSnipeBody">
                    ${body}
                </div>
                <div class="ra-ms-footer">
                    <span>Rabagalan73</span>
                </div>
            </div>
        `;

        jQuery('body').append(html);
        restorePanelState();
    }

    // Render: modal dentro de la ventana flotante
    function showModal(title, bodyHtml) {
        closeModal();

        jQuery(`#${PREFIX}`).append(`
            <div class="ra-modal" id="raModal">
                <div class="ra-modal-card">
                    <div class="ra-modal-header">
                        <span>${title}</span>
                        <a href="javascript:void(0);" class="ra-icon-btn" id="raModalClose" title="${esc(
                            tt('Close')
                        )}">${icon('x', 16)}</a>
                    </div>
                    <div class="ra-modal-body">
                        ${bodyHtml}
                    </div>
                </div>
            </div>
        `);

        jQuery('#raModalClose').on('click', closeModal);
        jQuery('#raModal').on('mousedown', function (e) {
            if (jQuery(e.target).is('#raModal')) closeModal();
        });
    }

    function closeModal() {
        jQuery('#raModal').remove();
    }

    // Vistas: formulario (setup) y resultados
    function showView(name) {
        const isResults = name === 'results';
        jQuery('#raSetupView').toggle(!isResults);
        jQuery('#raResultsView').toggle(isResults);
        const body = document.getElementById('raMassSnipeBody');
        if (body) body.scrollTop = 0;
    }

    // Panel: estado guardado (posición y visibilidad)
    function getPanelState() {
        try {
            return (
                JSON.parse(localStorage.getItem(`${PREFIX}_panel_state`)) || {}
            );
        } catch (error) {
            return {};
        }
    }

    function savePanelState(patch) {
        localStorage.setItem(
            `${PREFIX}_panel_state`,
            JSON.stringify({ ...getPanelState(), ...patch })
        );
    }

    function restorePanelState() {
        const state = getPanelState();
        const $panel = jQuery(`#${PREFIX}`);

        if (typeof state.left === 'number' && typeof state.top === 'number') {
            const left = Math.min(
                Math.max(0, state.left),
                Math.max(0, window.innerWidth - 80)
            );
            const top = Math.min(
                Math.max(0, state.top),
                Math.max(0, window.innerHeight - 40)
            );
            $panel.css({ left: left, top: top, right: 'auto' });
        }

        setPanelHidden(!!state.hidden, false);
    }

    function setPanelHidden(hidden, save = true) {
        jQuery(`#${PREFIX}`).toggleClass('ra-hidden', hidden);
        jQuery('#raMassSnipeToggle').toggleClass('is-active', !hidden);
        if (save) savePanelState({ hidden: hidden });
    }

    // Número de columnas según el ancho de la ventana (se puede redimensionar)
    function getColumnCount() {
        const panel = document.getElementById(PREFIX);
        const width = panel ? panel.getBoundingClientRect().width : 0;
        if (!width) return state.cols;
        return width < 720 ? 1 : 2;
    }

    function watchPanelWidth() {
        const panel = document.getElementById(PREFIX);
        if (!panel || typeof ResizeObserver === 'undefined') return;

        resizeObserver = new ResizeObserver(function () {
            const cols = getColumnCount();
            if (cols !== state.cols) {
                state.cols = cols;
                if (state.snipes.length) renderResults();
            }
        });
        resizeObserver.observe(panel);
    }

    // Action Handler: mostrar / ocultar y arrastrar la ventana
    function handlePanelControls() {
        const $panel = jQuery(`#${PREFIX}`);
        const $handle = jQuery('#raMassSnipeHandle');

        jQuery('#raMassSnipeToggle').on('click', function () {
            setPanelHidden(!$panel.hasClass('ra-hidden'));
        });

        jQuery('#raMassSnipeHide').on('click', function (e) {
            e.preventDefault();
            setPanelHidden(true);
        });

        // arrastrar desde la cabecera
        let drag = null;
        const getPoint = (e) =>
            (e.originalEvent &&
                e.originalEvent.touches &&
                e.originalEvent.touches[0]) ||
            e;

        $handle.on('mousedown touchstart', function (e) {
            if (jQuery(e.target).closest('a').length) return;
            if (window.innerWidth <= 600) return;

            const point = getPoint(e);
            const rect = $panel[0].getBoundingClientRect();
            drag = {
                offsetX: point.clientX - rect.left,
                offsetY: point.clientY - rect.top,
            };
            $panel.css({ left: rect.left, top: rect.top, right: 'auto' });
            if (e.type === 'mousedown') e.preventDefault();
        });

        jQuery(document)
            .off('.raMs')
            .on('mousemove.raMs touchmove.raMs', function (e) {
                if (!drag) return;
                const point = getPoint(e);
                const left = Math.min(
                    Math.max(0, point.clientX - drag.offsetX),
                    window.innerWidth - 60
                );
                const top = Math.min(
                    Math.max(0, point.clientY - drag.offsetY),
                    window.innerHeight - 30
                );
                $panel.css({ left: left, top: top });
            })
            .on('mouseup.raMs touchend.raMs', function () {
                if (!drag) return;
                drag = null;
                const rect = $panel[0].getBoundingClientRect();
                savePanelState({
                    left: Math.round(rect.left),
                    top: Math.round(rect.top),
                });
            });
    }

    // Action Handler: Add new snipe needed
    function handleAddNewSnipeNeeded() {
        jQuery('#raAddNewSnipeNeededBtn').on('click', function (e) {
            e.preventDefault();

            removePlaceholderRows();
            addTableRow();
        });
    }

    // Action Handler: Remove a snipe needed (delegado, vale para filas nuevas)
    function handleRemoveSnipeNeeded() {
        jQuery('#raSnipeNeeded').on('click', '.ra-remove-snipe', function (e) {
            e.preventDefault();

            jQuery(this).closest('tr').remove();
            persistInputs();
        });

        // si el usuario edita la fila de ejemplo, deja de ser "de ejemplo"
        jQuery('#raSnipeNeeded').on('input', 'input', function () {
            jQuery(this)
                .closest('tr')
                .removeClass('ra-placeholder-row ra-row-invalid');
        });
    }

    // Guarda lo introducido al cambiar unidades o filas
    function handleInputPersistence() {
        jQuery('#raSnipeNeeded').on('change', 'input', persistInputs);
        jQuery('#raSetupView').on('change', '.ra-unit-selector', persistInputs);
    }

    // Action Handler: acciones sobre los resultados (colapsar, quitar, volver)
    function handleResultsInteractions() {
        const $results = jQuery('#raResults');

        // colapsar / expandir un pueblo
        $results.on('click', '.ra-village-head', function (e) {
            if (jQuery(e.target).closest('a').length) return;
            toggleVillage(jQuery(this).closest('.ra-village'));
        });
        $results.on('keydown', '.ra-village-head', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleVillage(jQuery(this).closest('.ra-village'));
            }
        });

        // campanita: activa/desactiva el aviso sonoro de esa orden
        $results.on('click', '.ra-alert-toggle', function (e) {
            e.preventDefault();
            toggleAlert(parseInt(jQuery(this).attr('data-uid')), jQuery(this));
        });

        // marcar un objetivo como completo (ya se han mandado sus envíos)
        $results.on('click', '.ra-complete-btn', function (e) {
            e.preventDefault();
            askCompleteGroup(String(jQuery(this).attr('data-group')));
        });

        // quitar una combinación
        $results.on('click', '.ra-remove-combination', function (e) {
            e.preventDefault();
            removeCombinationByUid(parseInt(jQuery(this).attr('data-uid')));
        });

        jQuery('#raCollapseAllBtn').on('click', function (e) {
            e.preventDefault();
            groupSnipesByTarget(state.snipes).forEach((group) =>
                state.collapsed.add(group.id)
            );
            renderResults();
        });

        jQuery('#raExpandAllBtn').on('click', function (e) {
            e.preventDefault();
            state.collapsed.clear();
            renderResults();
        });

        // volver al formulario (unidades, objetivos...) sin perder nada
        jQuery('#raBackBtn').on('click', function (e) {
            e.preventDefault();
            showView('setup');
        });
    }

    function toggleVillage($village) {
        const id = String($village.attr('data-village'));
        if (state.collapsed.has(id)) {
            state.collapsed.delete(id);
            $village.removeClass('is-collapsed');
        } else {
            state.collapsed.add(id);
            $village.addClass('is-collapsed');
        }
        $village
            .find('.ra-village-head')
            .attr('aria-expanded', !state.collapsed.has(id));
        // al desplegar, los temporizadores de las filas se ponen al día al instante
        updateTimers();
    }

    // Action Handler: Importar snipes detectados en el mensaje actual
    function handleDetectedImport() {
        const $setup = jQuery('#raSetupView');

        $setup.on('click', '.ra-detected-add', function (e) {
            e.preventDefault();

            const $row = jQuery(this).closest('.ra-detected-row');
            const item =
                detectedSnipes[parseInt(jQuery(this).attr('data-index'))];
            if (!item) return;

            removePlaceholderRows();
            const added = addTableRow(
                item.destination,
                item.landingTime,
                undefined,
                undefined,
                true
            );
            notify(
                added ? tt('Added to the table!') : tt('Already exists!'),
                added ? 'success' : 'info'
            );

            // ya está en la tabla: deja de ocupar sitio en pantalla
            $row.remove();
            refreshDetectedBlock();
        });

        $setup.on('click', '#raDetectedAddAll', function (e) {
            e.preventDefault();

            removePlaceholderRows();

            let added = 0;
            jQuery('#raDetected .ra-detected-add').each(function () {
                const item =
                    detectedSnipes[parseInt(jQuery(this).attr('data-index'))];
                if (
                    item &&
                    addTableRow(
                        item.destination,
                        item.landingTime,
                        undefined,
                        undefined,
                        true
                    )
                ) {
                    added++;
                }
            });

            notify(
                added ? tt('Added to the table!') : tt('Already exists!'),
                added ? 'success' : 'info'
            );
            removeDetectedBlock();
        });

        $setup.on('click', '#raDetectedClose', function (e) {
            e.preventDefault();
            removeDetectedBlock();
        });
    }

    function removeDetectedBlock() {
        jQuery('#raDetected').remove();
    }

    // Actualiza contador y botón "Añadir todos"; si no queda nada, quita el bloque
    function refreshDetectedBlock() {
        const $block = jQuery('#raDetected');
        const left = $block.find('.ra-detected-row').length;

        if (!left) {
            $block.remove();
            return;
        }
        $block.find('.ra-detected-count').text(left);
        if (left < 2) {
            $block.find('.ra-detected-footer').remove();
        }
    }

    // ===================================================================
    // Cálculo
    // ===================================================================
    function handleCalculateTimes() {
        jQuery('#raMassSnipeBody').on('click', '.ra-calc-btn', function (e) {
            e.preventDefault();
            calculateSnipes();
        });
    }

    function setCalculating(isCalculating) {
        state.calculating = isCalculating;
        jQuery('.ra-calc-btn').toggleClass('is-loading', isCalculating);
    }

    async function calculateSnipes() {
        if (state.calculating) return;

        const { selectedUnits, snipesNeeded: allSnipesNeeded } =
            collectUserInput();
        persistInputs();

        if (!worldUnitInfo || !worldUnitInfo.config) {
            notify(tt('Unit data is not available, reload the page!'), 'error');
            return;
        }

        if (!selectedUnits.length) {
            notify(tt('Select at least one unit!'), 'warning');
            return;
        }

        // validamos cada fila: coordenada y fecha deben ser correctas
        const targets = [];
        let hasInvalidRows = false;
        allSnipesNeeded.forEach((item) => {
            if (item.placeholder) return;
            jQuery(item.row).removeClass('ra-row-invalid');
            if (!item.coord.trim() && !item.landingTime.trim()) return; // fila vacía

            const coordMatch = item.coord.match(COORD_ONLY_REGEX);
            const landing = parseLandingTime(item.landingTime);
            const landingMatch = String(item.landingTime).match(LANDING_REGEX);
            const coordAndMs = {
                hasMs: !!landingMatch && landingMatch[7] !== undefined,
            };
            if (!coordMatch || !landing) {
                hasInvalidRows = true;
                jQuery(item.row).addClass('ra-row-invalid');
                return;
            }

            targets.push({
                coord: `${parseInt(coordMatch[1])}|${parseInt(coordMatch[2])}`,
                // el cálculo usa el segundo completo: así la unidad llega siempre
                // antes que el noble, que aterriza unas milésimas después
                landing: new Date(Math.floor(landing.getTime() / 1000) * 1000),
                // lo que se muestra conserva las milésimas si se han indicado
                landingText:
                    coordAndMs.hasMs
                        ? twSDK.formatDateTimeMs(landing)
                        : twSDK.formatDateTime(landing),
                sigil: item.sigil,
                minAmount: item.minAmount,
                minTotal: item.minTotal,
            });
        });

        if (hasInvalidRows) {
            notify(
                tt(
                    'Some rows have invalid data (check the coordinates and the dd/mm/yyyy HH:mm:ss format)!'
                ),
                'warning'
            );
        }
        if (!targets.length) {
            if (!hasInvalidRows) {
                notify(tt('Add at least one valid target!'), 'warning');
            }
            return;
        }

        setCalculating(true);

        try {
            const [ownVillages, troopCounts] = await Promise.all([
                fetchAllPlayerVillagesByGroup(game_data.group_id),
                fetchTroopsForCurrentGroup(game_data.group_id),
            ]);

            // los errores de red ya se han notificado en cada función
            if (!ownVillages || !troopCounts) return;

            const troopsByVillage = new Map();
            troopCounts.forEach((villageTroops) => {
                if (villageTroops && !isNaN(villageTroops.villageId)) {
                    troopsByVillage.set(villageTroops.villageId, villageTroops);
                }
            });

            const serverNow = twSDK.getServerDateTimeObject().getTime();
            const realSnipes = [];

            ownVillages.forEach((village) => {
                const { id, coords, name } = village;
                const villageTroops = troopsByVillage.get(id);
                if (!villageTroops) return;

                // tropas totales del pueblo (de todo tipo, sin milicia)
                const totalTroops = Object.keys(villageTroops).reduce(
                    (sum, key) =>
                        key === 'villageId' || key === 'militia'
                            ? sum
                            : sum + (villageTroops[key] || 0),
                    0
                );

                targets.forEach((target) => {
                    // el pueblo debe tener las tropas totales mínimas indicadas
                    if (totalTroops < target.minTotal) return;

                    const distance = twSDK.calculateDistance(
                        target.coord,
                        coords
                    );
                    if (!(distance > 0)) return;

                    selectedUnits.forEach((unit) => {
                        const unitAmount = villageTroops[unit];
                        // sin tropas no hay snip (aunque el mínimo sea 0)
                        if (!(unitAmount > 0)) return;
                        if (unitAmount < target.minAmount) return;
                        if (!worldUnitInfo.config[unit]) return;

                        const launchTime = getLaunchTime(
                            unit,
                            target.landing,
                            distance,
                            target.sigil
                        );
                        if (!(launchTime > serverNow)) return;

                        realSnipes.push({
                            id: id,
                            name: name,
                            unit: unit,
                            fromCoord: coords,
                            toCoord: target.coord,
                            distance: distance,
                            launchTime: launchTime,
                            formattedLaunchTime:
                                twSDK.formatDateTime(launchTime),
                            minAmount: target.minAmount,
                            unitAmount: unitAmount,
                            landingTime: target.landingText,
                        });
                    });
                });
            });

            // los objetivos ya marcados como completos no vuelven a salir
            for (let i = realSnipes.length - 1; i >= 0; i--) {
                const key = realSnipes[i].toCoord + '_' + realSnipes[i].landingTime;
                if (state.completed.has(key)) realSnipes.splice(i, 1);
            }

            realSnipes.sort((a, b) => a.launchTime - b.launchTime);

            // identificador único para poder eliminar combinaciones sueltas
            realSnipes.forEach((snipe, i) => {
                snipe.uid = i;
            });

            if (realSnipes.length) {
                state.snipes = realSnipes;
                state.collapsed.clear();
                state.villageStyle.clear();
                state.alerts.clear();
                state.cols = getColumnCount();

                // colores y números estables por objetivo (por orden de urgencia)
                groupSnipesByTarget(realSnipes).forEach((group) =>
                    getVillageStyle(group.id)
                );

                renderResults();
                showView('results');
            } else {
                state.snipes = [];
                notify(tt('No possible snipe options found!'), 'warning');
                updateTabTitle();
            }
        } catch (error) {
            notify(tt('There was an error!'), 'error');
            console.error(`${scriptInfo} Error:`, error);
        } finally {
            setCalculating(false);
        }
    }

    // ===================================================================
    // Resultados
    // ===================================================================
    function getVillageStyle(villageId) {
        if (!state.villageStyle.has(villageId)) {
            const index = state.villageStyle.size;
            state.villageStyle.set(villageId, {
                number: index + 1,
                color: VILLAGE_COLORS[index % VILLAGE_COLORS.length],
            });
        }
        return state.villageStyle.get(villageId);
    }

    function hexToRgb(hex) {
        const value = hex.replace('#', '');
        return [0, 2, 4]
            .map((i) => parseInt(value.substring(i, i + 2), 16))
            .join(',');
    }

    // Helper: agrupar los snipes por pueblo objetivo y hora de llegada
    // (el que hay que apoyar). El más urgente queda arriba.
    function groupSnipesByTarget(snipes) {
        const groups = new Map();

        snipes.forEach((snipe) => {
            const key = snipe.toCoord + '_' + snipe.landingTime;
            if (!groups.has(key)) {
                groups.set(key, {
                    id: key,
                    coord: snipe.toCoord,
                    landingTime: snipe.landingTime,
                    snipes: [],
                });
            }
            groups.get(key).snipes.push(snipe);
        });

        return Array.from(groups.values())
            .map((group) => {
                group.snipes.sort((a, b) => a.launchTime - b.launchTime);
                group.firstLaunch = group.snipes[0].launchTime;
                return group;
            })
            .sort((a, b) => a.firstLaunch - b.firstLaunch);
    }

    // Render: objetivos repartidos en columnas, con sus envíos debajo
    function renderResults() {
        const groups = groupSnipesByTarget(state.snipes);
        const cols = Math.max(1, state.cols);
        const columns = Array.from({ length: cols }, () => '');

        groups.forEach((group, index) => {
            columns[index % cols] += buildVillageCard(group);
        });

        const html = `<div class="ra-cols">${columns
            .map((column) => `<div class="ra-col">${column}</div>`)
            .join('')}</div>`;

        jQuery('#raResults').html(html);
        jQuery('#raPossibleCombinationsCount').text(state.snipes.length);
        updateTimers();
    }

    function buildVillageCard(group) {
        const style = getVillageStyle(group.id);
        const isCollapsed = state.collapsed.has(group.id);

        let rows = '';
        group.snipes.forEach((snipe) => {
            rows += buildSnipeRow(snipe);
        });

        const targetId = villageIdByCoord.get(group.coord);
        const targetName = villageNameByCoord.get(group.coord);
        const targetHtml =
            targetId !== undefined
                ? `<a href="${
                      game_data.link_base_pure
                  }info_village&id=${targetId}" target="_blank" rel="noopener noreferrer" class="ra-target-coord">${icon(
                      'crosshair',
                      13
                  )}${esc(group.coord)}</a>`
                : `<span class="ra-target-coord">${icon(
                      'crosshair',
                      13
                  )}${esc(group.coord)}</span>`;

        return `
            <div class="ra-village${isCollapsed ? ' is-collapsed' : ''}" data-village="${esc(
            group.id
        )}" style="--vc:${style.color};--vc-rgb:${hexToRgb(style.color)};">
                <div class="ra-village-head" role="button" tabindex="0" aria-expanded="${!isCollapsed}" title="${esc(
            tt('Expand or collapse village')
        )}">
                    <span class="ra-village-num">${style.number}</span>
                    <div class="ra-village-title">
                        <div class="ra-target-line">
                            ${targetHtml}
                            ${
                                targetName
                                    ? `<span class="ra-target-name" title="${esc(
                                          targetName
                                      )}">${esc(targetName)}</span>`
                                    : ''
                            }
                        </div>
                        <span class="ra-village-name">${icon(
                            'clock',
                            12
                        )} ${tt('Landing Time')}: <b>${esc(
            group.landingTime
        )}</b></span>
                    </div>
                    <span class="ra-count">${group.snipes.length} ${tt(
            'snipes'
        )}</span>
                    <span class="ra-next">${icon(
                        'clock',
                        13
                    )}<span class="ra-timer" data-launch="${
            group.firstLaunch
        }">--:--:--</span></span>
                    <a href="javascript:void(0);" class="ra-btn ra-btn-sm ra-btn-done ra-complete-btn" data-group="${esc(
            group.id
        )}" title="${esc(tt('Mark as complete'))}">${icon(
            'check-circle',
            14
        )} ${tt('Complete')}</a>
                    <span class="ra-chevron">${icon('chevron-down', 16)}</span>
                </div>
                <div class="ra-village-body">
                    ${rows}
                </div>
            </div>
        `;
    }

    // Helper: una fila de envío (pueblo de origen, unidad, hora, enviar, quitar)
    function buildSnipeRow(snipe) {
        const {
            id,
            uid,
            name,
            fromCoord,
            toCoord,
            unit,
            launchTime,
            formattedLaunchTime,
            unitAmount,
        } = snipe;
        const [toX, toY] = toCoord.split('|');

        const sitterParam =
            game_data.player.sitter > 0 ? `t=${game_data.player.id}&` : '';
        const commandUrl = `/game.php?${sitterParam}village=${id}&screen=place&x=${toX}&y=${toY}&${unit}=${unitAmount}`;

        return `
            <div class="ra-snipe" data-uid="${uid}">
                <div class="ra-snipe-info">
                    <a href="${
                        game_data.link_base_pure
                    }info_village&id=${id}" target="_blank" rel="noopener noreferrer" class="ra-village-coord">${icon(
            'map-pin',
            12
        )}${esc(fromCoord)}</a>
                    <div class="ra-snipe-line">
                        <span class="ra-snipe-unit">
                            <img src="/graphic/unit/unit_${esc(unit)}.webp" alt="${esc(
            unit
        )}" />
                            <b>${twSDK.formatAsNumber(unitAmount)}</b>
                        </span>
                        <span class="ra-meta">${esc(name)}</span>
                    </div>
                </div>
                <div class="ra-snipe-time">
                    <span class="ra-launch">${esc(formattedLaunchTime)}</span>
                    <span class="ra-timer" data-launch="${launchTime}">--:--:--</span>
                </div>
                <div class="ra-snipe-actions">
                    <a href="javascript:void(0);" class="ra-icon-btn ra-alert-toggle${
                        state.alerts.has(uid) ? ' is-armed' : ''
                    }" data-uid="${uid}" title="${esc(tt('Sound alert'))}">
                        ${icon(state.alerts.has(uid) ? 'bell-ring' : 'bell', 15)}
                    </a>
                    <a href="${commandUrl}" target="_blank" rel="noopener noreferrer" class="ra-btn ra-btn-sm ra-btn-send">
                        ${icon('send', 13)} ${tt('Send')}
                    </a>
                    <a href="javascript:void(0);" class="ra-icon-btn is-danger ra-remove-combination" data-uid="${uid}" title="${esc(
            tt('Remove combination')
        )}">
                        ${icon('trash-2', 15)}
                    </a>
                </div>
            </div>
        `;
    }

    // Helper: pide confirmación antes de marcar un objetivo como completo
    function askCompleteGroup(key) {
        const sample = state.snipes.find(
            (snipe) => snipe.toCoord + '_' + snipe.landingTime === key
        );
        if (!sample) return;

        showModal(
            `${icon('check-circle', 16)} ${tt('Complete this target?')}`,
            `
                <div>
                    <span class="ra-target-coord">${icon('crosshair', 13)}${esc(
                sample.toCoord
            )}</span>
                    <span class="ra-meta" style="margin-left:8px;">${icon(
                        'clock',
                        13
                    )} <b>${esc(sample.landingTime)}</b></span>
                </div>
                <div class="ra-meta">${tt(
                    'It will also be removed from the targets list.'
                )}</div>
                <div class="ra-modal-actions" style="gap:8px;">
                    <a href="javascript:void(0);" id="raCompleteCancel" class="ra-btn">${tt(
                        'Cancel'
                    )}</a>
                    <a href="javascript:void(0);" id="raCompleteConfirm" class="ra-btn ra-btn-primary">${icon(
                        'check-circle',
                        15
                    )} ${tt('Confirm complete')}</a>
                </div>
            `
        );

        jQuery('#raCompleteCancel').on('click', function (e) {
            e.preventDefault();
            closeModal();
        });
        jQuery('#raCompleteConfirm').on('click', function (e) {
            e.preventDefault();
            closeModal();
            completeGroup(key);
        });
    }

    // Helper: quitar de la tabla de objetivos la fila (pueblo + hora) ya completada
    function removeTargetRow(coord, landingText) {
        const targetTime = parseLandingTime(landingText);

        jQuery('#raSnipeNeeded > tr').each(function () {
            const $row = jQuery(this);
            const rowCoord = String(
                $row.find('input[name="village_coord"]').val() || ''
            ).trim();
            const rowLanding = String(
                $row.find('input[name="landing_time"]').val() || ''
            ).trim();
            if (rowCoord !== coord) return;

            const rowTime = parseLandingTime(rowLanding);
            const same =
                targetTime && rowTime
                    ? targetTime.getTime() === rowTime.getTime()
                    : rowLanding === landingText;
            if (same) $row.remove();
        });

        persistInputs();
    }

    // Helper: marcar un objetivo como completo y quitarlo de la lista
    function completeGroup(key) {
        state.completed.add(key);

        const sample = state.snipes.find(
            (snipe) => snipe.toCoord + '_' + snipe.landingTime === key
        );
        if (sample) removeTargetRow(sample.toCoord, sample.landingTime);

        state.snipes
            .filter((snipe) => snipe.toCoord + '_' + snipe.landingTime === key)
            .forEach((snipe) => state.alerts.delete(snipe.uid));
        state.snipes = state.snipes.filter(
            (snipe) => snipe.toCoord + '_' + snipe.landingTime !== key
        );
        state.collapsed.delete(key);

        notify(tt('Marked as complete!'), 'success');

        if (!state.snipes.length) {
            jQuery('#raResults').empty();
            jQuery('#raPossibleCombinationsCount').text(0);
            updateTabTitle();
            showView('setup');
            return;
        }

        renderResults();
    }

    // Helper: quitar una combinación (solo toca la fila afectada, sin re-renderizar todo)
    function removeCombinationByUid(uid) {
        const removed = state.snipes.find((snipe) => snipe.uid === uid);
        if (!removed) return;

        state.snipes = state.snipes.filter((snipe) => snipe.uid !== uid);
        state.alerts.delete(uid);

        if (!state.snipes.length) {
            jQuery('#raResults').empty();
            jQuery('#raPossibleCombinationsCount').text(0);
            updateTabTitle();
            showView('setup');
            return;
        }

        const key = removed.toCoord + '_' + removed.landingTime;
        const $row = jQuery('#raResults .ra-snipe').filter(function () {
            return this.getAttribute('data-uid') === String(uid);
        });
        const $village = $row.closest('.ra-village');
        $row.remove();

        const remaining = state.snipes.filter(
            (snipe) => snipe.toCoord + '_' + snipe.landingTime === key
        );

        if (!remaining.length) {
            // el objetivo se ha quedado sin combinaciones: se quita su tarjeta
            $village.remove();
            state.collapsed.delete(key);
        } else {
            const firstLaunch = remaining.reduce(
                (min, snipe) => Math.min(min, snipe.launchTime),
                Infinity
            );
            $village
                .find('.ra-count')
                .text(remaining.length + ' ' + tt('snipes'));
            $village
                .find('.ra-village-head .ra-next .ra-timer')
                .attr('data-launch', firstLaunch);
        }

        jQuery('#raPossibleCombinationsCount').text(state.snipes.length);
        updateTimers();
        updateTabTitle();
    }

    // ===================================================================
    // Reloj / cuentas atrás (propias: no tocan los temporizadores del juego)
    // ===================================================================
    function serverNow() {
        return Date.now() + state.clockOffset;
    }

    // Se sincroniza con el reloj del juego cada vez que cambia el segundo
    function syncClock() {
        const element = document.getElementById('serverTime');
        const text = element ? element.textContent.trim() : '';
        if (!text || text === state.lastClockText) return;

        const isFirst = state.lastClockText === null;
        state.lastClockText = text;

        const wall = twSDK.getServerDateTimeObject().getTime();
        if (isNaN(wall)) return;

        // el segundo acaba de cambiar (hace ~100 ms); al inicio no lo sabemos
        state.clockOffset = wall - (Date.now() - (isFirst ? 500 : 100));
    }

    function startTicker() {
        stopTicker();
        state.tickerId = setInterval(tick, 250);
    }

    function stopTicker() {
        if (state.tickerId) {
            clearInterval(state.tickerId);
            state.tickerId = null;
        }
    }

    function tick() {
        try {
            syncClock();
            if (!state.snipes.length) return;

            const now = serverNow();

            // lo que ya ha llegado a su hora de salida se quita
            const stillValid = state.snipes.filter(
                (snipe) => snipe.launchTime > now
            );
            if (stillValid.length !== state.snipes.length) {
                state.snipes = stillValid;
                if (!stillValid.length) {
                    jQuery('#raResults').empty();
                    jQuery('#raPossibleCombinationsCount').text(0);
                    updateTabTitle();
                    showView('setup');
                    return;
                }
                renderResults();
                return;
            }

            updateTimers();
            updateTabTitle();
            checkAlerts(now);
        } catch (error) {
            console.error(`${scriptInfo} Error:`, error);
        }
    }

    // ===================================================================
    // Alertas sonoras por orden (campanita): 1 min, 30 s y 10 s
    // ===================================================================
    const ALERT_THRESHOLDS = [60, 30, 10];

    // El navegador solo permite audio tras un clic: se crea al pulsar la campanita
    function getAudioContext() {
        if (!state.audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return null;
            state.audioCtx = new Ctx();
        }
        if (state.audioCtx.state === 'suspended') {
            state.audioCtx.resume().catch(() => {});
        }
        return state.audioCtx;
    }

    // Pitidos fuertes (onda cuadrada, volumen alto); más urgente = más pitidos y más agudos
    function playAlertSound(threshold) {
        const ctx = getAudioContext();
        if (!ctx) return;

        const plan = {
            60: { beeps: 2, freq: 880, gap: 0.28 },
            30: { beeps: 3, freq: 1040, gap: 0.22 },
            10: { beeps: 6, freq: 1320, gap: 0.14 },
        }[threshold] || { beeps: 2, freq: 880, gap: 0.28 };

        const start = ctx.currentTime + 0.02;
        for (let i = 0; i < plan.beeps; i++) {
            const t = start + i * plan.gap * 1.6;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.value = plan.freq;
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.exponentialRampToValueAtTime(0.9, t + 0.01);
            gain.gain.setValueAtTime(0.9, t + plan.gap);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + plan.gap + 0.04);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + plan.gap + 0.06);
        }
    }

    function toggleAlert(uid, $button) {
        const snipe = state.snipes.find((item) => item.uid === uid);
        if (!snipe) return;

        let armed;
        if (state.alerts.has(uid)) {
            state.alerts.delete(uid);
            armed = false;
        } else {
            // los avisos que ya han pasado no suenan de golpe al activarla
            const seconds = Math.ceil((snipe.launchTime - serverNow()) / 1000);
            state.alerts.set(
                uid,
                new Set(ALERT_THRESHOLDS.filter((t) => seconds <= t))
            );
            armed = true;
            playAlertSound(60); // confirma que el sonido funciona (y desbloquea el audio)
        }

        $button
            .toggleClass('is-armed', armed)
            .html(icon(armed ? 'bell-ring' : 'bell', 15));
    }

    function checkAlerts(now) {
        if (!state.alerts.size) return;

        const validUids = new Set(state.snipes.map((snipe) => snipe.uid));
        let toPlay = null;

        state.alerts.forEach((fired, uid) => {
            if (!validUids.has(uid)) {
                state.alerts.delete(uid);
                return;
            }

            const snipe = state.snipes.find((item) => item.uid === uid);
            const seconds = Math.ceil((snipe.launchTime - now) / 1000);

            ALERT_THRESHOLDS.forEach((threshold) => {
                if (seconds <= threshold && !fired.has(threshold)) {
                    fired.add(threshold);
                    // si coinciden varios, suena el más urgente
                    if (toPlay === null || threshold < toPlay) toPlay = threshold;
                }
            });
        });

        if (toPlay !== null) playAlertSound(toPlay);
    }

    function updateTimers() {
        const now = serverNow();

        // cabeceras siempre; filas solo de pueblos desplegados (menos trabajo por tick)
        const timers = document.querySelectorAll(
            '#raResults .ra-village-head .ra-timer[data-launch], ' +
                '#raResults .ra-village:not(.is-collapsed) .ra-village-body .ra-timer[data-launch]'
        );

        for (let i = 0; i < timers.length; i++) {
            const el = timers[i];
            const seconds = Math.max(
                0,
                Math.ceil(
                    (parseInt(el.getAttribute('data-launch'), 10) - now) / 1000
                )
            );
            const text = twSDK.secondsToHms(seconds);
            if (el.textContent !== text) el.textContent = text;
            el.classList.toggle('is-urgent', seconds <= 60);
            el.classList.toggle('is-soon', seconds > 60 && seconds <= 300);
        }
    }

    // Título de la pestaña y aviso sonoro con el snip más urgente
    function updateTabTitle() {
        if (!state.snipes.length) {
            if (state.lastTitle !== null) {
                document.title = ORIGINAL_TITLE;
                state.lastTitle = null;
            }
            return;
        }

        const next = state.snipes.reduce((a, b) =>
            b.launchTime < a.launchTime ? b : a
        );
        const seconds = Math.max(
            0,
            Math.ceil((next.launchTime - serverNow()) / 1000)
        );

        const title = tt('Send in') + ' ' + twSDK.secondsToHms(seconds);
        if (title !== state.lastTitle) {
            document.title = title;
            state.lastTitle = title;
        }
    }

    // ===================================================================
    // Entrada de datos
    // ===================================================================

    // Action Handler: Add snipe needed on table from DOM
    function handleAddSnipeNeededFromDOM() {
        // add from "/game.php?screen=info_village&id=XXXX" screen
        jQuery(
            '#commands_outgoings table tbody tr.command-row, #commands_incomings table tbody tr.command-row'
        ).on('click', function (e) {
            if (jQuery(e.target).closest('a, input, button').length) return;

            try {
                jQuery(this)
                    .closest('table')
                    .find('tr.command-row')
                    .removeClass('ra-chosen-command');
                jQuery(this).addClass('ra-chosen-command');

                const commandLandingTime = jQuery(this)
                    .find('td:eq(1)')
                    .text()
                    .trim();
                const landingTime = twSDK.getTimeFromString(commandLandingTime);

                // coordenadas: del hash de la URL o, si no hay, del título de la página
                let coord = null;
                const hash = window.location.hash;
                if (/^#\d+;\d+/.test(hash)) {
                    const [x, y] = hash.slice(1).split(';');
                    coord = `${parseInt(x)}|${parseInt(y)}`;
                } else {
                    const found = jQuery('#content_value h2')
                        .first()
                        .text()
                        .match(twSDK.coordsRegex);
                    if (found) coord = found[found.length - 1];
                }
                if (!coord) throw new Error('Village coordinates not found');

                removePlaceholderRows();
                addTableRow(coord, landingTime);
            } catch (error) {
                notify(tt('There was an error!'), 'error');
                console.error(`${scriptInfo} Error: `, error);
            }
        });

        // add from "/game.php?screen=overview_villages&mode=incomings" screen
        jQuery('#incomings_table tbody tr').on('click', function (e) {
            if (jQuery(e.target).closest('a, input, button').length) return;

            try {
                jQuery(this).addClass('ra-chosen-command');

                const destination = jQuery(this)
                    .find('td:eq(1)')
                    .text()
                    .match(twSDK.coordsRegex)[0];
                const landingTimeString = jQuery(this)
                    .find('td:eq(5)')
                    .text()
                    .trim();
                const landingTime = twSDK.getTimeFromString(landingTimeString);

                removePlaceholderRows();
                addTableRow(destination, landingTime);
            } catch (error) {
                notify(tt('There was an error!'), 'error');
                console.error(`${scriptInfo} Error: `, error);
            }
        });
    }

    // Action Handler: Mass Import incomings that need to be sniped
    function handleMassImport() {
        jQuery('#raMassImportBtn').on('click', function (e) {
            e.preventDefault();

            showModal(
                `${icon('upload', 16)} ${tt('Mass Import')}`,
                `
                    <label class="ra-label" for="raMassImportTextarea">${tt(
                        'Paste text here from a forum thread'
                    )}</label>
                    <textarea id="raMassImportTextarea"></textarea>
                    <div class="ra-modal-actions">
                        <a href="javascript:void(0);" id="raMassImportExecuteBtn" class="ra-btn ra-btn-primary">
                            ${icon('upload', 15)} ${tt('Mass Import')}
                        </a>
                    </div>
                `
            );

            jQuery('#raMassImportExecuteBtn').on('click', function (e) {
                e.preventDefault();

                const text = jQuery('#raMassImportTextarea').val().trim();

                if (text === '') {
                    notify(tt('This field can not be empty!'), 'error');
                    return;
                }

                // 1) formato de mensaje del juego (Pueblo: ... Hora de llegada: ...)
                const messageData = parseMessageText(text);
                if (messageData.length) {
                    removePlaceholderRows();
                    let added = 0;
                    messageData.forEach(({ destination, landingTime }) => {
                        if (
                            addTableRow(
                                destination,
                                landingTime,
                                undefined,
                                undefined,
                                true
                            )
                        ) {
                            added++;
                        }
                    });

                    if (added) {
                        notify(tt('Added to the table!'), 'success');
                        closeModal();
                        // ya importado: el aviso de "detectado" sobra
                        removeDetectedBlock();
                    } else {
                        notify(tt('Already exists!'), 'info');
                    }
                    return;
                }

                // 2) formato de foro (el original)
                const parsedData = parseTrains(text);

                if (parsedData && parsedData.length) {
                    removePlaceholderRows();
                    let added = 0;
                    parsedData.forEach((villageToBeSniped) => {
                        const { destination, snipeNeeded } = villageToBeSniped;
                        snipeNeeded.forEach((landingTime) => {
                            const date = new Date(landingTime);
                            if (isNaN(date.getTime())) return;
                            const formattedDate = date.getMilliseconds()
                                ? twSDK.formatDateTimeMs(date)
                                : twSDK.formatDateTime(date);
                            if (
                                addTableRow(
                                    destination,
                                    formattedDate,
                                    undefined,
                                    undefined,
                                    true
                                )
                            ) {
                                added++;
                            }
                        });
                    });

                    if (added) {
                        notify(tt('Added to the table!'), 'success');
                        closeModal();
                        removeDetectedBlock();
                    } else {
                        notify(tt('Already exists!'), 'info');
                    }
                } else if (parsedData) {
                    notify(tt('No trains could be found!'), 'info');
                }
            });
        });
    }

    // Action Handler: Export combinations as BB code
    function handleExportBBCode() {
        jQuery('#raMassSnipeBody').on('click', '.ra-export-btn', async function (e) {
            e.preventDefault();

            // solo lo que sigue siendo válido (no se exporta lo que ya ha caducado)
            const now = serverNow();
            const snipes = state.snipes.filter((snipe) => snipe.launchTime > now);

            if (!snipes.length) {
                notify(tt('Nothing to export!'), 'error');
                return;
            }

            const copied = await twSDK.copyToClipboard(getBBCodeExport(snipes));
            if (copied) {
                notify(tt('Copied on clipboard!'), 'success');
            } else {
                notify(tt('Could not copy to the clipboard!'), 'error');
            }
        });
    }

    // Action Handler: Reset script configuration
    function handleResetScript() {
        jQuery('#raResetScriptBtn').on('click', function (e) {
            e.preventDefault();

            Object.keys(localStorage).forEach((key) => {
                if (key.startsWith(`${PREFIX}_`)) {
                    localStorage.removeItem(key);
                }
            });

            Object.keys(sessionStorage).forEach((key) => {
                if (key.startsWith(`${PREFIX}_`)) {
                    sessionStorage.removeItem(key);
                }
            });

            document.title = ORIGINAL_TITLE;
            // se vuelve a montar la interfaz sin recargar la página
            mountApp();
            notify(tt('Script configuration has been reset!'), 'success');
        });
    }

    // Helper: selector de unidades (chips con icono del juego)
    function buildUnitsPicker(selectedUnits = [], unitsToIgnore = []) {
        let chips = '';

        game_data.units.forEach((unit) => {
            if (unitsToIgnore.includes(unit)) return;

            const checked = selectedUnits.includes(unit) ? 'checked' : '';
            chips += `
                <label class="ra-unit-chip" for="unit_${esc(unit)}" title="${esc(unit)}">
                    <input name="ra_chosen_units" type="checkbox" ${checked} id="unit_${esc(unit)}" class="ra-unit-selector" value="${esc(unit)}" />
                    <span class="ra-chip-body"><img src="/graphic/unit/unit_${esc(unit)}.webp" alt="${esc(unit)}" /></span>
                </label>
            `;
        });

        return `<div class="ra-units">${chips}</div>`;
    }

    // Helper: bloque "detectado en este mensaje"
    function buildDetectedBlock(items) {
        if (!items.length) return '';

        const rows = items
            .map(
                (item, index) => `
                    <div class="ra-detected-row">
                        <span class="ra-target-coord">${icon(
                            'crosshair',
                            13
                        )}${esc(item.destination)}</span>
                        <span class="ra-meta"><b>${item.nobles}</b> ${tt(
                    'nobles'
                )}</span>
                        <span class="ra-meta">${icon(
                            'clock',
                            13
                        )} ${tt('First noble')}: <b>${esc(item.landingTime)}</b></span>
                        <a href="javascript:void(0);" class="ra-btn ra-btn-sm ra-detected-add" data-index="${index}">
                            ${icon('plus', 14)} ${tt('Add')}
                        </a>
                    </div>
                `
            )
            .join('');

        const addAll =
            items.length > 1
                ? `<div class="ra-detected-footer">
                        <a href="javascript:void(0);" class="ra-btn ra-btn-primary ra-btn-sm" id="raDetectedAddAll">${icon(
                            'plus',
                            14
                        )} ${tt('Add all')}</a>
                   </div>`
                : '';

        return `
            <div class="ra-detected" id="raDetected">
                <div class="ra-detected-title">
                    ${icon('mail', 16)}
                    <span>${tt('Detected in this message')} (<span class="ra-detected-count">${
            items.length
        }</span>)</span>
                    <a href="javascript:void(0);" class="ra-icon-btn ra-spacer" id="raDetectedClose" title="${esc(
                        tt('Close')
                    )}">${icon('x', 15)}</a>
                </div>
                ${rows}
                ${addAll}
            </div>
        `;
    }

    // Helper: Build the snipes needed table
    function buildSnipesNeededTable(snipesNeeded) {
        let tableRows = ``;

        if (snipesNeeded === null) {
            tableRows += buildSnipeNeededTableRow(
                game_data.village.coord,
                twSDK.formatDateTime(twSDK.getServerDateTimeObject()),
                0,
                50,
                0,
                true
            );
        } else {
            snipesNeeded.forEach((snipeNeeded) => {
                const { coord, landingTime, sigil, minAmount, minTotal } =
                    snipeNeeded;
                tableRows += buildSnipeNeededTableRow(
                    coord,
                    landingTime,
                    sigil,
                    minAmount,
                    minTotal
                );
            });
        }

        return `
                <table class="ra-tbl">
                    <thead>
                        <tr>
                            <th style="width:17%">${tt('Village')}</th>
                            <th>${tt('Landing Time')}</th>
                            <th style="width:9%">${tt('Sigil')}</th>
                            <th style="width:12%">${tt('Min. Amount')}</th>
                            <th style="width:15%">${tt('Min. Total Troops')}</th>
                            <th style="width:40px"></th>
                        </tr>
                    </thead>
                    <tbody id="raSnipeNeeded">
                        ${tableRows}
                    </tbody>
                </table>
            `;
    }

    // Helper: Build a table row on the snipes needed table
    function buildSnipeNeededTableRow(
        coord = '',
        landingTime = '',
        sigil = 0,
        minAmount = 50,
        minTotal = 0,
        isPlaceholder = false
    ) {
        return `
                <tr${isPlaceholder ? ' class="ra-placeholder-row"' : ''}>
                    <td>
                        <input type="text" class="ra-tac" name="village_coord" value="${esc(
                            coord
                        )}" placeholder="500|500" />
                    </td>
                    <td>
                        <input type="text" name="landing_time" value="${esc(
                            landingTime
                        )}" placeholder="dd/mm/yyyy HH:mm:ss:mmm" />
                    </td>
                    <td>
                        <input type="text" class="ra-tac" name="sigil" value="${esc(
                            sigil
                        )}" />
                    </td>
                    <td>
                        <input type="text" class="ra-tac" name="min_amount" value="${esc(
                            minAmount
                        )}" />
                    </td>
                    <td>
                        <input type="text" class="ra-tac" name="min_total" value="${esc(
                            minTotal
                        )}" />
                    </td>
                    <td class="ra-tac">
                        <a href="javascript:void(0);" class="ra-icon-btn is-danger ra-remove-snipe">
                            ${icon('trash-2', 15)}
                        </a>
                    </td>
                </tr>
            `;
    }

    // Helper: Get BB Code export for snipe attempts
    function getBBCodeExport(snipes) {
        let bbCode = `[table][**]${tt('Unit')}[||]${tt('From')}[||]${tt(
            'To'
        )}[||]${tt('Landing Time')}[||]${tt('Launch Time')}[||]${tt(
            'Command'
        )}[||]${tt('Status')}[/**]\n`;

        // mismo orden que en pantalla: agrupado por pueblo objetivo
        const orderedSnipes = groupSnipesByTarget(snipes).flatMap(
            (group) => group.snipes
        );

        orderedSnipes.forEach((snipe) => {
            const {
                fromCoord,
                toCoord,
                formattedLaunchTime,
                id,
                unit,
                unitAmount,
                landingTime,
            } = snipe;
            const [toX, toY] = toCoord.split('|');

            let commandUrl = '';

            if (game_data.player.sitter > 0) {
                commandUrl = `/game.php?t=${game_data.player.id}&village=${id}&screen=place&x=${toX}&y=${toY}&${unit}=${unitAmount}`;
            } else {
                commandUrl = `/game.php?village=${id}&screen=place&x=${toX}&y=${toY}&${unit}=${unitAmount}`;
            }

            bbCode += `[*][unit]${unit}[/unit] ${twSDK.formatAsNumber(
                unitAmount
            )}[|] ${fromCoord} [|] ${toCoord} [|] ${landingTime} [|]${formattedLaunchTime}[|][url=${
                window.location.origin
            }${commandUrl}]${tt('Send')}[/url][|]\n`;
        });

        bbCode += `[/table]`;

        return bbCode;
    }

    // Helper: quitar la fila de ejemplo que se crea al abrir el script
    function removePlaceholderRows() {
        jQuery('#raSnipeNeeded tr.ra-placeholder-row').remove();
    }

    // Helper: Add snipe needed table row (devuelve true si se ha añadido)
    function addTableRow(coord, landingTime, sigil, minAmount, silent = false) {
        const snipesNeeded = collectSnipesNeeded();
        const doesExist =
            coord !== undefined &&
            snipesNeeded.some((item) => {
                return (
                    item.coord.trim() === coord &&
                    item.landingTime.trim() === landingTime
                );
            });

        if (!doesExist) {
            const tableRow = buildSnipeNeededTableRow(
                coord,
                landingTime,
                sigil,
                minAmount
            );
            jQuery('#raSnipeNeeded').append(tableRow);
            persistInputs();
            return true;
        }

        if (!silent) {
            notify(tt('Already exists!'), 'info');
        }
        return false;
    }

    // Helper: fecha de llegada "dd/mm/yyyy HH:mm:ss[:ms]" -> Date (o null si no es válida)
    function parseLandingTime(landingTime) {
        const match = String(landingTime || '').match(LANDING_REGEX);
        if (!match) return null;

        const [, day, month, year, hours, minutes, seconds, ms] =
            match.map(Number);
        const millis = isNaN(ms) ? 0 : ms;
        const date = new Date(
            year,
            month - 1,
            day,
            hours,
            minutes,
            seconds,
            millis
        );

        // descarta fechas imposibles (31/02, 25:00:00...)
        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day ||
            date.getHours() !== hours ||
            date.getMinutes() !== minutes ||
            date.getSeconds() !== seconds ||
            date.getMilliseconds() !== millis
        ) {
            return null;
        }

        return date;
    }

    // Helper: Get launch time of command
    function getLaunchTime(unit, landingTime, distance, sigil) {
        const msPerSec = 1000;
        const secsPerMin = 60;
        const msPerMin = msPerSec * secsPerMin;
        const sigilRatio = 1 + sigil / 100;

        const unitSpeed = worldUnitInfo.config[unit].speed;
        const unitTime = (distance * unitSpeed * msPerMin) / sigilRatio;

        const launchTime = new Date();
        launchTime.setTime(
            Math.round((landingTime - unitTime) / msPerSec) * msPerSec
        );

        return launchTime.getTime();
    }

    // Helper: ¿ese snip detectado ya está en los datos guardados?
    // (mismo pueblo y misma hora de llegada, milésimas incluidas)
    function isAlreadySaved(item, savedRows) {
        const itemTime = parseLandingTime(item.landingTime);

        return savedRows.some((row) => {
            if (String(row.coord || '').trim() !== item.destination) {
                return false;
            }
            const rowTime = parseLandingTime(row.landingTime);
            if (itemTime && rowTime) {
                return itemTime.getTime() === rowTime.getTime();
            }
            return String(row.landingTime || '').trim() === item.landingTime;
        });
    }

    // Helper: Detectar en la página actual (mensaje/MP) los pueblos atacados
    function detectMessageSnipes() {
        try {
            const found = [];
            const seen = new Set();

            jQuery('.post .text').each(function () {
                const text = this.innerText || this.textContent || '';
                parseMessageText(text).forEach((item) => {
                    const key = item.destination + '_' + item.landingTime;
                    if (!seen.has(key)) {
                        seen.add(key);
                        found.push(item);
                    }
                });
            });

            // solo lo que aún se puede snipear (el primer noble no ha llegado)
            const now = twSDK.getServerDateTimeObject().getTime();
            return found.filter((item) => item.time > now);
        } catch (error) {
            console.error(`${scriptInfo} Error: `, error);
            return [];
        }
    }

    // Helper: Leer texto con el formato de mensaje del juego:
    //   Pueblo: Nombre (xxx|yyy) K54
    //   ... NOBLE TREN x4 | ... --> Hora de llegada: 26.10.26 10:44:20:244 ...
    // Devuelve un elemento por pueblo atacado, con la hora del PRIMER noble.
    function parseMessageText(text) {
        const results = [];
        const pad2 = (n) => String(n).padStart(2, '0');

        // lo anterior al primer "Pueblo:" no cuenta
        const chunks = text.split(VILLAGE_LABEL_REGEX).slice(1);

        chunks.forEach((chunk) => {
            const coordMatch = chunk.match(/\d{1,3}\|\d{1,3}/);
            if (!coordMatch) return;

            let nobles = 0;
            let first = null;

            chunk.split(/\r?\n/).forEach((line) => {
                if (!NOBLE_LINE_REGEX.test(line)) return;

                const match = line.match(MESSAGE_DATETIME_REGEX);
                if (!match) return;

                const day = parseInt(match[1], 10);
                const month = parseInt(match[2], 10);
                let year = parseInt(match[3], 10);
                if (match[3].length === 2) year += 2000;
                const hours = parseInt(match[4], 10);
                const minutes = parseInt(match[5], 10);
                const seconds = parseInt(match[6], 10);
                const hasMs = match[7] !== undefined;
                const millis = hasMs ? parseInt(match[7], 10) : 0;

                const time = new Date(
                    year,
                    month - 1,
                    day,
                    hours,
                    minutes,
                    seconds,
                    millis
                ).getTime();

                nobles++;
                if (first === null || time < first.time) {
                    first = {
                        time: time,
                        text: `${pad2(day)}/${pad2(month)}/${year} ${pad2(
                            hours
                        )}:${pad2(minutes)}:${pad2(seconds)}${
                            hasMs ? ':' + String(millis).padStart(3, '0') : ''
                        }`,
                    };
                }
            });

            if (first) {
                results.push({
                    destination: coordMatch[0],
                    landingTime: first.text,
                    time: first.time,
                    nobles: nobles,
                });
            }
        });

        return results;
    }

    // Helper: Parse train info from selected text (formato de foro)
    function parseTrains(selectedText) {
        try {
            let foundSnipesNeeded = [];
            let villagesToBeSniped = selectedText.split(tt('Village:'));

            if (villagesToBeSniped.length > 1) {
                villagesToBeSniped = villagesToBeSniped.filter(
                    (item) => item !== ''
                );

                const serverNow = twSDK.getServerDateTimeObject().getTime();

                villagesToBeSniped.forEach((villageToBeSniped) => {
                    const snipeNeeded = [];
                    const coordMatch = villageToBeSniped.match(
                        twSDK.coordsRegex
                    );
                    if (!coordMatch) return;
                    const destination = coordMatch[0];

                    let linesOfText = villageToBeSniped.split('\n');
                    linesOfText = linesOfText
                        .map((line) => line.trim())
                        .filter((line) => line.includes(tt('Noble')));

                    linesOfText.forEach((row) => {
                        // una línea mal formada no debe romper todo el import
                        try {
                            const afterLabel = row.split(
                                tt('Arrival time:')
                            )[1];
                            if (!afterLabel) return;
                            const dateMatch = afterLabel.match(
                                twSDK.dateTimeMatch
                            );
                            if (!dateMatch) return;
                            const landingTime = dateMatch[0];
                            const time = new Date(landingTime).getTime();

                            if (!isNaN(time) && time > serverNow) {
                                snipeNeeded.push(landingTime);
                            }
                        } catch (rowError) {
                            console.warn(rowError);
                        }
                    });

                    foundSnipesNeeded.push({
                        destination: destination,
                        snipeNeeded: snipeNeeded,
                    });
                });

                foundSnipesNeeded = foundSnipesNeeded.filter(
                    (item) => item.snipeNeeded.length > 0
                );
            }

            return foundSnipesNeeded;
        } catch (error) {
            notify(tt('There has been an error while parsing the text!'), 'error');
            console.error(`${scriptInfo} Error: `, error);
            return null;
        }
    }

    // Helper: Get the default field values on script load time
    function initDefaultValues() {
        let selectedUnits = DEFAULT_VALUES.SELECTED_UNITS;
        let snipesNeeded = null;

        try {
            selectedUnits =
                JSON.parse(localStorage.getItem(`${PREFIX}_chosen_units`)) ??
                DEFAULT_VALUES.SELECTED_UNITS;
            snipesNeeded =
                JSON.parse(sessionStorage.getItem(`${PREFIX}_snipes_needed`)) ??
                null;
        } catch (error) {
            console.warn(`${scriptInfo} Saved data is corrupted:`, error);
        }

        return { selectedUnits, snipesNeeded };
    }

    // Helper: Collect user input
    function collectUserInput() {
        const selectedUnits = collectSelectedUnits();
        const snipesNeeded = collectSnipesNeeded();

        return { selectedUnits, snipesNeeded };
    }

    // Helper: Collect selected units
    function collectSelectedUnits() {
        const selectedUnits = [];

        jQuery('.ra-unit-selector').each(function () {
            if (jQuery(this).is(':checked')) {
                selectedUnits.push(this.value);
            }
        });

        return selectedUnits;
    }

    // Helper: Collect snipes needed
    function collectSnipesNeeded() {
        const snipesNeeded = [];

        jQuery('#raSnipeNeeded > tr').each(function () {
            const $row = jQuery(this);
            const villageCoord =
                $row.find('td input[name="village_coord"]').val() || '';
            const landingTime =
                $row.find('td input[name="landing_time"]').val() || '';
            const sigil = $row.find('td input[name="sigil"]').val();
            const minAmount = $row.find('td input[name="min_amount"]').val();
            const minTotal = $row.find('td input[name="min_total"]').val();

            snipesNeeded.push({
                coord: villageCoord,
                landingTime: landingTime,
                sigil: parseInt(sigil) || 0,
                minAmount: parseInt(minAmount) || 0,
                minTotal: parseInt(minTotal) || 0,
                placeholder: $row.hasClass('ra-placeholder-row'),
                row: this,
            });
        });

        return snipesNeeded;
    }

    // Helper: guarda lo que hay en el formulario (unidades y objetivos)
    function persistInputs() {
        saveUserInput(collectUserInput());
    }

    // Helper: Save user input in memory
    function saveUserInput(userInput) {
        const { selectedUnits, snipesNeeded } = userInput;

        try {
            if (selectedUnits.length) {
                localStorage.setItem(
                    `${PREFIX}_chosen_units`,
                    JSON.stringify(selectedUnits)
                );
            }

            // la fila de ejemplo no se guarda: si solo hay esa, se deja sin guardar nada
            const realRows = snipesNeeded
                .filter((item) => !item.placeholder)
                .map(({ coord, landingTime, sigil, minAmount, minTotal }) => ({
                    coord,
                    landingTime,
                    sigil,
                    minAmount,
                    minTotal,
                }));

            if (realRows.length || !snipesNeeded.length) {
                sessionStorage.setItem(
                    `${PREFIX}_snipes_needed`,
                    JSON.stringify(realRows)
                );
            } else {
                sessionStorage.removeItem(`${PREFIX}_snipes_needed`);
            }
        } catch (error) {
            console.warn(`${scriptInfo} Could not save the inputs:`, error);
        }
    }

    // ===================================================================
    // Servicios (peticiones al juego)
    // ===================================================================

    // Helper: nombre de la unidad a partir de la ruta de su icono
    function unitFromImageSrc(src) {
        const match = String(src || '').match(
            /unit_([a-z_]+?)(?:@2x)?\.(?:webp|png|gif)/i
        );
        return match ? match[1].toLowerCase() : null;
    }

    // Helper: texto de una celda -> número (quita separadores de miles)
    function cellToNumber(text) {
        return parseInt(String(text).replace(/\D/g, ''), 10) || 0;
    }

    // Helper: Fetch home troop counts for current group
    async function fetchTroopsForCurrentGroup(groupId) {
        const mobileCheck = jQuery('#mobileHeader').length > 0;

        try {
            const response = await jQuery.get(
                game_data.link_base_pure +
                    `overview_villages&mode=combined&group=${groupId}&page=-1`
            );

            const htmlDoc = jQuery.parseHTML(response);
            const homeTroops = [];

            if (mobileCheck) {
                const table = jQuery(htmlDoc).find('.overview-container > div');
                table.each((i, el) => {
                    const villageId = parseInt(
                        jQuery(el).find('.quickedit-vn').data('id')
                    );
                    if (isNaN(villageId)) return;
                    const troopCounts = { villageId: villageId };

                    jQuery(el)
                        .find('.overview-units-row > div.unit-row-item')
                        .each((j, unitElement) => {
                            const img = jQuery(unitElement).find('img');
                            const span =
                                jQuery(unitElement).find('span.unit-row-name');
                            const unitType = unitFromImageSrc(img.attr('src'));
                            if (unitType && span.length) {
                                troopCounts[unitType] = cellToNumber(
                                    span.text()
                                );
                            }
                        });

                    homeTroops.push(troopCounts);
                });
            } else {
                const combinedTableRows = jQuery(htmlDoc).find(
                    '#combined_table tr.nowrap'
                );
                const combinedTableHead = jQuery(htmlDoc).find(
                    '#combined_table tr:eq(0) th'
                );

                // columna -> unidad (null si la columna no es de tropas)
                const columnUnits = [];
                combinedTableHead.each(function () {
                    columnUnits.push(
                        unitFromImageSrc(jQuery(this).find('img').attr('src'))
                    );
                });

                combinedTableRows.each(function () {
                    const villageId = parseInt(
                        jQuery(this)
                            .find('span.quickedit-vn')
                            .first()
                            .attr('data-id')
                    );
                    if (isNaN(villageId)) return;

                    const rowTroops = { villageId: villageId };
                    columnUnits.forEach((unitType, index) => {
                        if (!unitType) return;
                        rowTroops[unitType] = cellToNumber(
                            jQuery(this).children('td').eq(index).text()
                        );
                    });

                    homeTroops.push(rowTroops);
                });
            }

            return homeTroops;
        } catch (error) {
            notify(tt('An error occured while fetching troop counts!'), 'error');
            console.error(`${scriptInfo} Error:`, error);
        }
    }

    // Helper: Fetch player villages by group
    async function fetchAllPlayerVillagesByGroup(groupId) {
        try {
            let fetchVillagesUrl = '';
            if (game_data.player.sitter > 0) {
                fetchVillagesUrl =
                    game_data.link_base_pure +
                    `groups&ajax=load_villages_from_group&t=${game_data.player.id}`;
            } else {
                fetchVillagesUrl =
                    game_data.link_base_pure +
                    'groups&ajax=load_villages_from_group';
            }

            const { response } = await jQuery.post({
                url: fetchVillagesUrl,
                data: { group_id: groupId },
                dataType: 'json',
                headers: { 'TribalWars-Ajax': 1 },
            });

            const parser = new DOMParser();
            const htmlDoc = parser.parseFromString(response.html, 'text/html');
            const tableRows = jQuery(htmlDoc)
                .find('#group_table > tbody > tr')
                .not(':eq(0)');

            const villagesList = [];

            tableRows.each(function () {
                const $link = jQuery(this).find('td:eq(0) a').first();
                const villageId =
                    $link.attr('data-village-id') ??
                    (($link.attr('href') || '').match(
                        /[?&](?:village|id)=(\d+)/
                    ) || [])[1];
                const coordsMatch = jQuery(this)
                    .find('td:eq(1)')
                    .text()
                    .match(twSDK.coordsRegex);

                if (!villageId || !coordsMatch) return;

                // el nombre viene como "Nombre (500|500) K55": nos quedamos con el nombre
                const rawName = (
                    $link.text() || jQuery(this).find('td:eq(0)').text()
                ).trim();
                const villageName = rawName
                    .replace(/\s*\(\d{1,3}\|\d{1,3}\)\s*K\d+\s*$/, '')
                    .trim();

                villagesList.push({
                    id: parseInt(villageId),
                    name: villageName || coordsMatch[0],
                    coords: coordsMatch[0],
                });
            });

            return villagesList;
        } catch (error) {
            notify(tt('There was an error fetching villages by group!'), 'error');
            console.error(`${scriptInfo} Error:`, error);
        }
    }

    // Service: Fetch world config and needed data
    async function fetchWorldConfigData() {
        try {
            const worldUnitInfo = await twSDK.getWorldUnitInfo();
            const villages = await twSDK.worldDataAPI('village');
            return { villages, worldUnitInfo };
        } catch (error) {
            notify(tt('There was an error while fetching the data!'), 'error');
            console.error(`${scriptInfo} Error:`, error);
        }
    }
})();
