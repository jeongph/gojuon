import { HIRAGANA_BASIC, HIRAGANA_DAKUON, HIRAGANA_HANDAKUON, HIRAGANA_YOON } from './hiragana'
import type { Kana, KanaRow } from './types'

/**
 * 가타카나 데이터. 소리(로마자·한국어 발음)와 표 위치는 히라가나와 같으므로
 * 히라가나 행을 코드포인트 변환으로 옮기고, 발음 메모와 예시 단어만 가타카나용으로 따로 둔다.
 */

/** 히라가나(U+3041–U+3096)를 같은 소리의 가타카나(+0x60)로 바꾼다. 그 밖의 글자는 그대로 둔다. */
export function toKatakana(text: string): string {
  return text.replace(/[ぁ-ゖ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60))
}

/**
 * 히라가나 메모를 그대로 옮기면 틀리는 글자만 고친다. 키는 가타카나 글자이고, null은 메모를 두지 않는다는 뜻이다.
 * 표에 없는 글자는 히라가나 메모를 toKatakana로 바꿔 쓴다(공통 메모의 글자 예시가 가타카나로 바뀐다).
 */
export const NOTE_OVERRIDES: Record<string, string | null> = {
  // 히라가나 は·へ 메모는 조사 읽기 설명뿐인데, 조사는 가타카나로 쓰지 않는다.
  ハ: null,
  ヘ: null,
  ヲ: '발음은 オ와 같은 "오". 현대어에서는 거의 쓰지 않는다. 조사 を는 히라가나로 쓴다. 키보드 입력은 wo.',
  ヂ: 'ジ와 소리가 완전히 같다. 표준어에서는 두 글자의 구별이 사라져 로마자도 같은 ji를 쓴다. 가타카나 단어에는 거의 쓰지 않고 보통 ジ를 쓴다. 키보드 입력은 di.',
  ヅ: 'ズ와 소리가 완전히 같다. 표준어에서는 두 글자의 구별이 사라져 로마자도 같은 zu를 쓴다. 가타카나 단어에는 거의 쓰지 않고 보통 ズ를 쓴다. 키보드 입력은 du.',
}

/**
 * 예시 단어. 키는 가타카나 글자이고 글자마다 0~3개.
 *
 * 고른 기준
 * - 가타카나로 적는 단어: 외래어, 의성어·의태어, 동식물 이름, 외국 지명·인명.
 * - 뜻은 직접 쓴 한국어다. 외래어는 뜻만 적고, 나머지는 왜 가타카나로 쓰는지 꼬리표를 붙인다:
 *   (의성어) (의태어) (동식물 이름) (외국 지명).
 * - 장음 ー·촉음 ッ가 든 단어도 쓰지만, 조건이 같으면 없는 단어를 먼저 골랐다. 읽기는 ー를 앞 모음을 겹쳐 적는다.
 * - 작은 ァィゥェォ·ヴ처럼 이 앱 범위 밖의 글자가 든 단어는 쓰지 않는다.
 * - 특정 교재의 가나별 단어 세트를 옮기지 않았다. 흔한 단어인지는 JMdict 빈도 표시로 확인만 하고 데이터는 가져오지 않았다.
 * - 쓸 만한 단어가 없는 글자(ヲ, ヅ, 일부 요음)는 비워 둔다.
 */
export const KATAKANA_EXAMPLES: Record<string, [word: string, reading: string, meaning: string][]> = {
  ア: [['アイス', 'aisu', '아이스크림, 얼음'], ['ピアノ', 'piano', '피아노'], ['イタリア', 'itaria', '이탈리아 (외국 지명)']],
  イ: [['イヌ', 'inu', '개 (동식물 이름)'], ['ナイフ', 'naifu', '나이프, 칼'], ['ネクタイ', 'nekutai', '넥타이']],
  ウ: [['ウサギ', 'usagi', '토끼 (동식물 이름)'], ['マウス', 'mausu', '마우스, 생쥐'], ['ソウル', 'souru', '서울 (외국 지명)']],
  エ: [['エアコン', 'eakon', '에어컨'], ['アロエ', 'aroe', '알로에'], ['バレエ', 'baree', '발레']],
  オ: [['オレンジ', 'orenji', '오렌지'], ['ライオン', 'raion', '사자'], ['ラジオ', 'rajio', '라디오']],
  カ: [['カメラ', 'kamera', '카메라'], ['トナカイ', 'tonakai', '순록'], ['アメリカ', 'amerika', '미국 (외국 지명)']],
  キ: [['キウイ', 'kiui', '키위'], ['ドキドキ', 'dokidoki', '두근두근 (의태어)'], ['ケーキ', 'keeki', '케이크']],
  ク: [['クマ', 'kuma', '곰 (동식물 이름)'], ['タクシー', 'takushii', '택시'], ['ミルク', 'miruku', '우유']],
  ケ: [['ケーキ', 'keeki', '케이크'], ['バケツ', 'baketsu', '양동이'], ['ロケット', 'roketto', '로켓']],
  コ: [['コップ', 'koppu', '컵'], ['パソコン', 'pasokon', '개인용 컴퓨터'], ['ネコ', 'neko', '고양이 (동식물 이름)']],
  サ: [['サラダ', 'sarada', '샐러드'], ['サイズ', 'saizu', '크기, 사이즈'], ['カサカサ', 'kasakasa', '바삭바삭, 버석버석 (의태어)']],
  シ: [['シカ', 'shika', '사슴 (동식물 이름)'], ['ミシン', 'mishin', '재봉틀'], ['メキシコ', 'mekishiko', '멕시코 (외국 지명)']],
  ス: [['スイカ', 'suika', '수박 (동식물 이름)'], ['テスト', 'tesuto', '시험, 테스트'], ['バス', 'basu', '버스']],
  セ: [['セーター', 'seetaa', '스웨터'], ['パセリ', 'paseri', '파슬리'], ['セロリ', 'serori', '셀러리']],
  ソ: [['ソース', 'soosu', '소스'], ['パソコン', 'pasokon', '개인용 컴퓨터'], ['ソウル', 'souru', '서울 (외국 지명)']],
  タ: [['タオル', 'taoru', '수건'], ['レタス', 'retasu', '양상추'], ['パスタ', 'pasuta', '파스타']],
  チ: [['チキン', 'chikin', '치킨, 닭고기'], ['ハンカチ', 'hankachi', '손수건'], ['ランチ', 'ranchi', '점심']],
  ツ: [['ツナ', 'tsuna', '참치'], ['シャツ', 'shatsu', '셔츠'], ['ドイツ', 'doitsu', '독일 (외국 지명)']],
  テ: [['テレビ', 'terebi', '텔레비전'], ['ホテル', 'hoteru', '호텔'], ['テニス', 'tenisu', '테니스']],
  ト: [['トマト', 'tomato', '토마토'], ['テスト', 'tesuto', '시험, 테스트'], ['ロボット', 'robotto', '로봇']],
  ナ: [['ナイフ', 'naifu', '나이프, 칼'], ['バナナ', 'banana', '바나나'], ['ツナ', 'tsuna', '참치']],
  ニ: [['ニワトリ', 'niwatori', '닭 (동식물 이름)'], ['テニス', 'tenisu', '테니스'], ['ビキニ', 'bikini', '비키니']],
  ヌ: [['ヌードル', 'nuudoru', '누들, 국수'], ['タヌキ', 'tanuki', '너구리 (동식물 이름)'], ['イヌ', 'inu', '개 (동식물 이름)']],
  ネ: [['ネクタイ', 'nekutai', '넥타이'], ['トンネル', 'tonneru', '터널'], ['キツネ', 'kitsune', '여우 (동식물 이름)']],
  ノ: [['ノート', 'nooto', '공책, 노트'], ['モノレール', 'monoreeru', '모노레일'], ['ピアノ', 'piano', '피아노']],
  ハ: [['ハム', 'hamu', '햄'], ['ハワイ', 'hawai', '하와이 (외국 지명)'], ['チャーハン', 'chaahan', '볶음밥']],
  ヒ: [['ヒント', 'hinto', '힌트'], ['ヒツジ', 'hitsuji', '양 (동식물 이름)'], ['コーヒー', 'koohii', '커피']],
  フ: [['フランス', 'furansu', '프랑스 (외국 지명)'], ['アフリカ', 'afurika', '아프리카 (외국 지명)'], ['ナイフ', 'naifu', '나이프, 칼']],
  ヘ: [['ヘルメット', 'herumetto', '헬멧'], ['ヘビ', 'hebi', '뱀 (동식물 이름)'], ['ヘリコプター', 'herikoputaa', '헬리콥터']],
  ホ: [['ホテル', 'hoteru', '호텔'], ['ホットケーキ', 'hottokeeki', '핫케이크'], ['スマホ', 'sumaho', '스마트폰']],
  マ: [['マスク', 'masuku', '마스크'], ['トマト', 'tomato', '토마토'], ['パジャマ', 'pajama', '잠옷']],
  ミ: [['ミルク', 'miruku', '우유'], ['ドミノ', 'domino', '도미노'], ['アルミ', 'arumi', '알루미늄']],
  ム: [['ムード', 'muudo', '분위기'], ['ハムスター', 'hamusutaa', '햄스터'], ['ガム', 'gamu', '껌']],
  メ: [['メロン', 'meron', '멜론'], ['ラーメン', 'raamen', '라멘'], ['カメ', 'kame', '거북 (동식물 이름)']],
  モ: [['モデル', 'moderu', '모델'], ['レモン', 'remon', '레몬'], ['メモ', 'memo', '메모']],
  ヤ: [['ヤギ', 'yagi', '염소 (동식물 이름)'], ['タイヤ', 'taiya', '타이어'], ['ダイヤ', 'daiya', '다이아몬드']],
  ユ: [['ユーモア', 'yuumoa', '유머'], ['ユリ', 'yuri', '백합 (동식물 이름)'], ['ユーロ', 'yuuro', '유로(화폐)']],
  ヨ: [['ヨーグルト', 'yooguruto', '요구르트'], ['ヨット', 'yotto', '요트'], ['マヨネーズ', 'mayoneezu', '마요네즈']],
  ラ: [['ラジオ', 'rajio', '라디오'], ['トラック', 'torakku', '트럭'], ['カメラ', 'kamera', '카메라']],
  リ: [['リボン', 'ribon', '리본'], ['クリスマス', 'kurisumasu', '크리스마스'], ['セロリ', 'serori', '셀러리']],
  ル: [['ルール', 'ruuru', '규칙'], ['アルバム', 'arubamu', '앨범'], ['ホテル', 'hoteru', '호텔']],
  レ: [['レモン', 'remon', '레몬'], ['テレビ', 'terebi', '텔레비전'], ['トイレ', 'toire', '화장실']],
  ロ: [['ロボット', 'robotto', '로봇'], ['メロン', 'meron', '멜론'], ['ゼロ', 'zero', '영, 0']],
  ワ: [['ワイン', 'wain', '와인'], ['ハワイ', 'hawai', '하와이 (외국 지명)'], ['シャワー', 'shawaa', '샤워']],
  ン: [['パン', 'pan', '빵'], ['ペンギン', 'pengin', '펭귄'], ['インク', 'inku', '잉크']],

  ガ: [['ガム', 'gamu', '껌'], ['ガラス', 'garasu', '유리'], ['マンガ', 'manga', '만화']],
  ギ: [['ギター', 'gitaa', '기타'], ['ペンギン', 'pengin', '펭귄'], ['ヤギ', 'yagi', '염소 (동식물 이름)']],
  グ: [['グラス', 'gurasu', '유리잔'], ['ヨーグルト', 'yooguruto', '요구르트'], ['バッグ', 'baggu', '가방']],
  ゲ: [['ゲーム', 'geemu', '게임'], ['ゲスト', 'gesuto', '손님, 게스트'], ['バーゲン', 'baagen', '할인 판매']],
  ゴ: [['ゴリラ', 'gorira', '고릴라'], ['ドラゴン', 'doragon', '용'], ['リンゴ', 'ringo', '사과 (동식물 이름)']],
  ザ: [['ザリガニ', 'zarigani', '가재 (동식물 이름)'], ['デザート', 'dezaato', '디저트'], ['ピザ', 'piza', '피자']],
  ジ: [['ジム', 'jimu', '헬스장'], ['ラジオ', 'rajio', '라디오'], ['オレンジ', 'orenji', '오렌지']],
  ズ: [['ズボン', 'zubon', '바지'], ['パズル', 'pazuru', '퍼즐'], ['チーズ', 'chiizu', '치즈']],
  ゼ: [['ゼロ', 'zero', '영, 0'], ['プレゼント', 'purezento', '선물'], ['ゼリー', 'zerii', '젤리']],
  ゾ: [['ゾウ', 'zou', '코끼리 (동식물 이름)'], ['アマゾン', 'amazon', '아마존 (외국 지명)'], ['リゾート', 'rizooto', '리조트']],
  ダ: [['ダンス', 'dansu', '춤'], ['カレンダー', 'karendaa', '달력'], ['パンダ', 'panda', '판다']],
  ヂ: [['チヂミ', 'chijimi', '부침개 (한국 요리 이름)']],
  デ: [['デパート', 'depaato', '백화점'], ['モデル', 'moderu', '모델'], ['ビデオ', 'bideo', '비디오']],
  ド: [['ドア', 'doa', '문'], ['サンドイッチ', 'sandoitchi', '샌드위치'], ['ベッド', 'beddo', '침대']],
  バ: [['バナナ', 'banana', '바나나'], ['アルバム', 'arubamu', '앨범'], ['キューバ', 'kyuuba', '쿠바 (외국 지명)']],
  ビ: [['ビル', 'biru', '빌딩'], ['ロビー', 'robii', '로비'], ['テレビ', 'terebi', '텔레비전']],
  ブ: [['ブラシ', 'burashi', '솔, 브러시'], ['テーブル', 'teeburu', '탁자'], ['クラブ', 'kurabu', '클럽, 동아리']],
  ベ: [['ベッド', 'beddo', '침대'], ['ベル', 'beru', '종, 벨'], ['エレベーター', 'erebeetaa', '엘리베이터']],
  ボ: [['ボール', 'booru', '공'], ['ロボット', 'robotto', '로봇'], ['トンボ', 'tonbo', '잠자리 (동식물 이름)']],

  パ: [['パン', 'pan', '빵'], ['コンパス', 'konpasu', '컴퍼스, 나침반'], ['ヨーロッパ', 'yooroppa', '유럽 (외국 지명)']],
  ピ: [['ピアノ', 'piano', '피아노'], ['スピード', 'supiido', '속도'], ['レシピ', 'reshipi', '레시피, 조리법']],
  プ: [['プール', 'puuru', '수영장'], ['スプーン', 'supuun', '숟가락'], ['コップ', 'koppu', '컵']],
  ペ: [['ペン', 'pen', '펜'], ['スペイン', 'supein', '스페인 (외국 지명)'], ['ペンギン', 'pengin', '펭귄']],
  ポ: [['ポスト', 'posuto', '우체통'], ['スポーツ', 'supootsu', '스포츠'], ['タンポポ', 'tanpopo', '민들레 (동식물 이름)']],

  キャ: [['キャベツ', 'kyabetsu', '양배추'], ['キャンプ', 'kyanpu', '캠프']],
  キュ: [['キュウリ', 'kyuuri', '오이 (동식물 이름)'], ['キューバ', 'kyuuba', '쿠바 (외국 지명)'], ['バーベキュー', 'baabekyuu', '바비큐']],
  キョ: [['キョロキョロ', 'kyorokyoro', '두리번두리번 (의태어)']],
  シャ: [['シャツ', 'shatsu', '셔츠'], ['シャンプー', 'shanpuu', '샴푸'], ['ペルシャ', 'perusha', '페르시아 (외국 지명)']],
  シュ: [['シュークリーム', 'shuukuriimu', '슈크림'], ['マシュマロ', 'mashumaro', '마시멜로'], ['ダッシュ', 'dasshu', '전력 질주, 대시']],
  ショ: [['ショッピング', 'shoppingu', '쇼핑'], ['マンション', 'manshon', '아파트']],
  チャ: [['チャンス', 'chansu', '기회'], ['ケチャップ', 'kechappu', '케첩'], ['カボチャ', 'kabocha', '호박']],
  チュ: [['チューリップ', 'chuurippu', '튤립'], ['シチュー', 'shichuu', '스튜']],
  チョ: [['チョコレート', 'chokoreeto', '초콜릿'], ['チョーク', 'chooku', '분필']],
  ニャ: [['ニャー', 'nyaa', '야옹 (의성어)']],
  ニュ: [['ニュース', 'nyuusu', '뉴스'], ['メニュー', 'menyuu', '메뉴']],
  ニョ: [['ニョキニョキ', 'nyokinyoki', '쑥쑥 (의태어)']],
  ヒュ: [['ヒューヒュー', 'hyuuhyuu', '휭휭, 바람이 부는 소리 (의성어)']],
  ヒョ: [['ヒョウ', 'hyou', '표범 (동식물 이름)']],
  ミャ: [['ミャンマー', 'myanmaa', '미얀마 (외국 지명)']],
  ミュ: [['ミュージカル', 'myuujikaru', '뮤지컬'], ['ミュージック', 'myuujikku', '음악']],
  リュ: [['リュック', 'ryukku', '배낭']],
  ギャ: [['ギャグ', 'gyagu', '개그'], ['ギャラリー', 'gyararii', '갤러리']],
  ギュ: [['ギュウギュウ', 'gyuugyuu', '꽉꽉, 빽빽이 (의태어)']],
  ギョ: [['ギョーザ', 'gyooza', '군만두, 교자']],
  ジャ: [['ジャム', 'jamu', '잼'], ['ジャンプ', 'janpu', '점프'], ['パジャマ', 'pajama', '잠옷']],
  ジュ: [['ジュース', 'juusu', '주스'], ['スケジュール', 'sukejuuru', '일정']],
  ジョ: [['ジョギング', 'jogingu', '조깅'], ['ジョーク', 'jooku', '농담']],
  ビュ: [['デビュー', 'debyuu', '데뷔'], ['インタビュー', 'intabyuu', '인터뷰']],
  ピュ: [['コンピューター', 'konpyuutaa', '컴퓨터']],
  ピョ: [['ピョンピョン', 'pyonpyon', '깡충깡충 (의태어)']],
}

function noteFor(kata: string, hiraganaNote: string | undefined): string | undefined {
  if (kata in NOTE_OVERRIDES) return NOTE_OVERRIDES[kata] ?? undefined
  return hiraganaNote === undefined ? undefined : toKatakana(hiraganaNote)
}

function toKatakanaRow(row: KanaRow): KanaRow {
  const kana: Kana[] = row.kana.map((h) => {
    const kata = toKatakana(h.kana)
    return {
      ...h,
      id: `k-${h.id.slice(2)}`,
      script: 'katakana',
      kana: kata,
      note: noteFor(kata, h.note),
      examples: (KATAKANA_EXAMPLES[kata] ?? []).map(([word, reading, meaning]) => ({ word, reading, meaning })),
    }
  })
  return { ...row, script: 'katakana', label: toKatakana(row.label), kana }
}

export const KATAKANA_BASIC: KanaRow[] = HIRAGANA_BASIC.map(toKatakanaRow)
export const KATAKANA_DAKUON: KanaRow[] = HIRAGANA_DAKUON.map(toKatakanaRow)
export const KATAKANA_HANDAKUON: KanaRow[] = HIRAGANA_HANDAKUON.map(toKatakanaRow)
export const KATAKANA_YOON: KanaRow[] = HIRAGANA_YOON.map(toKatakanaRow)

export const KATAKANA_ROWS: KanaRow[] = [...KATAKANA_BASIC, ...KATAKANA_DAKUON, ...KATAKANA_HANDAKUON, ...KATAKANA_YOON]

export const KATAKANA: Kana[] = KATAKANA_ROWS.flatMap((r) => r.kana)
