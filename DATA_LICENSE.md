# データのライセンス

このリポジトリは、**コード**と**データ**で異なるライセンスが適用されます。

| 対象 | ライセンス |
| --- | --- |
| ソースコード（`src/`, `tools/`, `index.html`, 設定ファイル） | MIT（[LICENSE](LICENSE)） |
| 3D 都市データ（`public/data/`, `data/` の PLATEAU 由来のもの） | CC BY 4.0（下記） |
| OpenStreetMap 由来のデータ（`data/osm/`, `data/drawn_route.json`, `data/rail.json` の線形, `data/parks.json` と `data/water.json` の輪郭・海岸線, `data/course.json` の音戸大橋の螺旋の線形） | ODbL 1.0（下記） |
| 経由地の紹介の看板の写真（`public/photos/`） | 写真ごとに異なる（下記。CC0・CC BY・CC BY-SA。`keigoya.jpg` はゲーム画面） |

## 3D 都市データ（PLATEAU）

`public/data/` および `data/` に含まれる 3D 都市データは、以下を加工して作成したものです。

> 出典: 国土交通省「3D都市モデル（Project PLATEAU）呉市（2020年度）」
> https://www.mlit.go.jp/plateau/
> ライセンス: クリエイティブ・コモンズ 表示 4.0 国際 (CC BY 4.0)
> https://creativecommons.org/licenses/by/4.0/deed.ja

加工内容:

| ファイル | 元データ | 加工 |
| --- | --- | --- |
| `public/data/buildings.json` | 建築物モデル `bldg` (LOD1 Solid) | フットプリントと高さを抽出 |
| `public/data/roads.json` | 交通（道路）モデル `tran` (LOD1) | 道路面ポリゴンを抽出 |
| `public/data/terrain.bin`, `terrain.json` | 地形モデル `dem` (LOD1 TIN) | 5m グリッドの標高マップへリサンプル。水面を判定（呉湾・音戸の瀬戸は OSM の海岸線、二河川・堺川は OSM の水面の輪郭を併用） |
| `data/course_path.json` | 交通（道路）モデル `tran` (LOD1) | 道路面上を A* 探索して得た走行線 |
| `public/course.geojson`, `.kml`, `.gpx` | 同上 | 走行線を地図用フォーマットへ書き出し |

呉市 2020 年度の LOD2 には実写テクスチャが含まれていないため、`public/data/lod2.*` は空です（建物はすべて LOD1 で描いています）。

CC BY 4.0 は再配布・改変・商用利用を許諾しています。本リポジトリのデータを利用する場合は、上記の出典表示を継承してください。

## OpenStreetMap 由来のデータ

> © OpenStreetMap contributors
> https://www.openstreetmap.org/copyright
> ライセンス: Open Data Commons Open Database License (ODbL) 1.0

| ファイル | 使い方 |
| --- | --- |
| `data/osm/kure.json` | 道路・鉄道の取得結果（`tools/fetch_osm.mjs`） |
| `data/osm/rail_raw.json`, `parks_raw.json`, `water_raw.json` | 鉄道・公園・水面と海岸線の取得結果（`tools/fetch_rail.mjs` ほか） |
| `data/drawn_route.json` | 経由地を OSM の道路網でつないだ案内線。走行線の探索（A*）の重みにだけ使い、走行線そのものは PLATEAU の道路面の上にある |
| `data/course.json` の `stationPass` | 音戸大橋の両岸の螺旋の線形（国道487号） |
| `data/rail.json` | JR 呉線の線形 |
| `data/landmarks.json` | 潜水艦あきしおの位置と向き（船体の輪郭から算出）、第二音戸大橋の両端、宮原の造船所のクレーン・ドック・大屋根の位置 |
| `data/water.json` | 川・池の水面の輪郭と海岸線（呉湾・音戸の瀬戸の水面判定に使用） |
| `data/parks.json` | 公園の輪郭（間引き済み） |

## Unity プロジェクト由来のモデル

| ファイル | 元 |
| --- | --- |
| `public/models/yamato_museum.glb` | `Kure-Hanabi2026-2-web` の `Assets/PlateauFBX/yamato-musium0526.fbx`（PLATEAU の建物に独自のテクスチャを貼ったもの）の大和ミュージアム本体と呉中央桟橋ターミナル |

戦艦大和は独自モデル（`src/landmarks.ts` の `buildYamatoModel`、MIT）で、他所から入手した 3D モデルは配信していません。

## 経由地の紹介の看板の写真（Wikimedia Commons）

地点を通るときに出す紹介の看板（`src/places.ts`）の写真は、Wikimedia Commons の自由ライセンスの写真を使っています。看板の下にも撮影者とライセンスを出しています。

| ファイル | 地点 | 元の写真 | 撮影者 | ライセンス |
| --- | --- | --- | --- | --- |
| `public/photos/station.jpg` | 呉駅 | [JR KURE STATION.jpg](https://commons.wikimedia.org/wiki/File:JR_KURE_STATION.jpg) | Tokumeigakarinoaoshima | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/photos/route31.jpg` | 国道31号 | [国道31号 広島県呉市内 20121222 094651.jpg](https://commons.wikimedia.org/wiki/File:%E5%9B%BD%E9%81%9331%E5%8F%B7_%E5%BA%83%E5%B3%B6%E7%9C%8C%E5%91%89%E5%B8%82%E5%86%85_20121222_094651.jpg) | Puchi-masashi | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `public/photos/kujira.jpg` | てつのくじら館 | [JMSDF-Kure-Museum-1.jpg](https://commons.wikimedia.org/wiki/File:JMSDF-Kure-Museum-1.jpg) | Evelyn-rose | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/photos/yamato.jpg` | 大和ミュージアム | [Kure Yamato Museum 2013-08F.JPG](https://commons.wikimedia.org/wiki/File:Kure_Yamato_Museum_2013-08F.JPG) | At by At | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `public/photos/kuramoto.jpg` | 蔵本通り | [Kure Sakai River 2021-03 ac (1).jpg](https://commons.wikimedia.org/wiki/File:Kure_Sakai_River_2021-03_ac_%281%29.jpg)（蔵本通りが沿う堺川。左奥は呉市役所） | Asturio Cantabrio | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/cityhall.jpg` | 呉市役所 | [Kure City Hall 20200731-1.JPG](https://commons.wikimedia.org/wiki/File:Kure_City_Hall_20200731-1.JPG) | Taisyo | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `public/photos/hondori.jpg` | 呉本通り | [呉市本通 Hondori - panoramio.jpg](https://commons.wikimedia.org/wiki/File:%E5%91%89%E5%B8%82%E6%9C%AC%E9%80%9A_Hondori_-_panoramio.jpg) | OS6（Panoramio から転載） | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `public/photos/megane.jpg` | めがね橋 | [ニコニコラーメン - panoramio.jpg](https://commons.wikimedia.org/wiki/File:%E3%83%8B%E3%82%B3%E3%83%8B%E3%82%B3%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3_-_panoramio.jpg)（めがね橋の交差点。JR 呉線の桁が道の上を渡る） | warabi hatogaya（Panoramio から転載） | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `public/photos/irifune.jpg` | 入船山記念館 | [入船山紀念館 (48118220931).jpg](https://commons.wikimedia.org/wiki/File:%E5%85%A5%E8%88%B9%E5%B1%B1%E7%B4%80%E5%BF%B5%E9%A4%A8_%2848118220931%29.jpg) | Wei-Te Wong（Flickr から転載） | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| `public/photos/miyahara.jpg` | 宮原 | [Port-of-Kure-3.jpg](https://commons.wikimedia.org/wiki/File:Port-of-Kure-3.jpg) | Evelyn-rose | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/photos/alley.jpg` | アレイからすこじま | [JMSDF-Sōryū-class submarine in Kure Naval Base-3.jpg](https://commons.wikimedia.org/wiki/File:JMSDF-S%C5%8Dry%C5%AB-class_submarine_in_Kure_Naval_Base-3.jpg) | メルビル | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `public/photos/ondobridge.jpg` | 音戸大橋 | [Ondo Bridge 20130303-01.JPG](https://commons.wikimedia.org/wiki/File:Ondo_Bridge_20130303-01.JPG)（右奥は第二音戸大橋） | Taisyo | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `public/photos/ondo.jpg` | 音戸（ゴール） | [Ondo no seto 音戸の瀬戸 (2396495734).jpg](https://commons.wikimedia.org/wiki/File:Ondo_no_seto_%E9%9F%B3%E6%88%B8%E3%81%AE%E7%80%AC%E6%88%B8_%282396495734%29.jpg) | Yamaguchi Yoshiaki（Flickr から転載） | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| `public/photos/keigoya.jpg` | 警固屋 | このゲームの画面（Commons に町や道そのものの写真が無いため） | — | 上の PLATEAU のデータ（CC BY 4.0）と OSM のデータ（ODbL）から描画したもの |

加工内容: どれも 800×450（16:9）に切り抜いて縮め、JPEG で書き出しています（色や中身は変えていません）。切り抜いた写真は元の写真と同じライセンスです。CC BY-SA の写真を使う場合は、同じライセンスで公開してください。

## PLATEAU・OSM 由来ではない要素

以下はこのリポジトリの独自実装であり、MIT ライセンスの対象です。

- 呉駅・潜水艦あきしお・係留された護衛艦と潜水艦・造船所・音戸大橋のアーチ・第二音戸大橋・戦艦大和のモデル（`src/landmarks.ts`）
- トンネル（坑道の筒・照明・坑口）のモデル（`src/track.ts`）
- 車両・高架橋・駅のモデル（`src/rail.ts`）
- プロシージャルテクスチャ（`src/textures.ts`）
- カート物理・アイテム・HUD・効果音
