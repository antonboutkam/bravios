function fill(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function ellipse(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, width, height, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawHauntedTile(ctx, id, x, y, size, top, variant) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 32, size / 32);
  const platform = id === 12;
  const height = platform ? 13 : 32;
  const stained = ['#5e3b45', '#654049', '#6d434b', '#634251'][(variant ?? 0) % 4];
  fill(ctx, '#332337', 0, 0, 32, height);
  for (let row = 0; row < height; row += 16) {
    fill(ctx, stained, 0, row + 1, 32, platform ? 10 : 13);
    fill(ctx, '#997069', 0, row + 1, 32, 1);
    fill(ctx, '#482d3e', 5 + row / 4, row + 6, 12, 1);
    fill(ctx, '#825757', 14 - row / 4, row + 9, 15, 1);
    if (id === 2) {
      fill(ctx, '#4c3341', 4, row + 1, 4, 13);
      fill(ctx, '#4c3341', 24, row + 1, 4, 13);
    }
    fill(ctx, '#c69b81', 3, row + 4, 2, 2);
    fill(ctx, '#c69b81', 27, row + 4, 2, 2);
  }
  if (top || platform) fill(ctx, '#b38779', 0, 0, 32, 2);
  if (platform) {
    fill(ctx, '#533644', 3, height, 5, 7);
    fill(ctx, '#533644', 24, height, 5, 7);
  }
  ctx.restore();
}

function drawGhost(ctx, phase, time) {
  const shy = phase === 'watched';
  const chasing = phase === 'chase';
  const wave = shy ? 0 : Math.sin(time * Math.PI * 2 / .8) * 1.2;
  const body = ctx.createLinearGradient(0, 2, 5, 28);
  body.addColorStop(0, '#fbf8ff'); body.addColorStop(.55, '#d9d5ff'); body.addColorStop(1, '#9c98e9');
  ctx.fillStyle = body; ctx.strokeStyle = '#7264b3'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(2, 23); ctx.quadraticCurveTo(5, 21, 5, 16);
  ctx.bezierCurveTo(4, 7, 8, 2, 16, 2); ctx.bezierCurveTo(24, 2, 27, 7, 27, 15);
  ctx.bezierCurveTo(28, 23, 25, 27, 19, 26);
  ctx.quadraticCurveTo(16, 29, 12, 26 + wave);
  ctx.quadraticCurveTo(7, 29 + wave, 2, 25); ctx.quadraticCurveTo(0, 24, 2, 23);
  ctx.fill(); ctx.stroke();
  ellipse(ctx, '#f7f2ff', 11, 7, 3, 1.4);
  if (shy) {
    ellipse(ctx, '#edacd0', 12, 17, 2, 1.3); ellipse(ctx, '#edacd0', 25, 17, 1.5, 1.3);
    ellipse(ctx, '#77689e', 15, 13, 2.4, 1); ellipse(ctx, '#77689e', 22, 13, 2.1, 1);
    ellipse(ctx, '#f6ecff', 14, 15, 3, 2); ellipse(ctx, '#f6ecff', 23, 15, 2.8, 2);
  } else {
    ellipse(ctx, '#402e5f', 16, 12, 1.7, 2.6); ellipse(ctx, '#402e5f', 23, 12, 1.5, 2.5);
    ellipse(ctx, '#fff7ff', 16.5, 11, .55, .7); ellipse(ctx, '#fff7ff', 23.5, 11, .55, .7);
    ellipse(ctx, '#715182', 22, 18, chasing ? 2.6 : 1.5, chasing ? 2.7 : 1);
    ellipse(ctx, '#efbdda', 13, 16, 2, 1.2);
    ellipse(ctx, '#efebff', chasing ? 5 : 8, 17 + wave, 3, 1.7);
  }
}

function bone(ctx, points, color = '#f5e7c8', width = 2.1) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = '#413043'; ctx.lineWidth = width + 1.4; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

function drawSkeleton(ctx, phase, time) {
  const running = phase === 'chase';
  const stride = running ? Math.sin(time * Math.PI * 2 / .8) * 7 : 0;
  const lean = running ? 2 : 0;
  bone(ctx, [[13, 21], [13 + stride * .45, 25], [16 + stride, 29], [19 + stride, 29]], '#b7a3a6');
  bone(ctx, [[15, 13], [17 - stride * .5, 18], [20 - stride, 16]], '#b7a3a6');
  bone(ctx, [[11, 21], [10 - stride * .45, 25], [9 - stride, 29], [12 - stride, 29]]);
  bone(ctx, [[14 + lean, 11], [13, 18], [12, 22]], '#efe0be', 3.5);
  bone(ctx, [[10, 15], [13, 16], [16, 15]], '#fff0d2', 1.6);
  bone(ctx, [[10, 18], [13, 19], [15, 18]], '#fff0d2', 1.6);
  bone(ctx, [[9, 21], [11, 23], [15, 22]], '#f5e7c8', 1.8);
  bone(ctx, [[11, 13], [9 + stride * .48, 18], [11 + stride, running ? 15 : 21]]);
  ctx.save(); ctx.translate(lean, 0);
  ellipse(ctx, '#4a3348', 15, 7, 8, 7);
  ellipse(ctx, '#fff0d1', 15, 6.5, 7.2, 6.2);
  fill(ctx, '#e5cda9', 12, 10, 8, 3.5);
  ellipse(ctx, '#483249', 15, 6.6, 2, 2); ellipse(ctx, '#483249', 20, 6.6, 1.4, 1.6);
  fill(ctx, '#795869', 18, 9, 1, 1.2);
  fill(ctx, '#9a7680', 15, 11.5, 1, 2); fill(ctx, '#9a7680', 18, 11.5, 1, 2);
  ctx.restore();
}

export function drawHauntedEnemy(ctx, enemy, time, facing) {
  ctx.save(); ctx.translate(enemy.x + (facing < 0 ? enemy.w : 0), enemy.y);
  ctx.scale(facing * enemy.w / 28, enemy.h / 30);
  if (enemy.kind === 'ghost') drawGhost(ctx, enemy.phase, time);
  else drawSkeleton(ctx, enemy.phase, time);
  ctx.restore();
}
