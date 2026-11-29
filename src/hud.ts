// HUD (DOM) とミニマップ
import type { Kart } from './kart';
import type { Track } from './track';
import { ITEM_ICON } from './items';
import { placePhotoUrl, type PlaceInfo } from './places';
import { t, isJa } from './i18n';

const $ = (id: string) => document.getElementById(id)!;
/** 経由地の紹介の看板を出しておく時間 (s) */
const PLACE_SEC = 4.5;
/**
 * 次の経由地が近いとき、今の看板を少なくともこれだけ見せてから入れ替える (s)。
 * 呉のコースは経由地が詰まっている所があり (めがね橋 → 入船山記念館は 50m、
 * てつのくじら館 → 大和ミュージアムは 100m)、すぐ入れ替えると前の看板を読めない
 */
const PLACE_MIN = 3;
/** 入れ替えるときに、引っ込めてから次を出すまでの間 (s)。CSS の transition と同じ長さ */
const PLACE_GAP = 0.45;

// タイトル画面のコース図。走行線と経由地名、スタート / ゴール地点と進行方向を描く。
// canvas は実ピクセルを 2 倍で持ち、以下は論理座標 (CSS ピクセル) で描く。
export function drawCourseMap(canvas: HTMLCanvasElement, track: Track) {
  const c = canvas.getContext('2d')!;
  const W = canvas.width / 2, H = canvas.height / 2;
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, W, H);

  let xMin = Infinity, xMax = -Infinity, zMin = Infinity, zMax = -Infinity;
  for (let i = 0; i < track.n; i++) {
    xMin = Math.min(xMin, track.px[i]); xMax = Math.max(xMax, track.px[i]);
    zMin = Math.min(zMin, track.pz[i]); zMax = Math.max(zMax, track.pz[i]);
  }
  const padX = 56, padY = 24;   // 地点名を外側に置くぶん左右を広めにとる
  const scale = Math.min((W - padX * 2) / (xMax - xMin), (H - padY * 2) / (zMax - zMin));
  const ox = (W - (xMax - xMin) * scale) / 2 - xMin * scale;
  const oz = (H - (zMax - zMin) * scale) / 2 - zMin * scale;
  const toMap = (x: number, z: number): [number, number] => [x * scale + ox, z * scale + oz];
  // ラベルを外向きに逃がすための重心
  let cx = 0, cz = 0;
  for (let i = 0; i < track.n; i++) { cx += track.px[i]; cz += track.pz[i]; }
  cx /= track.n; cz /= track.n;

  const stroke = (from: number, to: number, width: number, color: string) => {
    c.lineWidth = width; c.strokeStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    for (let i = from; i <= to; i += 2) {
      const p = toMap(track.px[i % track.n], track.pz[i % track.n]);
      i === from ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]);
    }
    c.stroke();
  };
  const end = track.open ? track.n - 1 : track.n;    // 一本道は閉じない
  stroke(0, end, 9, 'rgba(0,0,0,.45)');              // 縁取り
  stroke(0, end, 5, 'rgba(255,255,255,.92)');        // 走行線
  // 高架区間 (course.json の elevated) だけ色を変える
  for (let i = 0; i < track.n; i++) {
    if (track.elev[i] <= 1) continue;
    let j = i; while (j + 1 < track.n && track.elev[j + 1] > 1) j++;
    stroke(i, j, 5, '#5aa0ff');
    i = j;
  }

  // 進行方向の矢印
  c.fillStyle = '#ffd83d';
  for (let k = 0; k < 4; k++) {
    const i = Math.floor((k + 0.5) / 4 * track.n);
    const p = toMap(track.px[i], track.pz[i]);
    const a = Math.atan2(track.tz[i], track.tx[i]);
    c.save(); c.translate(p[0], p[1]); c.rotate(a);
    c.beginPath(); c.moveTo(7, 0); c.lineTo(-4, 4.5); c.lineTo(-4, -4.5); c.closePath(); c.fill();
    c.restore();
  }

  // 経由地
  c.font = 'bold 11px "Hiragino Sans", "Noto Sans JP", sans-serif';
  c.textBaseline = 'middle';
  for (const l of track.labels) {
    const p = toMap(track.px[l.idx], track.pz[l.idx]);
    let dx = track.px[l.idx] - cx, dz = track.pz[l.idx] - cz;
    const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    let tx = p[0] + dx * 13;
    const ty = Math.max(9, Math.min(H - 9, p[1] + dz * 13));
    c.beginPath(); c.arc(p[0], p[1], 3, 0, Math.PI * 2);
    c.fillStyle = '#fff'; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
    const align = dx > 0.25 ? 'left' : dx < -0.25 ? 'right' : 'center';
    c.textAlign = align;
    // 画面外へはみ出さないよう左右に寄せ戻す
    const tw = c.measureText(l.name).width;
    const x0 = align === 'left' ? tx : align === 'right' ? tx - tw : tx - tw / 2;
    tx += Math.max(0, 3 - x0) - Math.max(0, x0 + tw - (W - 3));
    c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.75)';
    c.strokeText(l.short, tx, ty);
    c.fillStyle = '#ffd83d';
    c.fillText(l.short, tx, ty);
  }

  // スタート地点 (と、一本道ならゴール地点)
  const marker = (i: number, color: string, letter: string) => {
    const p = toMap(track.px[i], track.pz[i]);
    c.beginPath(); c.arc(p[0], p[1], 7, 0, Math.PI * 2);
    c.fillStyle = color; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke();
    c.font = 'bold 9px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
    c.fillText(letter, p[0], p[1] + 0.5);
  };
  marker(0, '#ff4b4b', 'S');
  if (track.open) marker(track.n - 1, '#2b8a3e', 'G');
}

export class Hud {
  private lapNum = $('lapNum');
  private lapTotal = $('lapTotal');
  private timer = $('timer');
  private pos = $('pos');
  private item = $('item');
  private speed = $('speed');
  private coins = $('coins');
  private landmark = $('landmark');
  private center = $('center');
  private wrong = $('wrong');
  private mm = $('minimap') as HTMLCanvasElement;
  private mctx = this.mm.getContext('2d')!;
  /** スマホでは CSS (pointer: coarse) でミニマップを隠しているので、描画も省く */
  private mmHidden = getComputedStyle(this.mm).display === 'none';
  private mapPts: [number, number][] = [];
  private mapScale = 1; private mapOx = 0; private mapOz = 0;
  private landmarkTimer = 0;
  private centerTimer = 0;
  /** 経由地の紹介の看板 (写真付きのカード) */
  private placeCard = $('placeCard');
  private placePhoto = $('placePhoto') as HTMLImageElement;
  private placeTimer = 0;
  /** 今の看板を出してからの時間 (s) */
  private placeAge = 0;
  /** 今の看板の後に出す看板 (1 つだけ持つ) と、引っ込めてからの残りの間 */
  private placeNext: { name: string; sub: string; p: PlaceInfo } | null = null;
  private placeGap = 0;
  private rouletteIcons = ['💨', '🛢️', '🏀', '🛡️'];

  /** 一本道のときだけ使う「ゴールまで」の表示 */
  private remain: HTMLElement | null = null;
  private readonly open: boolean;

  constructor(track: Track, laps: number) {
    this.open = track.open;
    this.lapTotal.textContent = String(laps);
    if (this.open) {
      // 周回しないので「LAP n/m」ではなくゴールまでの距離を出す
      const box = $('lap');
      box.innerHTML = `${t('hud.toGoal')} <span id="remainKm">0.00</span><small> km</small>`;
      this.remain = $('remainKm');
    }
    let xMin = Infinity, xMax = -Infinity, zMin = Infinity, zMax = -Infinity;
    for (let i = 0; i < track.n; i++) { xMin = Math.min(xMin, track.px[i]); xMax = Math.max(xMax, track.px[i]); zMin = Math.min(zMin, track.pz[i]); zMax = Math.max(zMax, track.pz[i]); }
    const pad = 14;
    this.mapScale = Math.min((this.mm.width - pad * 2) / (xMax - xMin), (this.mm.height - pad * 2) / (zMax - zMin));
    this.mapOx = (this.mm.width - (xMax - xMin) * this.mapScale) / 2 - xMin * this.mapScale;
    this.mapOz = (this.mm.height - (zMax - zMin) * this.mapScale) / 2 - zMin * this.mapScale;
    for (let i = 0; i < track.n; i += 3) this.mapPts.push(this.toMap(track.px[i], track.pz[i]));
  }

  private toMap(x: number, z: number): [number, number] { return [x * this.mapScale + this.mapOx, z * this.mapScale + this.mapOz]; }

  showLandmark(name: string) { this.landmark.textContent = name; this.landmark.style.opacity = '1'; this.landmarkTimer = 2.2; }
  /**
   * 経由地の紹介の看板を出す (PLACE_SEC 秒)。name は選んだ言語の地名、sub はもう一方の言語。
   * 写真の撮影者とライセンスを下に小さく添える (CC BY / BY-SA の表示義務)。
   * 別の看板が出ていれば、それを PLACE_MIN 秒は見せてから引っ込めて入れ替える (update)
   */
  showPlace(name: string, sub: string, p: PlaceInfo) {
    if (this.placeTimer > 0 || this.placeNext) { this.placeNext = { name, sub, p }; return; }
    this.fillPlace(name, sub, p);
  }
  private fillPlace(name: string, sub: string, p: PlaceInfo) {
    this.placePhoto.src = placePhotoUrl(p);
    $('placeName').textContent = name;
    $('placeSub').textContent = sub;
    $('placeText').textContent = isJa ? p.ja : p.en;
    $('placeCredit').textContent = p.credit
      ? `${t('place.photo')}: ${p.credit.by} / ${p.credit.license} (Wikimedia Commons)`
      : t('place.gameView');
    this.placeCard.classList.add('show');
    this.placeTimer = PLACE_SEC;
    this.placeAge = 0;
  }
  showCenter(text: string, dur = 1, color = '#ffd83d') { this.center.textContent = text; this.center.style.color = color; this.center.style.opacity = '1'; this.centerTimer = dur; }

  update(dt: number, player: Kart, karts: Kart[], raceTime: number, track: Track, labels: { idx: number; short: string }[]) {
    if (this.remain) this.remain.textContent = (Math.max(0, track.length - player.s) / 1000).toFixed(2);
    else this.lapNum.textContent = String(Math.max(1, Math.min(player.lap, Number(this.lapTotal.textContent))));
    const t = Math.max(0, raceTime);
    const m = Math.floor(t / 60), s = t - m * 60;
    this.timer.textContent = `${m}:${s.toFixed(2).padStart(5, '0')}`;
    const r = player.rank;
    const suffix = r === 1 ? 'st' : r === 2 ? 'nd' : r === 3 ? 'rd' : 'th';
    this.pos.innerHTML = `${r}<small>${suffix}</small>`;
    this.pos.style.color = r === 1 ? '#ffd83d' : r <= 3 ? '#fff' : '#cfd8e3';
    this.speed.innerHTML = `${Math.round(Math.abs(player.speed) * 3.6)}<small> km/h</small>`;
    this.coins.textContent = `🪙 ${player.coins}`;
    if (player.itemRoulette > 0) this.item.textContent = this.rouletteIcons[Math.floor(performance.now() / 90) % 4];
    else this.item.textContent = player.item ? ITEM_ICON[player.item] : '';
    this.item.style.borderColor = player.item ? '#ffd83d' : '#fff';
    if (this.landmarkTimer > 0) { this.landmarkTimer -= dt; if (this.landmarkTimer <= 0) this.landmark.style.opacity = '0'; }
    if (this.centerTimer > 0) { this.centerTimer -= dt; if (this.centerTimer <= 0) this.center.style.opacity = '0'; }
    if (this.placeTimer > 0) {
      this.placeTimer -= dt; this.placeAge += dt;
      // 次の看板が待っていれば、今の看板は PLACE_MIN 秒見せたところで引っ込める
      if (this.placeNext && this.placeAge >= PLACE_MIN) this.placeTimer = 0;
      if (this.placeTimer <= 0) { this.placeCard.classList.remove('show'); this.placeGap = PLACE_GAP; }
    } else if (this.placeNext) {
      // 引っ込めきってから次を出す (中身が滑り出す途中で変わらないように)
      this.placeGap -= dt;
      if (this.placeGap <= 0) { const q = this.placeNext; this.placeNext = null; this.fillPlace(q.name, q.sub, q.p); }
    }
    this.wrong.style.display = player.wrongWayTime > 1.2 ? 'block' : 'none';
    // ミニマップ
    if (this.mmHidden) return;
    const c = this.mctx;
    c.clearRect(0, 0, this.mm.width, this.mm.height);
    c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineJoin = 'round';
    c.beginPath();
    this.mapPts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    if (!this.open) c.closePath();
    c.stroke();
    if (this.open) {
      // ゴール地点
      const gp = this.toMap(track.px[track.n - 1], track.pz[track.n - 1]);
      c.beginPath(); c.arc(gp[0], gp[1], 4, 0, Math.PI * 2);
      c.fillStyle = '#2b8a3e'; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke();
    }
    c.fillStyle = '#ffd83d'; c.font = '9px sans-serif'; c.textAlign = 'center';
    for (const l of labels) { const p = this.toMap(track.px[l.idx], track.pz[l.idx]); c.fillText(l.short, p[0], p[1] - 6); }
    for (const k of karts) {
      const p = this.toMap(k.x, k.z);
      c.beginPath(); c.arc(p[0], p[1], k.def.isPlayer ? 6 : 4, 0, Math.PI * 2);
      c.fillStyle = '#' + k.def.color.toString(16).padStart(6, '0'); c.fill();
      c.lineWidth = k.def.isPlayer ? 2.5 : 1; c.strokeStyle = k.def.isPlayer ? '#fff' : 'rgba(0,0,0,0.6)'; c.stroke();
    }
  }
}
