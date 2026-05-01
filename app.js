// Metronome — Musical Tempo Keeper
let audioCtx, playing = false, intervalId, currentBeat = 0;
let tapTimes = [];

function getAudioCtx() { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); return audioCtx; }

function click(accent) {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = accent ? 1000 : 800;
    gain.gain.value = accent ? 0.5 : 0.3;
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1);
}

function updateBPM() {
    document.getElementById('bpm-value').textContent = document.getElementById('bpm').value;
    if (playing) { stopPlay(); startPlay(); }
}

function setBPM(bpm) {
    document.getElementById('bpm').value = bpm;
    document.querySelectorAll('.preset').forEach(p => p.classList.remove('active'));
    event.target.closest('.preset').classList.add('active');
    updateBPM();
}

function updateBeats() {
    const count = +document.getElementById('time-sig').value;
    document.getElementById('beats').innerHTML = Array.from({length: count}, (_, i) =>
        `<div class="beat ${i === 0 ? 'accent-beat' : ''}" id="beat-${i}"></div>`
    ).join('');
    currentBeat = 0;
}

function startPlay() {
    const bpm = +document.getElementById('bpm').value;
    const beatsCount = +document.getElementById('time-sig').value;
    const interval = 60000 / bpm;
    currentBeat = 0;

    intervalId = setInterval(() => {
        document.querySelectorAll('.beat').forEach(b => b.classList.remove('active'));
        const el = document.getElementById(`beat-${currentBeat}`);
        if (el) { el.classList.add('active'); click(currentBeat === 0); }
        currentBeat = (currentBeat + 1) % beatsCount;
    }, interval);
}

function stopPlay() { clearInterval(intervalId); document.querySelectorAll('.beat').forEach(b => b.classList.remove('active')); }

function togglePlay() {
    playing = !playing;
    const btn = document.getElementById('play-btn');
    if (playing) { btn.textContent = '⏹ Stop'; btn.classList.add('playing'); startPlay(); }
    else { btn.textContent = '▶ Start'; btn.classList.remove('playing'); stopPlay(); }
}

function tapTempo() {
    const now = Date.now();
    tapTimes.push(now);
    if (tapTimes.length > 5) tapTimes.shift();
    if (tapTimes.length >= 2) {
        const diffs = [];
        for (let i = 1; i < tapTimes.length; i++) diffs.push(tapTimes[i] - tapTimes[i-1]);
        const avg = diffs.reduce((a,b) => a+b, 0) / diffs.length;
        const bpm = Math.round(60000 / avg);
        document.getElementById('bpm').value = Math.min(300, Math.max(30, bpm));
        updateBPM();
        document.getElementById('tap-info').textContent = `Detected: ${bpm} BPM`;
    }
    setTimeout(() => { if (Date.now() - tapTimes[tapTimes.length-1] > 3000) tapTimes = []; }, 3000);
}

document.addEventListener('DOMContentLoaded', updateBeats);
