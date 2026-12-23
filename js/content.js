// 《Ellies老師的寶箱》遊戲內容
// 學生看得到：title / story / task / pattern / example / cards / options / hint / gloss
// 只有老師看得到：notes（參考答案、常見偏誤）
// answer 是 options 的索引（從 0 開始）。選項在學生手機上會打亂順序。
// char 是解開這一關得到的字；十個字最後要排成 finalAnswer。
// 班上九位同學的名字，在學生看得到的文字裡各出現 4 次。

const NAMED = {
  title: 'Ellies老師的寶箱',
  titleEn: "Teacher Ellies's Treasure Chest",
  level: '當代中文課程・第一冊・第四～十五課',
  intro: 'Ellies老師給你們一封信：「我在學校附近放了一個寶箱。寶箱的密碼有十個字。每解開一個謎，你們就會得到一個字。找到十個字，寶箱就是你們的！」',
  introGloss: [['寶箱', 'bǎoxiāng', 'treasure chest'], ['密碼', 'mìmǎ', 'password'], ['謎', 'mí', 'puzzle, riddle'], ['解開', 'jiěkāi', 'to solve']],
  ending: '寶箱開了！裡面有一張大家的照片和Ellies老師的一封信：「謝謝你們。你們的中文越來越好了！」',
  finalAnswer: '我們一起在臺灣學中文',
  finalTask: '用你們得到的字，排出一個句子，打開寶箱！',
  finalTime: 240,
  levels: [
    {
      title: '辦公室裡的書',
      lesson: 'L6',
      grammar: '在＋處所',
      type: 'choice',
      time: 180,
      story: '你們到了Ellies老師的辦公室。老師的信說：「第一個字在一本書裡面。」',
      task: '字在哪一本書裡面？',
      pattern: '＿＿在＿＿上／下面／旁邊／後面。',
      example: '我的手機在桌子上。',
      cards: [
        '辦公室裡有四本書：紅的、藍的、白的、黃的。',
        '浩倫看到：紅的書在桌子上，藍的書在椅子下面。',
        '蒂諾看到：白的書在電腦旁邊，黃的書在門後面。',
        '勇發說：「那個字不在桌子上，也不在椅子下面。」',
        '雙友說：「電腦旁邊的書裡面只有照片。」'
      ],
      options: ['黃的書', '紅的書', '藍的書', '白的書'],
      answer: 0,
      hint: '先看哪些書「不是」答案。',
      gloss: [['辦公室', 'bàngōngshì', 'office']],
      char: '學',
      notes: {
        reference: '字在黃的書裡面，黃的書在門後面。\n紅的書在桌子上，藍的書在椅子下面，所以不是紅的、藍的。',
        errors: '漏掉方位詞：*書在桌子 → 書在桌子上。\n語序：*在門後面有黃的書是 → 黃的書在門後面。'
      }
    },
    {
      title: '圖書館的時間',
      lesson: 'L7',
      grammar: '從…到…',
      type: 'choice',
      time: 210,
      story: '第二個字在圖書館。大家要一起去圖書館拿。可是星期六有的人很忙……',
      task: '星期六，你們幾點一起去圖書館？',
      pattern: '＿＿星期六從＿＿到＿＿要＿＿。',
      example: '我每天從八點到十二點上課。',
      cards: [
        '夏雅星期六從早上九點到中午十二點要上課。',
        '慶紅星期六從下午一點到三點要去打球。',
        '圖書館星期六從早上十點到下午五點開門。',
        '汝妍說：「中午十二點到一點，大家都要吃飯。」',
        '圖書館的人說：「你們要一起來，我才給你們字。」'
      ],
      options: ['下午三點半', '早上十點', '中午十二點', '下午兩點'],
      answer: 0,
      hint: '把每個人「沒空」的時間都說出來。',
      gloss: [['開門', 'kāimén', '(of a shop, library) to open']],
      char: '臺',
      notes: {
        reference: '我們從下午三點到五點都有空，所以三點半去。\n有一個同學從九點到十二點要上課，所以早上不能去。',
        errors: '語序：*我上課從九點到十二點 → 我從九點到十二點上課。\n漏掉「到」：*從九點十二點。'
      }
    },
    {
      title: '去臺南',
      lesson: 'L8',
      grammar: '比／沒有',
      type: 'choice',
      time: 210,
      story: '第三個字在臺南。現在是下午一點，你們在學校，要去臺南。',
      task: '你們怎麼去臺南？',
      pattern: 'A 比 B ＿＿。　A 沒有 B ＿＿。',
      example: '火車比公車快。',
      cards: [
        '沙環說：「我們要在下午四點以前到臺南。」',
        '坐高鐵要一個小時，坐火車要兩個半小時，坐公車要四個小時。',
        '夏雅說：「高鐵比火車快，可是比火車貴。一張高鐵票七百塊。」',
        '一張火車票四百塊。公車票比火車票便宜，一張三百塊。',
        '慶紅說：「我們每個人只有六百塊。」',
        '汝妍說：「我們都不會開車。」'
      ],
      options: ['坐火車', '坐高鐵', '坐公車', '開車'],
      answer: 0,
      hint: '先算錢，再算時間。',
      gloss: [['以前', 'yǐqián', 'before'], ['高鐵', 'gāotiě', 'high-speed rail']],
      char: '起',
      notes: {
        reference: '高鐵比火車貴，我們的錢不夠。\n公車沒有火車快，坐公車到臺南的時候已經五點了。',
        errors: '*高鐵比火車很快 → 高鐵比火車快／快多了。\n否定：*公車不比火車快（意思不同）→ 公車沒有火車快。'
      }
    },
    {
      title: '下不下雨？',
      lesson: 'L9',
      grammar: '要是…就…',
      type: 'choice',
      time: 210,
      story: '第四張紙條上寫著：「我星期六會把第四個字放在一個地方。」',
      task: '第四個字在哪裡？',
      pattern: '要是＿＿，＿＿就＿＿。',
      example: '要是明天下雨，我就不去爬山。',
      cards: [
        'Ellies老師說：「要是星期六下雨，我就去博物館；要是不下雨，我就去海邊。」',
        '今天是星期四。',
        '沙環看了新聞：明天會下雨，後天天氣很好。',
        'Ellies老師也說：「要是海邊的風很大，我就不去海邊，我去山上。」',
        '蓮太朗也看了新聞：星期六海邊的風很大。'
      ],
      options: ['山上', '博物館', '海邊', '夜市'],
      answer: 0,
      hint: '星期六是「明天」還是「後天」？',
      gloss: [['紙條', 'zhǐtiáo', 'note (slip of paper)'], ['博物館', 'bówùguǎn', 'museum'], ['新聞', 'xīnwén', 'news'], ['風', 'fēng', 'wind']],
      char: '文',
      notes: {
        reference: '星期六不下雨，可是海邊的風很大，所以Ellies老師去山上。\n要是星期六下雨，Ellies老師就去博物館。',
        errors: '「就」的位置：*要是下雨，就我不去 → 我就不去。\n漏掉「就」：*要是下雨，我不去（可接受但不是本課目標）。'
      }
    },
    {
      title: '海龜湯：每天去夜市的人',
      lesson: 'L13',
      grammar: '是不是',
      type: 'soup',
      time: 300,
      story: '蓮太朗每天晚上都去夜市。可是他什麼都不買，也什麼都不吃。為什麼？',
      task: '用「是不是」問老師問題。老師只回答：是／不是／沒關係。',
      pattern: '他是不是＿＿？',
      example: '你是不是不舒服？',
      cards: [
        '他每天晚上六點到十二點都在夜市。',
        '他回家的時候，他的錢比去的時候多。',
        '他每天晚上都很忙。',
        '他認識很多夜市的人。'
      ],
      options: ['他在夜市工作', '他沒有錢', '他不喜歡夜市的東西', '他去夜市找朋友'],
      answer: 0,
      hint: '他的錢為什麼變多了？',
      gloss: [['海龜湯', 'hǎiguī tāng', 'lateral-thinking riddle game']],
      char: '我',
      notes: {
        reference: '他在夜市賣東西，他是夜市的老闆。\n可接受的提問：他是不是在夜市工作？他是不是老闆？他是不是賣吃的東西？',
        errors: '重複疑問：*他是不是在夜市工作嗎？\n位置：*是不是他在夜市工作？（可以說，但本課練習放在動詞前）'
      }
    },
    {
      title: '四個按鈕',
      lesson: 'L12',
      grammar: '先…再…',
      type: 'choice',
      time: 210,
      story: '第六個字在一個房間裡。門上有四個按鈕：紅、綠、藍、白。要照對的順序按，門才會開。',
      task: '要怎麼按？',
      pattern: '先按＿＿，再按＿＿。',
      example: '我先買票，再上車。',
      cards: [
        '沙環說：「白的要最後按。」',
        '夏雅說：「先按藍的，再按紅的。」',
        '慶紅說：「綠的不是第一個。」',
        '汝妍說：「按了紅的以後，要馬上按綠的。」'
      ],
      options: ['藍→紅→綠→白', '紅→綠→藍→白', '藍→綠→紅→白', '綠→藍→紅→白'],
      answer: 0,
      hint: '紅的和綠的一定在一起。',
      gloss: [['按鈕', 'ànniǔ', 'button'], ['順序', 'shùnxù', 'order'], ['馬上', 'mǎshàng', 'right away']],
      char: '中',
      notes: {
        reference: '先按藍的，再按紅的，然後按綠的，最後按白的。',
        errors: '語序：*先我按藍的 → 我先按藍的。\n「再」和「又」混用：*先按藍的，又按紅的。'
      }
    },
    {
      title: '咖啡店的客人',
      lesson: 'L13',
      grammar: '一…就…',
      type: 'choice',
      time: 240,
      story: '昨天有一個同學在咖啡店找到了第七個字！',
      task: '是誰找到了第七個字？',
      pattern: '＿＿一＿＿就＿＿。',
      example: '我一下課就去吃飯。',
      cards: [
        '找到字的人，昨天在咖啡店坐了兩個小時，還喝了咖啡。',
        '昨天下雨。咖啡店裡有一隻貓。',
        '浩倫一喝咖啡就睡不著，所以不喝咖啡。',
        '蒂諾一下雨就不出門。',
        '勇發一看到貓就走。',
        '雙友一下課就去咖啡店。'
      ],
      options: ['雙友', '浩倫', '蒂諾', '勇發'],
      answer: 0,
      hint: '一個人一個人看：這個人昨天能不能在咖啡店兩個小時？',
      gloss: [['睡不著', 'shuìbuzháo', 'cannot fall asleep'], ['出門', 'chūmén', 'to go out']],
      char: '在',
      notes: {
        reference: '一下雨就不出門的人，昨天不能去咖啡店。\n一看到貓就走的人，不能在咖啡店坐兩個小時。',
        errors: '語序：*一我下課就去吃飯 → 我一下課就去吃飯。\n漏掉「就」：*我一下課去吃飯。'
      }
    },
    {
      title: '給Ellies老師的禮物',
      lesson: 'L4',
      grammar: '太…了',
      type: 'choice',
      time: 180,
      story: '商店的老闆說：「你們買一個東西送給Ellies老師，我就給你們第八個字。」',
      task: '你們買什麼？',
      pattern: '＿＿太＿＿了。',
      example: '這支手機太貴了，我不買。',
      cards: [
        '蓮太朗說：「我們一共有五百塊。」',
        '店裡有：咖啡、茶、手機、蛋糕、水果。',
        '咖啡兩百塊，茶一百五十塊，手機五千塊。',
        '蛋糕四百塊，水果三百塊。',
        '浩倫說：「Ellies老師不喝咖啡，也不喝茶。」',
        'Ellies老師說：「蛋糕太甜了，我不吃。」'
      ],
      options: ['水果', '手機', '蛋糕', '茶'],
      answer: 0,
      hint: '五百塊夠不夠？Ellies老師喜歡不喜歡？',
      gloss: [['禮物', 'lǐwù', 'gift'], ['送', 'sòng', 'to give (as a gift)']],
      char: '們',
      notes: {
        reference: '手機太貴了，我們的錢不夠。\n蛋糕太甜了，Ellies老師不吃。',
        errors: '漏掉「了」：*手機太貴。\n*很太貴、*太很貴。'
      }
    },
    {
      title: '快關門了！',
      lesson: 'L14',
      grammar: '快…了',
      type: 'choice',
      time: 210,
      story: '現在是下午四點五十分。書店、博物館、商店和夜市的老闆都有第九個字。你們六點要回學校。',
      task: '你們去哪裡拿第九個字？',
      pattern: '＿＿快＿＿了。',
      example: '我的手機快沒電了。',
      cards: [
        '沙環說：「書店快關門了，四點五十五分關門。走到書店要十分鐘。」',
        '夏雅說：「博物館五點半關門。走到博物館要四十五分鐘。」',
        '慶紅說：「商店六點關門。走到商店要二十分鐘。」',
        '汝妍說：「夜市晚上六點才開。」'
      ],
      options: ['商店', '書店', '博物館', '夜市'],
      answer: 0,
      hint: '每個地方，你們幾點會到？',
      gloss: [['關門', 'guānmén', '(of a shop) to close']],
      char: '一',
      notes: {
        reference: '書店快關門了，我們走到那裡的時候，書店已經關門了。\n博物館快關門了，我們走到的時候已經五點三十五分了。',
        errors: '漏掉「了」：*書店快關門。\n和時間詞連用：*書店五點快關門了（「快…了」前不能放確定時間）。'
      }
    },
    {
      title: '打開寶箱',
      lesson: 'L15',
      grammar: '把',
      type: 'choice',
      time: 180,
      story: '你們找到寶箱了！寶箱上面有一張紙條：「把對的東西放在寶箱上面，寶箱就會告訴你們最後一個字。」',
      task: '要把什麼放在寶箱上面？',
      pattern: '把＿＿放在＿＿。',
      example: '請把書放在桌子上。',
      cards: [
        '蓮太朗說：「我們現在有：水果、手機、黃的書、火車票。」',
        '蒂諾說：「不要把吃的東西放在寶箱上面。」',
        '勇發說：「不要把手機放在寶箱上面。」',
        '雙友說：「那個東西是我們在Ellies老師的辦公室找到的。」'
      ],
      options: ['黃的書', '水果', '手機', '火車票'],
      answer: 0,
      hint: '想一想第一關。',
      gloss: [],
      char: '灣',
      notes: {
        reference: '我們把黃的書放在寶箱上面。\n不要把水果放在寶箱上面，因為水果是吃的東西。',
        errors: '漏掉「在」：*把書放寶箱上面。\n動詞後沒有其他成分：*我把書放。'
      }
    }
  ]
};

// ---------- 通用版（不用學生名字，任何班級都能玩）----------
const STUDENTS = ['浩倫', '蒂諾', '勇發', '雙友', '夏雅', '慶紅', '汝妍', '沙環', '蓮太朗'];
const N = STUDENTS.join('|');
const SUSPECTS = { 浩倫: '小王', 蒂諾: '小李', 勇發: '小張', 雙友: '小陳' };
const SPECIAL = {
  '夏雅星期六從早上九點到中午十二點要上課。': '有一個同學星期六從早上九點到中午十二點要上課。',
  '慶紅星期六從下午一點到三點要去打球。': '另一個同學星期六從下午一點到三點要去打球。',
  '沙環看了新聞：明天會下雨，後天天氣很好。': '新聞說：明天會下雨，後天天氣很好。',
  '蓮太朗也看了新聞：星期六海邊的風很大。': '新聞也說：星期六海邊的風很大。',
  '蓮太朗每天晚上都去夜市。可是他什麼都不買，也什麼都不吃。為什麼？': '王先生每天晚上都去夜市。可是他什麼都不買，也什麼都不吃。為什麼？'
};
function plain(t) {
  if (typeof t !== 'string') return t;
  if (SPECIAL[t]) return SPECIAL[t];
  let m = t.match(new RegExp('^(?:' + N + ')說：「(.*)」$'));
  if (m) return m[1];
  t = t.replace(new RegExp('^(?:' + N + ')看到：'), '');
  for (const [a, b] of Object.entries(SUSPECTS)) t = t.split(a).join(b);
  return t;
}
function deepPlain(v) {
  if (Array.isArray(v)) return v.map(deepPlain);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepPlain(x)]));
  return plain(v);
}
const GENERIC = deepPlain(NAMED);

export const VARIANTS = {
  named: { label: '當代一班級版（用班上同學的名字）', game: NAMED },
  generic: { label: '通用版（不用學生名字，任何班級都能玩）', game: GENERIC }
};

// 目前使用的版本。各頁面讀到房間設定後呼叫 setVariant()。
export let GAME = NAMED;
export function setVariant(v) { GAME = (VARIANTS[v] || VARIANTS.named).game; }
