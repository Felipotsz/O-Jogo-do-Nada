// --- ESTADOS DO JOGO ---
const EstadosDoJogo = {
    NaoIniciado: 'naoIniciado',
    EmProgresso: 'emProgresso',
    FimDeJogo: 'fimDeJogo'
};

// --- VARIÁVEIS DE ESTADO ---
let estadoAtual = EstadosDoJogo.NaoIniciado;
let tempoInatividade = 0;
let tempoUltimaMudancaEstado = 0;
let tempoUltimoFrame = performance.now();
let ultimoTempoJogada = 0;
let recordeTempo = 0;

// --- CHAVES PARA LOCAL STORAGE ---
const KEY_ULTIMO_TEMPO = 'nadaGameLastTime';
const KEY_RECORDE_TEMPO = 'nadaGameRecordTime';

// --- ELEMENTOS HTML ---
const elementoTimer = document.getElementById('timerText');
const textoNada = document.getElementById('textoNada').innerHTML;
const textoAlgo = document.getElementById('textoAlgo').innerHTML;
const mensagemInicio = document.getElementById('mensagemInicio').innerHTML;
const mensagemGameOver = document.getElementById('mensagemGameOver').innerHTML;
const mensagemVocePerdeu = document.getElementById('mensagemVocePerdeu').innerHTML;
const mensagemTempo = document.getElementById('mensagemTempo').innerHTML;

// --- ESTADO DO INPUT ---
let _anyKeyDown = false;
let _mouseButtonDown0 = false;
let _touchCount = 0;
let _acceleration = { x: 0, y: 0, z: 0 };

// --- DETECÇÃO DE MOVIMENTO DO MOUSE ---
let _lastMouseX = -1;
let _lastMouseY = -1;
let _mouseMovedSignificantly = false;

// --- CONFIGURAÇÕES ---
const ACCELERATION_THRESHOLD = 0.8;
const MOUSE_POSITION_THRESHOLD = 1;
const DISABLE_ACCELEROMETER_AND_MOUSE_AXIS_ON_MOBILE = true;
const isMobileDevice = /Mobi|Android/i.test(navigator.userAgent);

// --- FUNÇÃO DE VERIFICAÇÃO DE AÇÃO ---
function getDidSomething() {
    if (_anyKeyDown || _mouseButtonDown0 || _touchCount > 0) return true;

    if (!isMobileDevice || !DISABLE_ACCELEROMETER_AND_MOUSE_AXIS_ON_MOBILE) {
        if (_mouseMovedSignificantly) return true;
        if (Math.abs(_acceleration.x) > ACCELERATION_THRESHOLD ||
            Math.abs(_acceleration.y) > ACCELERATION_THRESHOLD ||
            Math.abs(_acceleration.z) > ACCELERATION_THRESHOLD) {
            return true;
        }
    }
    return false;
}

// --- AUXILIARES ---
function clearAllInputStates() {
    _anyKeyDown = false;
    _mouseButtonDown0 = false;
    _touchCount = 0;
    _acceleration = { x: 0, y: 0, z: 0 };
    _lastMouseX = -1;
    _lastMouseY = -1;
    _mouseMovedSignificantly = false;
}

function formatarTempo(tempoMs) {
    let segundosTotal = Math.floor(tempoMs / 1000);
    let dias = Math.floor(segundosTotal / 86400);
    segundosTotal %= 86400;
    let horas = Math.floor(segundosTotal / 3600);
    segundosTotal %= 3600;
    let minutos = Math.floor(segundosTotal / 60);
    let segundos = segundosTotal % 60;

    let texto = "";
    if (dias > 0) texto += `${dias} ${dias === 1 ? "dia" : "dias"}, `;
    if (horas > 0) texto += `${horas} ${horas === 1 ? "hora" : "horas"}, `;
    if (minutos > 0) texto += `${minutos} ${minutos === 1 ? "minuto" : "minutos"}, `;
    return texto + `${segundos} ${segundos === 1 ? "segundo" : "segundos"}`;
}

// --- FUNÇÕES DE SCORE ---
function carregarScores() {
    const ultimoTempoSalvo = localStorage.getItem(KEY_ULTIMO_TEMPO);
    const recordeTempoSalvo = localStorage.getItem(KEY_RECORDE_TEMPO);

    ultimoTempoJogada = ultimoTempoSalvo ? parseInt(ultimoTempoSalvo) : 0;
    recordeTempo = recordeTempoSalvo ? parseInt(recordeTempoSalvo) : 0;
}

function salvarScores() {
    localStorage.setItem(KEY_ULTIMO_TEMPO, ultimoTempoJogada.toString());
    localStorage.setItem(KEY_RECORDE_TEMPO, recordeTempo.toString());
}

function atualizarScores() {
    ultimoTempoJogada = tempoInatividade;
    if (tempoInatividade > recordeTempo) recordeTempo = tempoInatividade;
    salvarScores();
}

// FUNÇÃO DE REINÍCIO
function reiniciarJogo() {
    estadoAtual = EstadosDoJogo.NaoIniciado;
    tempoInatividade = 0;
    elementoTimer.innerHTML =
        `${mensagemInicio} <span style="color:#FFFFFF;">${textoNada}</span><br><br>` +
        `Última jogada: ${formatarTempo(ultimoTempoJogada)}<br>` +
        `Recorde: ${formatarTempo(recordeTempo)}`;
    tempoUltimaMudancaEstado = performance.now();
    tempoUltimoFrame = performance.now();
    clearAllInputStates();
}

// FUNÇÃO DE ATUALIZAÇÃO DO JOGO
function atualizar() {
    const tempoAtual = performance.now();
    const deltaTime = tempoAtual - tempoUltimoFrame;
    tempoUltimoFrame = tempoAtual;

    switch (estadoAtual) {
        case EstadosDoJogo.NaoIniciado:
            if (_anyKeyDown || _mouseButtonDown0 || _touchCount > 0) {
                estadoAtual = EstadosDoJogo.EmProgresso;
                tempoUltimaMudancaEstado = tempoAtual;
                clearAllInputStates();
                console.log("Jogo INICIADO.");
            }
            break;

        case EstadosDoJogo.EmProgresso:
            elementoTimer.innerHTML = `Você está fazendo <span id="textoNada">${textoNada}</span> há<br>${formatarTempo(tempoInatividade)}<br>`;
            tempoInatividade += deltaTime;

            if (getDidSomething()) {
                atualizarScores();
                tempoUltimaMudancaEstado = tempoAtual;
                estadoAtual = EstadosDoJogo.FimDeJogo;
                console.log("Jogo PERDIDO. Tempo:", formatarTempo(tempoInatividade));
            }
            break;


        case EstadosDoJogo.FimDeJogo:
            elementoTimer.innerHTML =
                `${mensagemVocePerdeu} <span id="textoAlgo">${textoAlgo}</span>, ${mensagemTempo}<br>` +
                `Você fez <span id="textoNada">${textoNada}</span> por ${formatarTempo(ultimoTempoJogada)}<br><br>` +
                `Recorde: ${formatarTempo(recordeTempo)}<br><br>` +
                `${mensagemGameOver}`;


            if (tempoAtual - tempoUltimaMudancaEstado >= 1000 &&
                (_anyKeyDown || _mouseButtonDown0 || _touchCount > 0)) {
                reiniciarJogo();
                console.log("Jogo REINICIADO.");
            }
            break;
    }

    _anyKeyDown = false;
    _mouseButtonDown0 = false;
}

// LOOP PRINCIPAL
function gameLoop() {
    atualizar();
    requestAnimationFrame(gameLoop);
}

// EVENT LISTENERS
document.addEventListener('keydown', () => { _anyKeyDown = true; });
document.addEventListener('mousedown', (e) => { if (e.button === 0) _mouseButtonDown0 = true; });

document.addEventListener('mousemove', (e) => {
    if (_lastMouseX === -1) {
        _lastMouseX = e.clientX;
        _lastMouseY = e.clientY;
    } else {
        const deltaX = e.clientX - _lastMouseX;
        const deltaY = e.clientY - _lastMouseY;
        if (Math.abs(deltaX) > MOUSE_POSITION_THRESHOLD || Math.abs(deltaY) > MOUSE_POSITION_THRESHOLD) {
            _mouseMovedSignificantly = true;
        }
        _lastMouseX = e.clientX;
        _lastMouseY = e.clientY;
    }
});

document.addEventListener('touchstart', (e) => { _touchCount = e.touches.length; }, { passive: false });
document.addEventListener('touchend', (e) => { _touchCount = e.touches.length; });
document.addEventListener('touchcancel', (e) => { _touchCount = e.touches.length; });

if (window.DeviceMotionEvent) {
    window.addEventListener('devicemotion', (e) => {
        if (e.accelerationIncludingGravity) {
            _acceleration.x = e.accelerationIncludingGravity.x;
            _acceleration.y = e.accelerationIncludingGravity.y;
            _acceleration.z = e.accelerationIncludingGravity.z;
        }
    });
}

// INICIALIZAÇÃO
document.addEventListener('DOMContentLoaded', () => {
    if (elementoTimer) {
        carregarScores();
        reiniciarJogo();
        requestAnimationFrame(gameLoop);
    } else {
        console.error("Elemento com ID 'timerText' não encontrado.");
    }
});
