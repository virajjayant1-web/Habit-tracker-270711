// 3D‑style liquid glass clock (canvas based)
const canvas = document.getElementById('clockCanvas');
if (!canvas) throw new Error('Clock canvas not found');
const ctx = canvas.getContext('2d');
const radius = canvas.width / 2;
ctx.translate(radius, radius); // move origin to center
const outerRadius = radius * 0.90;

function drawFace() {
  ctx.beginPath();
  ctx.arc(0, 0, outerRadius, 0, 2 * Math.PI);
  // glass‑morphism fill
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = outerRadius * 0.02;
  ctx.stroke();
}

function drawNumbers() {
  ctx.font = `${outerRadius * 0.15}px sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb400';
  for (let num = 1; num <= 12; num++) {
    const ang = (num * Math.PI) / 6;
    ctx.rotate(ang);
    ctx.translate(0, -outerRadius * 0.85);
    ctx.rotate(-ang);
    ctx.fillText(num.toString(), 0, 0);
    ctx.rotate(ang);
    ctx.translate(0, outerRadius * 0.85);
    ctx.rotate(-ang);
  }
}

function drawHand(pos, length, width, color) {
  ctx.beginPath();
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.moveTo(0, 0);
  ctx.rotate(pos);
  ctx.lineTo(0, -length);
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.rotate(-pos);
}

function drawTime() {
  const now = new Date();
  const sec = now.getSeconds();
  const min = now.getMinutes();
  const hr = now.getHours() % 12;
  // Angles
  const secAngle = (sec * Math.PI) / 30;
  const minAngle = ((min + sec / 60) * Math.PI) / 30;
  const hrAngle = ((hr + min / 60) * Math.PI) / 6;
  // Hour hand
  drawHand(hrAngle, outerRadius * 0.5, outerRadius * 0.07, '#ffb400');
  // Minute hand
  drawHand(minAngle, outerRadius * 0.7, outerRadius * 0.07, '#e0e0e0');
  // Second hand
  drawHand(secAngle, outerRadius * 0.85, outerRadius * 0.02, '#ff4444');
}

function renderClock() {
  ctx.clearRect(-radius, -radius, canvas.width, canvas.height);
  drawFace();
  drawNumbers();
  drawTime();
  requestAnimationFrame(renderClock);
}

renderClock();