// 経由地の紹介の看板。地点を通るとき、写真と短い紹介文を載せたカードを画面に出す (hud.ts の showPlace)。
//
// 写真は Wikimedia Commons の自由ライセンスのもの (撮影者とライセンスはカードの下と DATA_LICENSE.md に記す)。
// Commons に町や道そのものの写真が無い警固屋だけはゲーム画面で代えている。どれも 800x450 (16:9) に
// 切り抜いて縮めた JPEG で、public/photos/ に置く。キーは data/course.json の経由地の name (日本語)。
// 呉駅 (スタート) と音戸 (ゴール) は通る時ではなく、発走前の演出とゴールの時に出す (main.ts)。
import { assetUrl } from './geo';

export interface PlaceInfo {
  /** public/photos/ の中のファイル名 */
  photo: string;
  /** 紹介文 (日本語・英語) */
  ja: string;
  en: string;
  /** 写真の撮影者とライセンス。null はゲーム画面 */
  credit: { by: string; license: string } | null;
}

export const PLACES: Record<string, PlaceInfo> = {
  '呉駅': {
    photo: 'station.jpg',
    ja: 'JR 呉線の駅。レースは駅前のバスターミナルから始まり、今西通りを北東へ向かう。',
    en: 'A station on the JR Kure Line. The race starts at the bus terminal in front of the station and heads north-east up Imanishi-dori.',
    credit: { by: 'Tokumeigakarinoaoshima', license: 'CC0' },
  },
  '国道31号': {
    photo: 'route31.jpg',
    ja: '国道31号の三条通り。この先の跨線橋で JR 呉線を越えて、てつのくじら館のほうへ南へ下る。',
    en: 'Route 31, here called Sanjo-dori. Just ahead it crosses the JR Kure Line on an overpass, then the course drops south toward the JMSDF Kure Museum.',
    credit: { by: 'Puchi-masashi', license: 'CC BY-SA 3.0' },
  },
  'てつのくじら館': {
    photo: 'kujira.jpg',
    ja: '海上自衛隊呉史料館。陸に据えられた潜水艦「あきしお」（全長 76m）が目印で、道の向かいは大和ミュージアム。',
    en: 'The JMSDF Kure Museum, easy to spot by the 76 m submarine Akishio sitting on dry land. The Yamato Museum is just across the road.',
    credit: { by: 'Evelyn-rose', license: 'CC0' },
  },
  '大和ミュージアム': {
    photo: 'yamato.jpg',
    ja: '呉市海事歴史科学館。てつのくじら館の向かいに建つ。コースはここから北へ上がり、蔵本通りへ向かう。',
    en: 'The Kure Maritime Museum, facing the JMSDF Kure Museum across the road. From here the course heads north toward Kuramoto-dori.',
    credit: { by: 'At by At', license: 'CC BY-SA 3.0' },
  },
  '蔵本通り': {
    photo: 'kuramoto.jpg',
    ja: '堺川沿いの通り。南西の端から川に沿って北東へ 1.1km 走り、呉市役所の前に出る。',
    en: 'A street along the Sakai River. The course follows it north-east for 1.1 km, from its south-west end to Kure City Hall.',
    credit: { by: 'Asturio Cantabrio', license: 'CC BY-SA 4.0' },
  },
  '呉市役所': {
    photo: 'cityhall.jpg',
    ja: '蔵本通りの北東の端に建つ呉市の市役所。この先で向きを変え、呉本通りを南西へ下る。',
    en: 'Kure City Hall, at the north-east end of Kuramoto-dori. Beyond it the course turns around and heads south-west down Kure Hondori.',
    credit: { by: 'Taisyo', license: 'CC BY 3.0' },
  },
  '呉本通り': {
    photo: 'hondori.jpg',
    ja: '国道185号の通り。南西へ 0.9km 下ると、めがね橋の交差点に出る。',
    en: 'Kure Hondori is Route 185 here. The course runs 0.9 km south-west along it to the Megane-bashi junction.',
    credit: { by: 'OS6', license: 'CC BY-SA 3.0' },
  },
  'めがね橋': {
    photo: 'megane.jpg',
    ja: '本通りの南西の端の交差点。道は JR 呉線の下をくぐり、ここから国道487号に入る。',
    en: 'The junction at the south-west end of Hondori, where the road passes under the JR Kure Line and the course joins Route 487.',
    credit: { by: 'warabi hatogaya', license: 'CC BY 3.0' },
  },
  '入船山記念館': {
    photo: 'irifune.jpg',
    ja: '旧呉鎮守府の司令長官の洋館（1906 年）を残した記念館。コースは国道487号で入船山公園の西側を南へ、宮原まで下る。',
    en: 'A memorial hall preserving the 1906 Western-style building of the commander-in-chief of the former Kure Naval District. The course runs south on Route 487 past Irifuneyama Park, down to Miyahara.',
    credit: { by: 'Wei-Te Wong', license: 'CC BY-SA 2.0' },
  },
  '宮原': {
    photo: 'miyahara.jpg',
    ja: '国道487号を離れて造船所沿いの道に入る所。ジャパン マリンユナイテッドと IHI の造船所のクレーンとドックが並ぶ。',
    en: 'Here the course leaves Route 487 for the road along the Japan Marine United and IHI shipyards, lined with cranes and dry docks.',
    credit: { by: 'Evelyn-rose', license: 'CC0' },
  },
  'アレイからすこじま': {
    photo: 'alley.jpg',
    ja: '海辺の公園。目の前の岸壁に海上自衛隊の潜水艦や護衛艦が並び、旧海軍のれんが倉庫も残る。',
    en: 'A waterfront park. JMSDF submarines and destroyers are moored right in front of it, and old Imperial Navy brick warehouses still stand nearby.',
    credit: { by: 'メルビル', license: 'CC BY-SA 4.0' },
  },
  '警固屋': {
    photo: 'keigoya.jpg',
    ja: '湾沿いを南へ下ってきた国道487号の町。この先で二重の螺旋を上り、音戸大橋へ向かう。',
    en: 'Route 487 reaches Keigoya after following the bay south. Ahead, a double spiral climbs up to the Ondo Bridge.',
    credit: null,
  },
  '音戸大橋': {
    photo: 'ondobridge.jpg',
    ja: '音戸の瀬戸に架かる朱色のアーチ橋。船を通すため桁が高く、両岸とも螺旋で上り下りする。',
    en: 'The vermilion arch bridge over the Ondo Strait. Its deck sits high to let ships pass, so on both banks the road spirals up and down to it.',
    credit: { by: 'Taisyo', license: 'CC BY 3.0' },
  },
  '音戸 (ゴール)': {
    photo: 'ondo.jpg',
    ja: '本州と倉橋島の間の幅 90m の海峡、音戸の瀬戸を渡った倉橋島側の町。螺旋を下りきった所がゴール。',
    en: 'The town on the Kurahashi Island side of the Ondo Strait, a channel just 90 m wide between Honshu and the island. The race ends at the foot of the spiral.',
    credit: { by: 'Yamaguchi Yoshiaki', license: 'CC BY-SA 2.0' },
  },
};

export function placePhotoUrl(p: PlaceInfo): string {
  return assetUrl(`photos/${p.photo}`);
}

/** 写真を先に読んでおく (地点を通ったときに、カードの写真が空のまま出ないように) */
export function preloadPlacePhotos(): void {
  for (const p of Object.values(PLACES)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = placePhotoUrl(p);
  }
}
