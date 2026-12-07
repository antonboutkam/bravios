import { padGreen, padWarning } from './game.mjs';

export function drawRaviField(ctx, game, visible, reducedMotion) {
  const { pads, poles, arms, emitters, beams } = game.ravi;
  ctx.save();
  for (const pad of pads) {
    if (!visible(pad)) continue;
    const center = pad.x + pad.w / 2, floor = pad.y + pad.h;
    const green = padGreen(pad, game.time), warning = padWarning(pad, game.time);
    ctx.beginPath();
    if (green) {
      ctx.arc(center, floor - pad.h / 2, pad.h / 2, 0, 2 * Math.PI);
    } else {
      ctx.ellipse(center, floor, pad.w / 2, pad.h, 0, Math.PI, 2 * Math.PI);
    }
    ctx.closePath();
    ctx.fillStyle = green ? '#218544' : '#d74258';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = warning ? '#fff0a0' : green ? '#10452a' : '#772434';
    ctx.stroke();
    ctx.fillStyle = '#fff9e9';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(green ? '✦' : '×', center, floor - pad.h / 2 + 4);
  }
  for (const pole of poles) {
    ctx.fillStyle = '#33283b';
    ctx.fillRect(pole.x - 6, pole.y - 61, 12, 65);
    ctx.fillStyle = '#d6a56d';
    ctx.fillRect(pole.x - 2, pole.y - 61, 4, 66);
    ctx.beginPath(); ctx.arc(pole.x, pole.y - 62, 7, 0, 2 * Math.PI); ctx.fill();
  }
  for (const arm of arms) {
    ctx.fillStyle = arm.high ? (arm.front ? '#38a4b2' : '#297d91') : (arm.front ? '#d87942' : '#af5b36');
    ctx.fillRect(arm.x, arm.y, arm.w, arm.h);
    ctx.fillStyle = arm.high ? '#bdf9ec' : '#ffe099';
    ctx.fillRect(arm.x, arm.y, arm.w, 3);
    ctx.fillStyle = '#ffe5b0';
    ctx.fillRect(arm.end - 3, arm.y, 6, arm.h);
  }
  for (const [index, beam] of beams.entries()) {
    const track = emitters[index];
    ctx.fillStyle = '#4f325c';
    ctx.fillRect(track.left, track.y - 14, track.right - track.left, 4);
    if (!visible(beam)) continue;
    ctx.fillStyle = '#9849b98a';
    ctx.fillRect(beam.x - 4, beam.y, beam.w + 8, beam.h);
    ctx.fillStyle = '#ec5bcb';
    ctx.fillRect(beam.x, beam.y, beam.w, beam.h);
    ctx.fillStyle = '#ffe4f9';
    ctx.fillRect(beam.x + 2, beam.y, 2, beam.h);
    ctx.fillStyle = '#742353';
    ctx.fillRect(beam.x - 7, beam.y - 16, beam.w + 14, 17);
    ctx.fillStyle = reducedMotion ? '#ffbdea' : '#ffd4f2';
    ctx.fillRect(beam.x - 2, beam.y - 4, beam.w + 4, 5);
  }
  ctx.restore();
}
