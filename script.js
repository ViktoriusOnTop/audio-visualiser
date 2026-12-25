const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

file.onchange = () => {
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
};

let audioCtx;
let analyzer;
let data;

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 512;
        data = new Uint8Array(analyzer.frequencyBinCount);

        draw();
    }

    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
};

function draw() {
    analyzer.getByteTimeDomainData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    drawWave(cx, cy, 150, 1.3, "#c10e65", "#3b7a16");
    drawWave(cx, cy, 130, 1.0, "#3b82f6", "#1d4ed8");
    drawWave(cx, cy, 110, 0.8, "#f43f5e", "#be123c");
    drawWave(cx, cy, 80, 0.5, "#255de1", "#0b183a");

    requestAnimationFrame(draw);
}

function drawWave(cx, cy, baseRadius, multiplier, fillColor, strokeColor) {
    ctx.beginPath();

    for (let i = 0; i < data.length; i++) {
        const height = (data[i] - 128) * multiplier;
        const angle = (i / data.length) * Math.PI * 2;

        const x = cx + Math.cos(angle) * (baseRadius + height);
        const y = cy + Math.sin(angle) * (baseRadius + height);

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
}