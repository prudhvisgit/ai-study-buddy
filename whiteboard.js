let canvas, ctx;
let isDrawing = false;
let tool = 'pen';
let color = '#1e3a5f';
let brushSize = 4;
let undoStack = [];
let redoStack = [];
let lastX = 0, lastY = 0;
let arrowStart = null;

function initWhiteboard() {
    canvas = document.getElementById('whiteboard');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseup', onUp);
    canvas.addEventListener('mouseleave', onUp);

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
}

function resizeCanvas() {
    if (!canvas) return;
    const container = canvas.parentElement;
    const w = container.clientWidth;
    const h = Math.max(420, window.innerHeight * 0.45);

    const snapshot = ctx ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;

    canvas.width = w;
    canvas.height = h;

    if (snapshot) {
        ctx.putImageData(snapshot, 0, 0);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (snapshot) ctx.putImageData(snapshot, 0, 0);
}

function saveState() {
    if (!ctx) return;
    undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (undoStack.length > 40) undoStack.shift(); 
    redoStack = []; 
}

function undoWb() {
    if (!undoStack.length || !ctx) return;
    redoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    ctx.putImageData(undoStack.pop(), 0, 0);
}

function redoWb() {
    if (!redoStack.length || !ctx) return;
    undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    ctx.putImageData(redoStack.pop(), 0, 0);
}
function setWbTool(t) {
    tool = t;
    document.querySelectorAll('.wb-btn[id^="tool-"]').forEach(b => b.classList.remove('active'));
    const btn = document.getElementById('tool-' + t);
    if (btn) btn.classList.add('active');
    canvas.style.cursor = t === 'eraser' ? 'cell' : t === 'arrow' ? 'crosshair' : 'crosshair';
}

function setWbColor(c) {
    color = c;
    document.querySelectorAll('.wb-color').forEach(b => b.classList.remove('active'));
    const match = [...document.querySelectorAll('.wb-color')].find(b => b.style.background === c || b.style.backgroundColor === c);
    if (match) match.classList.add('active');
    const cc = document.getElementById('wb-custom-color');
    if (cc) cc.value = c;
}

function updateSize(val) {
    brushSize = parseInt(val);
    const label = document.getElementById('wb-size-val');
    if (label) label.textContent = val + 'px';
}

function clearWb() {
    if (!ctx) return;
    if (!confirm('Clear the whiteboard?')) return;
    saveState();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function downloadWb() {
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'study-whiteboard.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}
function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
    };
}

function applyToolStyle() {
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = tool === 'eraser' ? 'rgba(0,0,0,1)' : color;
    ctx.fillStyle = color;

    if (tool === 'marker') {
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = brushSize * 3;
    } else if (tool === 'eraser') {
        ctx.globalAlpha = 1;
        ctx.lineWidth = brushSize * 3;
    } else {
        ctx.globalAlpha = 1;
        ctx.lineWidth = brushSize;
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
}

function onDown(e) {
    const pos = getPos(e);
    isDrawing = true;
    lastX = pos.x;
    lastY = pos.y;
    saveState();

    if (tool === 'arrow') {
        arrowStart = { x: pos.x, y: pos.y };
        return;
    }

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    applyToolStyle();
}

function onMove(e) {
    if (!isDrawing) return;
    const pos = getPos(e);

    if (tool === 'arrow') {
        if (undoStack.length) {
            ctx.putImageData(undoStack[undoStack.length - 1], 0, 0);
        }
        drawArrow(arrowStart.x, arrowStart.y, pos.x, pos.y);
        return;
    }

    applyToolStyle();
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    lastX = pos.x;
    lastY = pos.y;
}

function onUp(e) {
    if (!isDrawing) return;
    isDrawing = false;

    if (tool === 'arrow' && arrowStart) {
        const pos = getPos(e);
        drawArrow(arrowStart.x, arrowStart.y, pos.x, pos.y);
        arrowStart = null;
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}

function getTouchPos(e) {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0] || e.changedTouches[0];
    return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
}

function onTouchStart(e) {
    e.preventDefault();
    const pos = getTouchPos(e);
    onDown({ clientX: pos.x + canvas.getBoundingClientRect().left, clientY: pos.y + canvas.getBoundingClientRect().top });
}
function onTouchMove(e) {
    e.preventDefault();
    const pos = getTouchPos(e);
    onMove({ clientX: pos.x + canvas.getBoundingClientRect().left, clientY: pos.y + canvas.getBoundingClientRect().top });
}
function onTouchEnd(e) {
    e.preventDefault();
    const pos = getTouchPos(e);
    onUp({ clientX: pos.x + canvas.getBoundingClientRect().left, clientY: pos.y + canvas.getBoundingClientRect().top });
}

function drawArrow(x1, y1, x2, y2) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';

    const headLen = Math.max(12, brushSize * 3);
    const angle = Math.atan2(y2 - y1, x2 - x1);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(
        x2 - headLen * Math.cos(angle - Math.PI / 6),
        y2 - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
        x2 - headLen * Math.cos(angle + Math.PI / 6),
        y2 - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
}

document.addEventListener('keydown', e => {
    if (!canvas) return;
    if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undoWb(); }
    if (e.ctrlKey && e.key === 'y') { e.preventDefault(); redoWb(); }
    if (e.key === 'p') setWbTool('pen');
    if (e.key === 'm') setWbTool('marker');
    if (e.key === 'e') setWbTool('eraser');
    if (e.key === 'a') setWbTool('arrow');
});
