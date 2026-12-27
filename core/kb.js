/* Red Inkstone · kb.js
   culture_lookup — the cultural knowledge base. Each pack holds dated sources and the
   facts they support. Facts are paraphrased; only public-domain texts are quoted.
   status: agreed  two or more sources say the same thing (or one official register does)
           single  only one source says it
           conflict sources disagree and nobody can settle it
           settled sources disagree but one is demonstrably right
           primary read directly from a public-domain text */
(function (g) {
  const RI = (g.RI = g.RI || {});
  RI.packs = {
    taihang: {
      id: 'taihang', zh: '大坑舞火龍', en: 'Tai Hang Fire Dragon', kind: 'living', region: 'Hong Kong', era: 'pre1900',
      blurb: 'A Hakka village, a plague and a dragon made of grass and incense. Danced every Mid-Autumn since 1880.',
      steward: { en: 'Tai Hang Residents’ Welfare Association', zh: '大坑坊眾福利會' },
      sources: {
        icho: { t: 'Intangible Cultural Heritage Office, LCSD: Tai Hang Fire Dragon Dance', by: 'HKSAR Government', kind: 'Official register', url: 'https://www.lcsd.gov.hk/CE/Museum/ICHO/en_US/web/icho/representative_list_taihang.html' },
        eduhk: { t: '大坑舞火龍, Hong Kong festivals teaching booklet', by: 'The Education University of Hong Kong', kind: 'Academic', url: 'https://eduhk.hk/chineseculture/content/hkculture/tm/festival/festival06.pdf' },
        cache: { t: '大坑舞火龍 heritage QR entry', by: 'CACHe', kind: 'Heritage NGO', url: 'https://cache.org.hk/blog/tai-hang-fire-dragon-dance-qrcode/' },
        cuhk: { t: 'Telling Stories: Cantonese Speaker 6', by: 'CUHK Department of English', kind: 'Oral account', url: 'https://webarchive.lib.cuhk.edu.hk/20221211080842mp_/https:/www.eng.cuhk.edu.hk/ENGE-TellingStories/' },
        cathay: { t: 'Keeping Hong Kong’s traditional fire dragon dance alive', by: 'Cathay, interviews with the troupe', kind: 'Interview', url: 'https://www.cathaypacific.com/cx/en_KH/inspiration/hong-kong/tai-hang-fire-dragon-dance.html' },
        natgeo: { t: 'Watch Hong Kong’s Dazzling Fire Dragon Dance (2017)', by: 'National Geographic', kind: 'Press', url: 'https://www.nationalgeographic.com/travel/article/tai-hang-fire-dragon-dance' },
        hkfp: { t: 'Making Hong Kong’s famous Tai Hang fire dragon (2017)', by: 'Hong Kong Free Press / AFP', kind: 'Press', url: 'https://hongkongfp.com/2017/10/05/pictures-making-hong-kongs-famous-tai-hang-fire-dragon/' },
        mc: { t: '大坑舞火龍 travel feature', by: 'Marie Claire Taiwan', kind: 'Press', url: 'https://www.marieclaire.com.tw/lifestyle/travel/75190' },
        tyr: { t: 'Tai Hang Fire Dragon Dance for peace (2015)', by: 'The Young Reporter, HKBU', kind: 'Student press', url: 'https://tyr-jour.hkbu.edu.hk/2015/09/27/video-tai-hang-fire-dragon-dance-for-peace/' }
      },
      facts: {
        year: { s: 'agreed', en: 'The dance began in 1880.', src: ['icho', 'eduhk', 'cache'], nums: ['1880'] },
        hakka: { s: 'agreed', en: 'Tai Hang was a Hakka village.', src: ['icho', 'eduhk', 'cache'] },
        storm: { s: 'agreed', en: 'The trouble followed a storm.', src: ['eduhk', 'cache', 'cuhk'] },
        snake: { s: 'agreed', en: 'A large python appeared and villagers killed it.', src: ['eduhk', 'cache', 'cuhk'] },
        livestock: { s: 'single', en: 'The snake had been eating the village’s animals.', src: ['cuhk'] },
        body: { s: 'conflict', en: 'The snake’s body vanished by the next day. One account had it taken to a police station, another left it in a ruined hut.', src: ['eduhk', 'cuhk'] },
        plague: { s: 'agreed', en: 'An epidemic then killed many villagers. No source describes the symptoms.', src: ['icho', 'eduhk', 'cache'] },
        dream: { s: 'conflict', en: 'Who gave the instruction? A Bodhisattva in an elder’s dream, a soothsayer, or an old man told that sea dragons fear fire. The official register names nobody.', src: ['eduhk', 'cache', 'natgeo', 'mc', 'icho'] },
        crackers: { s: 'agreed', en: 'Firecrackers were let off along the route.', src: ['icho', 'eduhk', 'cache'] },
        sulphur: { s: 'single', en: 'The sulphur in the firecrackers is credited with ending the epidemic.', src: ['cuhk'] },
        nights: { s: 'agreed', en: 'It is danced on the 14th, 15th and 16th nights of the eighth lunar month.', src: ['icho', 'eduhk', 'cache'], nums: ['14', '15', '16', '8', '3'] },
        ended: { s: 'agreed', en: 'The epidemic ended after the dance.', src: ['icho', 'cache'] },
        sections: { s: 'agreed', en: 'The body has 32 sections.', src: ['eduhk', 'cache', 'mc'], nums: ['32'] },
        length: { s: 'settled', en: 'The dragon is 67 metres (220 feet) long. One article prints 67 feet, which mixes up the units.', src: ['eduhk', 'cathay', 'hkfp', 'natgeo'], nums: ['67', '220'] },
        incense: { s: 'conflict', en: 'Published incense counts run from about 12,000 to 25,000 to 72,000.', src: ['cathay', 'eduhk', 'tyr'], nums: ['12000', '25000', '72000'] },
        grass: { s: 'agreed', en: 'The body is bound with pearl grass.', src: ['eduhk', 'cathay', 'mc'] },
        frame: { s: 'agreed', en: 'Hemp rope forms the spine and rattan the frame of the head.', src: ['cathay', 'mc'] },
        straw: { s: 'single', en: 'Rice straw and water grass were tried and dropped because they shrink and break. The account gives no date.', src: ['eduhk'] },
        eyes: { s: 'agreed', en: 'The head is taken into Lin Fa Kung temple to have its eyes dotted.', src: ['eduhk', 'cuhk'], nums: ['14'] },
        prayer: { s: 'agreed', en: 'The temple rite is conducted in Hakka, prayers included.', src: ['eduhk', 'cathay'] },
        men: { s: 'single', en: 'By custom only men carry the dragon’s body. Women have become lead drummers in recent years.', src: ['hkfp'] },
        lanterns: { s: 'single', en: 'Lanterns and banners walk ahead of the dragon.', src: ['cache'] },
        sea: { s: 'agreed', en: 'On the last night the dragon was traditionally given to the sea. That has since stopped, to protect the harbour.', src: ['eduhk', 'mc'], nums: ['16', '3'] },
        national: { s: 'settled', en: 'It joined the national list of intangible cultural heritage in 2011. A student paper prints 2009. The government register is followed.', src: ['icho', 'eduhk', 'tyr'], nums: ['2011'] }
      },
      // Claims about age. True lines set in the past can still not call an 1880 dance ancient.
      claims: [{ re: 'thousand[- ]years?|millenni|centuries[- ]old|ancient|千年|千載|數百年|幾百年|古老|milenar|ancestral|antiqu[ií]ssim|antigo ritual', fact: 'year', msg: 'The dance began in 1880, so it is not ancient.', fix: 'Say it began in 1880, or leave its age out.' }],
      deny: [
        { re: '67[ -]?(foot|feet|ft)|六十七(英)?呎|67 ?(pés)', fact: 'length', msg: 'The dragon is 67 metres, not 67 feet. National Geographic’s 2017 article has the same slip.', fix: '67 metres (220 feet)' },
        { re: '(Cho|阿草)[^。.]{0,14}(carr(y|ies) the dragon|抬(起|着)?(條|個)?(火)?龍|舞(起)?龍身)', fact: 'men', msg: 'By reported custom only men carry the body. Give her the lantern, the grass or the drum, or make breaking the custom the point of the scene.' },
        { re: '2009|二〇〇九', fact: 'national', msg: 'The national listing was in 2011, by the government register.', fix: '2011' }
      ]
    },
    whitesnake: {
      id: 'whitesnake', zh: '白蛇傳', en: 'The White Snake', kind: 'public', region: 'Hangzhou, and a staple of Cantonese opera', era: 'pre1900',
      blurb: 'A borrowed umbrella, a marriage, a monk. The 1624 text is stranger than the versions people remember.',
      sources: {
        feng: { t: '警世通言 卷二十八 白娘子永鎮雷峰塔 (1624)', by: 'Feng Menglong', kind: 'Public-domain text', url: 'https://www.gutenberg.org/ebooks/24141' },
        ics: { t: '〈白娘子永鎮雷峰塔〉 essay, Twenty-First Century, Dec 2000', by: 'CUHK Institute of Chinese Studies', kind: 'Academic', url: 'https://www.cuhk.edu.hk/ics/21c/media/articles/c062-200003030.pdf' },
        huang: { t: 'Notes on Huang Tubi’s Leifeng Pagoda (1738) and Fang Chengpei’s revision', by: 'Bilibili column', kind: 'Secondary', url: 'https://www.bilibili.com/opus/999350718414454817' },
        bristol: { t: 'Leifeng Pagoda, photograph record Ar01-011', by: 'Historical Photographs of China, University of Bristol', kind: 'Archive', url: 'https://www.hpcbristol.sjtu.edu.cn/visual/ar01-011' },
        roots: { t: 'Model of Leifeng Pagoda', by: 'National Heritage Board, Singapore', kind: 'Museum', url: 'https://www.roots.gov.sg/Collection-Landing/listing/1564878' },
        cdaily: { t: 'Leifeng Pagoda (2023)', by: 'China Daily', kind: 'Press', url: 'https://www.chinadaily.com.cn/a/202309/22/WS650d4759a310d2dce4bb74d4_4.html' },
        shine: { t: 'Legend of the Leifeng Pagoda', by: 'Shanghai Daily', kind: 'Press', url: 'https://archive.shine.cn/city-specials/hangzhou/Legend-of-the-Leifeng-Pagoda/shdaily.shtml' },
        ctwm: { t: 'The Leifeng Pagoda', by: 'Chung Tai World Museum', kind: 'Museum', url: 'https://www.ctwm.org.tw/exhibitions/heavenlytreasures/tales-en.html' },
        bjr: { t: 'Lyrical reflections on Leifeng Pagoda (2023)', by: 'Beijing Review', kind: 'Press', url: 'https://www.bjreview.com/Lifestyle/202307/t20230707_800336225.html' }
      },
      facts: {
        hero: { s: 'primary', en: 'The hero is Xu Xuan 許宣, 22, a clerk in a medicine shop. “Xu Xian” is a later name.', src: ['feng'], q: '在表叔李將仕家生藥鋪做主管，年方二十二歲', nums: ['22'] },
        boat: { s: 'primary', en: 'They meet when she asks to share his boat in the rain.', src: ['feng'], q: '公公，搭船則個！' },
        umbrella: { s: 'primary', en: 'The lent umbrella is a fine one: 84 ribs, purple-bamboo handle, made by the Shu family.', src: ['feng'], q: '八十四骨，紫竹柄的好傘', nums: ['84'] },
        green: { s: 'primary', en: 'Green 青青 is a thousand-year-old fish, not a snake.', src: ['feng'], q: '千年成氣的青魚', nums: ['1000'] },
        verse: { s: 'primary', en: 'The monk leaves a verse: when the lake dries and the pagoda falls, the White Snake returns.', src: ['feng'], q: '西湖水乾，江潮不起，雷峰塔倒，白蛇出世' },
        later: { s: 'single', en: 'The Dragon Boat shock, the stolen herb and the scholar son come from later stage versions, after 1738.', src: ['huang'], nums: ['1738'] },
        orphan: { s: 'primary', en: "Xu Xuan lost both parents young and lives in his sister’s house.", src: ["feng"], q: "自幼父母雙亡" },
        qingming: { s: 'primary', en: "He is out that day to burn offerings for his ancestors around Qingming.", src: ["feng"], q: "今清明節近，追修祖宗" },
        notHis: { s: 'primary', en: "The umbrella is not his. It is lent to him by his employer’s house, and he takes it back to his employer the next day.", src: ["feng"], q: "把傘還了李將仕" },
        silver: { s: 'primary', en: "She gives him fifty taels of silver.", src: ["feng"], q: "卻是五十兩雪花銀子", nums: ["50"] },
        stolen: { s: 'primary', en: "The silver’s marks match money missing from an official’s treasury, and his own brother-in-law turns it in.", src: ["feng"], q: "只得將銀子出首，免了一家之害" },
        suzhou: { s: 'primary', en: "He is sent under guard from Hangzhou to Suzhou.", src: ["feng"], q: "離了杭州到東新橋，下了航船。不一日，來到蘇州" },
        wedding: { s: 'primary', en: "They marry in Suzhou on the eleventh day of the eleventh month.", src: ["feng"], q: "還定十一月十一日成親", nums: ["11"] },
        zhenjiang: { s: 'primary', en: "A second case sends him to Zhenjiang: a hundred strokes and 360 li.", src: ["feng"], q: "杖一百，配三百六十里，押發鎮江府牢城營做工", nums: ["100", "360"] },
        seen: { s: 'primary', en: "His employer looks into a room and sees a great white snake where she should be.", src: ["feng"], q: "只見房中幡著一條弔桶來粗大白蛇" },
        jinshan: { s: 'primary', en: "When the monk Fahai appears, she and Green overturn their boat and vanish underwater.", src: ["feng"], q: "和青青把船一翻，兩個都翻下水底去了" },
        threat: { s: 'primary', en: "Cornered, she warns that the whole city could die.", src: ["feng"], q: "帶累一城百姓受苦，都死於非命" },
        bowl: { s: 'primary', en: "It is Xu Xuan himself who presses the monk’s bowl down over her head.", src: ["feng"], q: "望白娘子頭上一罩" },
        plea: { s: 'primary', en: "She tells the monk she broke heaven’s rule but never took a life.", src: ["feng"], q: "卻不曾殺生害命" },
        forms: { s: 'primary', en: "Under the monk’s command she becomes a white snake three feet long, still looking at Xu Xuan.", src: ["feng"], q: "變了三尺長一條白蛇，兀自昂頭看著許宣", nums: ["3"] },
        pagoda: { s: 'primary', en: "Xu Xuan raises the money that builds the seven-storey pagoda over her.", src: ["feng"], q: "後來許宣化緣，砌成了七層寶塔", nums: ["7"] },
        monkhood: { s: 'primary', en: "He ends his life as a monk at the pagoda.", src: ["feng"], q: "就雷峰塔披剃為僧" },
        fell: { s: 'agreed', en: "The real Leifeng Pagoda was built in 975, collapsed in 1924 and was rebuilt in 2002.", src: ["bristol", "roots"], nums: ["975", "1924", "2002"] },
        bricks: { s: 'agreed', en: "People had been carrying off its bricks for years before it fell.", src: ["cdaily", "shine"] },
        fallday: { s: 'conflict', en: "Most accounts date the fall to 25 September 1924. One magazine prints 5 September.", src: ["ctwm", "bjr"], nums: ["25", "5", "9", "1924"] }
      },
      text: '家中妻子有一個兄弟許宣，排行小乙。他爹曾開生藥店，自幼父母雙亡，卻在表叔李將仕家生藥鋪做主管，年方二十二歲。公公，搭船則個！這傘是清湖八字橋老實舒家做的。八十四骨，紫竹柄的好傘。青青是西湖內第三橋下潭內千年成氣的青魚。西湖水乾，江潮不起，雷峰塔倒，白蛇出世。自幼父母雙亡。今清明節近，追修祖宗。把傘還了李將仕。卻是五十兩雪花銀子。只得將銀子出首，免了一家之害。離了杭州到東新橋，下了航船。不一日，來到蘇州。還定十一月十一日成親。杖一百，配三百六十里，押發鎮江府牢城營做工。只見房中幡著一條弔桶來粗大白蛇。和青青把船一翻，兩個都翻下水底去了。帶累一城百姓受苦，都死於非命。望白娘子頭上一罩。卻不曾殺生害命。變了三尺長一條白蛇，兀自昂頭看著許宣。後來許宣化緣，砌成了七層寶塔。就雷峰塔披剃為僧。',
      deny: [{ re: '許仙|Xu Xian', fact: 'hero', msg: 'The 1624 text calls him Xu Xuan 許宣. Keep one name through the whole series.', fix: '許宣 / Xu Xuan' }, { re: '青蛇|Green Snake', fact: 'green', msg: 'In the 1624 text Green is a fish. Calling her a snake follows the later opera, so mark it as disputed.' }, { re: '白蛇：緣起|小白與阿宣|White Snake: Origin|水漫金山.{0,6}電影', fact: 'hero', msg: 'That is a modern film with an owner. Only the old text and stage tradition are free to use.' }]
    },
    sushi: {
      id: 'sushi', zh: '蘇軾・記承天寺夜遊', en: 'Su Shi’s Night Walk', kind: 'public', region: 'Huangzhou, 1083', era: 'pre1900',
      blurb: 'An exiled poet cannot sleep, wakes a friend, and mistakes shadows for waterweed. Two actors and one courtyard.',
      sources: {
        zhilin: { t: '東坡志林: 記承天寺夜遊', by: 'Su Shi', kind: 'Public-domain text', url: 'https://www.gutenberg.org/ebooks/24114' },
        edb: { t: '積累與感興: 記承天寺夜遊', by: 'Education Bureau, HKSAR', kind: 'Curriculum text', url: 'https://cd1.edb.hkedcity.net/cd/chi/jilei_2010/pdf_wen/jilei_wen_040.pdf' }
      },
      facts: {
        date: { s: 'primary', en: 'It is the night of the 12th of the tenth month, sixth year of Yuanfeng (1083).', src: ['zhilin', 'edb'], q: '元豐六年十月十二日夜', nums: ['6', '10', '12', '1083'] },
        moon: { s: 'primary', en: 'He is undressing for bed when moonlight comes through the door.', src: ['zhilin', 'edb'], q: '解衣欲睡，月色入戶' },
        friend: { s: 'primary', en: 'Zhang Huaimin is awake too, and they walk in the courtyard.', src: ['zhilin', 'edb'], q: '懷民亦未寢，相與步於中庭' },
        water: { s: 'primary', en: 'The yard looks like clear water with weed in it. It is the shadow of bamboo and cypress.', src: ['zhilin', 'edb'], q: '庭下如積水空明，水中藻荇交橫，蓋竹柏影也' },
        exile: { s: 'agreed', en: 'Both men had been demoted to Huangzhou.', src: ['edb'], nums: ['1079', '1083'] },
        wording: { s: 'conflict', en: 'Editions differ: the last line has 吾兩人耳 or 吾兩人者耳.', src: ['zhilin', 'edb'] },
        moonlight: { s: 'primary', en: "His closing question: which night has no moon, and which place has no bamboo and cypress?", src: ["zhilin"], q: "何夜無月，何處無竹柏" },
        river: { s: 'primary', en: "He lives by the Yangtze, some eighty paces from the water.", src: ["zhilin"], q: "臨皐亭下八十數步，便是大江", nums: ["80"] },
        snowmelt: { s: 'primary', en: "He says half the river is snowmelt from Mount Emei, near his home in Sichuan, so why go home?", src: ["zhilin"], q: "其半是峨嵋雪水，吾飲食沐浴皆取焉，何必歸鄉哉" },
        owner: { s: 'primary', en: "River, hills, wind and moon have no fixed owner. The person with time to spare is the owner.", src: ["zhilin"], q: "江山風月，本無常主，閑者便是主人" },
        snowhall: { s: 'primary', en: "He builds a hall in heavy snow and paints snow on all four walls.", src: ["zhilin"], q: "堂以大雪中為，因繪雪於四壁之間" },
        slope: { s: 'primary', en: "The hall stands by an abandoned garden on the Eastern Slope, Dongpo, the name he took.", src: ["zhilin"], q: "蘇子得廢園於東坡之脅" },
        field: { s: 'primary', en: "He goes to look at farmland thirty li southeast of Huangzhou and falls ill on the way.", src: ["zhilin"], q: "黃州東南三十里為沙湖", nums: ["30"] },
        doctor: { s: 'primary', en: "His doctor is deaf, so they talk by writing on paper. He jokes that his hand is his mouth and the doctor’s eyes are his ears.", src: ["zhilin"], q: "余以手為口，君以眼為耳" },
        stream: { s: 'primary', en: "Seeing a stream that runs west, he writes: who says life cannot be young twice?", src: ["zhilin"], q: "誰道人生無再少？君看流水尚能西" },
        flute: { s: 'primary', en: "He remembers friends playing the flute and drinking under apricot blossom the year before his exile.", src: ["zhilin"], q: "吹洞簫飲酒杏花下" },
        exileown: { s: 'primary', en: "He records his own demotion to Huangzhou, and drinking alone facing the moon.", src: ["zhilin"], q: "余謫黃州，對月獨飲" }
      },
      text: '元豐六年十月十二日夜，解衣欲睡，月色入戶，欣然起行。念無與樂者，遂至承天寺尋張懷民。懷民亦未寢，相與步於中庭。庭下如積水空明，水中藻荇交橫，蓋竹柏影也。何夜無月，何處無竹柏，但少閑人如吾兩人耳。何夜無月，何處無竹柏。臨皐亭下八十數步，便是大江。其半是峨嵋雪水，吾飲食沐浴皆取焉，何必歸鄉哉。江山風月，本無常主，閑者便是主人。堂以大雪中為，因繪雪於四壁之間。蘇子得廢園於東坡之脅。黃州東南三十里為沙湖。余以手為口，君以眼為耳。誰道人生無再少？君看流水尚能西。吹洞簫飲酒杏花下。余謫黃州，對月獨飲。', deny: []
    },
    fox: {
      id: 'fox', zh: '山海經・青丘九尾狐', en: 'The Nine-Tailed Fox of Qingqiu', kind: 'public', region: 'Classic of Mountains and Seas', era: 'pre1900',
      blurb: 'Before the fox was a seductress it was an animal with a baby’s cry and nine tails.',
      sources: { shj: { t: '山海經: 南山經, 海外東經, 大荒東經', by: 'Anonymous, pre-Han to Han', kind: 'Public-domain text', url: 'https://www.gutenberg.org/ebooks/25288' }, przekroj: { t: 'A Very Bushy Tale', by: 'Przekrój', kind: 'Magazine', url: 'https://przekroj.org/en/world-people/a-very-bushy-tale' }, shine2: { t: 'Magical nine-tail fox', by: 'Shanghai Daily', kind: 'Press', url: 'https://archive.shine.cn/sunday/Magical-ninetail-fox/shdaily.shtml' }, wikid: { t: 'Daji', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Daji' }, gods: { t: 'Huli jing', by: 'Gods and Monsters', kind: 'Secondary', url: 'https://godsandmonsters.info/huli-jing/' }, wikif: { t: 'Fox spirit', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Fox_spirit' } },
      facts: {
        place: { s: 'primary', en: 'It lives on Qingqiu mountain, rich in jade.', src: ['shj'], q: '青丘之山，其陽多玉' },
        form: { s: 'primary', en: 'It looks like a fox with nine tails.', src: ['shj'], q: '其狀如狐而九尾', nums: ['9'] },
        cry: { s: 'primary', en: 'Its cry is like a baby’s.', src: ['shj'], q: '其音如嬰兒' },
        eats: { s: 'primary', en: 'It can eat people, and whoever eats it is safe from poison and spells.', src: ['shj'], q: '能食人，食者不蠱' },
        legs: { s: 'primary', en: 'Another chapter gives it four legs and nine tails, in the land of Qingqiu.', src: ['shj'], q: '其狐四足九尾', nums: ['4', '9'] },
        far: { s: 'primary', en: "Its mountain lies another three hundred li to the east.", src: ["shj"], q: "又東三百里，曰青丘之山", nums: ["300"] },
        guanguan: { s: 'primary', en: "It shares the mountain with the guanguan, a dove-like bird that sounds like people scolding. Wearing its feathers prevents confusion.", src: ["shj"], q: "其狀如鳩，其音若呵，名曰灌灌，佩之不惑" },
        fishman: { s: 'primary', en: "The river there holds red fish with human faces.", src: ["shj"], q: "其狀如魚而人面" },
        kunlun: { s: 'primary', en: "It is not the only nine-tailed being. The god who guards Kunlun has a tiger’s body, nine tails and a human face.", src: ["shj"], q: "其神狀虎身而九尾，人面而虎爪", nums: ["9"] },
        sheep: { s: 'primary', en: "Next door lives a sheep with nine tails, four ears and eyes on its back.", src: ["shj"], q: "其狀如羊，九尾四耳，其目在背", nums: ["9", "4"] },
        jingwei: { s: 'primary', en: "In the same book the drowned girl Nüwa becomes the bird Jingwei and tries to fill the sea with twigs and stones.", src: ["shj"], q: "常銜西山之木石，以堙于東海" },
        dijiang: { s: 'primary', en: "Dijiang looks like a yellow sack with six feet and four wings, has no face, and loves singing and dancing.", src: ["shj"], q: "六足四翼", nums: ["6", "4"] },
        omen: { s: 'agreed', en: "In Han times the nine-tailed fox was a good omen, shown beside the Queen Mother of the West.", src: ["przekroj", "shine2", "wikif"] },
        daji: { s: 'agreed', en: "Only later is the fox blamed for the fall of the Shang through the consort Daji, most famously in a Ming novel.", src: ["wikid", "gods"] },
        goodbad: { s: 'conflict', en: "Good omen or danger? The same book says it eats people, while the commentator Guo Pu calls it a sign of peace.", src: ["shj", "wikif"] }
      },
      text: '又東三百里，曰青丘之山，其陽多玉，其陰多青䨼。有獸焉，其狀如狐而九尾，其音如嬰兒，能食人，食者不蠱。青丘國在其北，其狐四足九尾。有青丘之國，有狐，九尾。又東三百里，曰青丘之山。其狀如鳩，其音若呵，名曰灌灌，佩之不惑。其狀如魚而人面。其神狀虎身而九尾，人面而虎爪。其狀如羊，九尾四耳，其目在背。常銜西山之木石，以堙于東海。六足四翼。', deny: [{ re: '三生三世|白淺|夜華|Ahri|阿狸|Naruto|九喇嘛', fact: 'form', msg: 'That belongs to a modern drama, game or comic with an owner.', fix: 'Use the old book’s fox, or invent your own.' }]
    },
    monkey: {
      id: 'monkey', zh: '西遊記・齊天大聖', en: 'The Monkey King', kind: 'public', region: 'Journey to the West, 1592, and a living temple festival in Sau Mau Ping, Hong Kong', era: 'pre1900',
      blurb: 'Born from a stone, made to groom heaven’s horses, pinned under a hand. Hong Kong still keeps his birthday.',
      sources: {
        xyj: { t: '西遊記 (1592)', by: 'Attributed to Wu Cheng’en', kind: 'Public-domain text', url: 'https://www.gutenberg.org/ebooks/23962' },
        rend: { t: 'Wu Cheng’en', by: 'Renditions, The Chinese University of Hong Kong', kind: 'Academic', url: 'https://www.cuhk.edu.hk/renditions/authors/wuce.html' },
        cuhkh: { t: 'Journey to the West', by: 'Academy of Chinese Studies, Hong Kong', kind: 'Academic', url: 'https://chiculture.org.hk/en/china-five-thousand-years/2190' },
        wikij: { t: 'Journey to the West', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Journey_to_the_West' },
        tickikids: { t: 'Monkey God Festival', by: 'Hong Kong Tourism Board listing', kind: 'Listing', url: 'https://tickikids.com/hk/hong-kong-tourism-board/monkey-god-festival' },
        temple: { t: 'Monkey God Temple, Hong Kong', by: 'The Temple Trail', kind: 'Field account', url: 'https://thetempletrail.com/monkey-god-temple-hong-kong/' }
      },
      facts: {
        stone: { s: 'primary', en: "He is born from a stone egg that the wind turns into a stone monkey.", src: ["xyj"], q: "產一石卵，似圓毬樣大。因見風，化作一個石猴" },
        cave: { s: 'primary', en: "Behind a waterfall he finds a stone tablet naming the Mountain of Flowers and Fruit and the Water Curtain Cave.", src: ["xyj"], q: "花果山福地，水簾洞洞天" },
        name: { s: 'primary', en: "His teacher names him Sun Wukong. Wu, “awake”, is the word his generation of pupils carries.", src: ["xyj"], q: "與你起個法名叫做『孫悟空』" },
        changes: { s: 'primary', en: "He learns seventy-two transformations.", src: ["xyj"], q: "將七十二般變化都學成了", nums: ["72"] },
        leap: { s: 'primary', en: "One somersault on his cloud covers 108,000 li.", src: ["xyj"], q: "一觔斗就有十萬八千里路哩", nums: ["108000", "1"] },
        staff: { s: 'primary', en: "His staff is engraved with its name and weight: 13,500 catties.", src: ["xyj"], q: "如意金箍棒，重一萬三千五百斤", nums: ["13500"] },
        stable: { s: 'primary', en: "Heaven first gives him a job looking after horses.", src: ["xyj"], q: "就除他做個弼馬溫罷" },
        palm: { s: 'primary', en: "He bets he can leap out of the Buddha’s palm, writes on a pillar that he was there, and finds he never left the hand.", src: ["xyj"], q: "齊天大聖，到此一遊" },
        mountain: { s: 'primary', en: "The Buddha’s five fingers become a mountain that pins him down.", src: ["xyj"], q: "喚名「五行山」，輕輕的把他壓住" },
        crossing: { s: 'primary', en: "He calls out to the monk Tripitaka from under the mountain.", src: ["xyj"], q: "我師父來也" },
        band: { s: 'primary', en: "The gold band on his head cannot be taken off or broken. It has taken root.", src: ["xyj"], q: "取不下，揪不斷，已此生了根了" },
        spell: { s: 'primary', en: "The spell that tightens it was given to Tripitaka by Guanyin.", src: ["xyj"], q: "又名做『緊箍兒咒』" },
        pig: { s: 'primary', en: "Zhu Wuneng, the pig, was once an officer of heaven.", src: ["xyj"], q: "就叫做豬悟能" },
        sand: { s: 'primary', en: "Sha Wujing, the river monster, joins as the third disciple.", src: ["xyj"], q: "叫做個沙悟淨", nums: ["3"] },
        bone: { s: 'primary', en: "In chapter 27 a corpse demon tricks Tripitaka three times, and he sends the monkey away.", src: ["xyj"], q: "屍魔三戲唐三藏聖僧恨逐美猴王", nums: ["27", "3"] },
        years: { s: 'primary', en: "The journey takes fourteen years.", src: ["xyj"], q: "十四遍寒暑，即十四年了", nums: ["14"] },
        victor: { s: 'primary', en: "At the end he is made a buddha, Victorious in Battle.", src: ["xyj"], q: "汝為鬥戰勝佛" },
        printed: { s: 'agreed', en: "The oldest surviving edition was printed in Nanjing in 1592, without an author’s name.", src: ["cuhkh", "wikij"], nums: ["1592"] },
        author: { s: 'conflict', en: "Who wrote it? Tradition says Wu Cheng’en. Some scholars dispute it and the evidence is not conclusive.", src: ["rend", "cuhkh"] },
        festival: { s: 'agreed', en: "In Hong Kong his birthday is kept on the 16th day of the eighth lunar month.", src: ["tickikids", "temple"], nums: ["16", "8"] },
        saumauping: { s: 'agreed', en: "The best-known celebration is at the Great Sage temple in Sau Mau Ping, where a medium takes on the Monkey King.", src: ["temple", "tickikids"] }
      },
      text: "產一石卵，似圓毬樣大。因見風，化作一個石猴。花果山福地，水簾洞洞天。與你起個法名叫做『孫悟空』。將七十二般變化都學成了。一觔斗就有十萬八千里路哩。如意金箍棒，重一萬三千五百斤。就除他做個弼馬溫罷。齊天大聖，到此一遊。喚名「五行山」，輕輕的把他壓住。我師父來也。取不下，揪不斷，已此生了根了。又名做『緊箍兒咒』。就叫做豬悟能。叫做個沙悟淨。屍魔三戲唐三藏聖僧恨逐美猴王。十四遍寒暑，即十四年了。汝為鬥戰勝佛。",
      deny: [
        { re: '龍珠|悟飯|Dragon ?Ball|Goku|大話西遊|至尊寶|紫霞仙子|黑神話|Black Myth|天命人|Destined One|Lego', fact: 'stone', msg: 'That belongs to a modern film, game or comic with an owner. Only the 1592 novel is free to use.', fix: 'Use what the novel gives you, or invent your own.' },
        { re: 'Buddha[^.]{0,20}(silly|stupid|idiot)|禿驢', fact: 'palm', msg: 'This would offend a living faith. The novel’s own comedy is aimed at officials.' }
      ]
    },
    redchamber: {
      id: 'redchamber', zh: '紅樓夢・石頭記', en: 'Dream of the Red Chamber', kind: 'public', region: 'Beijing, 18th century', era: 'pre1900',
      blurb: 'A leftover stone, a girl who owes a debt of tears, and a stranger writing in the margins in red.',
      sources: {
        hlm: { t: '紅樓夢', by: 'Cao Xueqin', kind: 'Public-domain text', url: 'https://www.gutenberg.org/ebooks/24264' },
        wikih: { t: 'Dream of the Red Chamber', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Dream_of_the_Red_Chamber' },
        wikiz: { t: 'Zhiyanzhai', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Zhiyanzhai' },
        sanz: { t: '脂硯齋和畸笏叟是誰', by: '紅學研究 essay', kind: 'Secondary', url: 'https://m.sanzang5.net/redmansion/hongloumenga/17/12855-677.html' },
        lai: { t: '脂硯齋略考', by: '書史小齋', kind: 'Secondary', url: 'https://davidlai1988.wordpress.com/2021/01/03/%E8%84%82%E7%A1%AF%E9%BD%8B%E7%95%A5%E8%80%83/' },
        jhm: { t: '紅樓夢（脂硯齋重評石頭記）, notes on the jiaxu copy', by: 'jhmsg.com', kind: 'Secondary', url: 'http://jhmsg.com/hongloumeng.html' },
        arx: { t: 'Multiple Authors Detection: A Quantitative Analysis of Dream of the Red Chamber', by: 'Hu, Wang and Wu', kind: 'Academic', url: 'https://arxiv.org/pdf/1412.6211' },
        gaoe: { t: 'Gao E', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Gao_E' }
      },
      facts: {
        stone: { s: 'primary', en: 'The goddess Nüwa made 36,501 stones to mend the sky and used 36,500. One was left over.', src: ['hlm'], q: '媧皇氏只用了三萬六千五百塊，只單單剩了一塊未用', nums: ['36501', '36500', '1'] },
        peak: { s: 'primary', en: 'The leftover stone was dropped at the foot of Qinggeng Peak.', src: ['hlm'], q: '便棄在此山青埂峰下' },
        tenyears: { s: 'primary', en: 'The first chapter says Cao Xueqin worked on the book for ten years and revised it five times.', src: ['hlm'], q: '披閱十載，增刪五次', nums: ['10', '5'] },
        poem: { s: 'primary', en: 'Its opening poem calls the book pages of nonsense and a handful of bitter tears.', src: ['hlm'], q: '滿紙荒唐言，一把辛酸淚' },
        taste: { s: 'primary', en: 'The poem ends by asking who will understand what the book really tastes of.', src: ['hlm'], q: '都云作者痴，誰解其中味' },
        titles: { s: 'primary', en: 'The book lists its own other names, starting with The Story of the Stone.', src: ['hlm'], q: '改《石頭記》為《情僧錄》' },
        truefalse: { s: 'primary', en: 'A gate in a dream says that when the false is taken for true, the true becomes false.', src: ['hlm'], q: '假作真時真亦假，無為有處有還無' },
        plant: { s: 'primary', en: 'A crimson pearl plant was kept alive by a servant of the gods, who watered it with sweet dew every day.', src: ['hlm'], q: '日以甘露灌溉' },
        tears: { s: 'primary', en: 'Reborn as a girl, the plant repays him with all the tears of her life.', src: ['hlm'], q: '把我一生所有的眼淚還他' },
        jade: { s: 'primary', en: 'The boy Baoyu is born with a piece of coloured jade in his mouth.', src: ['hlm'], q: '嘴裡便銜下一塊五彩晶瑩的玉來' },
        met: { s: 'primary', en: 'When Baoyu first sees Daiyu he says he has met her before.', src: ['hlm'], q: '這個妹妹我曾見過的' },
        blossom: { s: 'primary', en: 'Daiyu buries fallen blossom and sings a song about it.', src: ['hlm'], q: '花謝花飛花滿天' },
        water: { s: 'primary', en: 'Baoyu says girls are made of water and men are made of mud.', src: ['hlm'], q: '女兒是水作的骨肉，男人是泥作的骨肉' },
        vow: { s: 'primary', en: 'A song in chapter 5 sets the match of gold and jade against the promise between the plant and the stone.', src: ['hlm'], q: '俺只念木石前盟', nums: ['5'] },
        notes: { s: 'agreed', en: 'Early copies were made by hand and carry readers’ notes in red or black ink. The best-known notes are signed Red Inkstone, 脂硯齋.', src: ['wikih', 'wikiz', 'sanz'] },
        who: { s: 'conflict', en: 'Nobody knows who Red Inkstone was. Scholars have suggested the author’s cousin and second wife, an uncle, another relative, or several people sharing a name.', src: ['wikiz', 'sanz', 'lai'] },
        jiaxu: { s: 'agreed', en: 'One hand copy is named after the year jiaxu, 1754.', src: ['wikih', 'sanz'], nums: ['1754'] },
        weep: { s: 'agreed', en: 'A note in the jiaxu copy says the author died, his tears all spent, before the book was finished.', src: ['jhm', 'lai'], q: '書未成，芹為淚盡而逝' },
        death: { s: 'conflict', en: 'When did he die? Some read that note as 1763. Others argue for 1764.', src: ['jhm', 'sanz'], nums: ['1763', '1764'] },
        eighty: { s: 'agreed', en: 'The early hand copies run to eighty chapters. The first printed edition, in 1791, has 120.', src: ['wikih', 'arx'], nums: ['80', '1791', '120'] },
        ending: { s: 'conflict', en: 'Who wrote the last forty chapters? Many scholars named Gao E. Others think he and Cheng Weiyuan edited an existing manuscript.', src: ['arx', 'gaoe', 'wikih'], nums: ['40'] }
      },
      text: '三萬六千五百零一塊。媧皇氏只用了三萬六千五百塊，只單單剩了一塊未用，便棄在此山青埂峰下。披閱十載，增刪五次。滿紙荒唐言，一把辛酸淚。都云作者痴，誰解其中味。改《石頭記》為《情僧錄》。假作真時真亦假，無為有處有還無。日以甘露灌溉。把我一生所有的眼淚還他。嘴裡便銜下一塊五彩晶瑩的玉來。這個妹妹我曾見過的。花謝花飛花滿天，紅消香斷有誰憐。女兒是水作的骨肉，男人是泥作的骨肉。俺只念木石前盟。書未成，芹為淚盡而逝。',
      deny: [
        { re: '(Cao Xueqin|曹雪芹)[^.。]{0,24}(finished|completed) (the|his) (book|novel)|曹雪芹[^。]{0,8}(寫完|完成了)', fact: 'weep', msg: 'The note in the margin says he died before the book was finished.', fix: 'Say he left it unfinished.' },
        { re: '(Red Inkstone|脂硯齋)[^.。]{0,10}( was (his|her|a) (wife|uncle|cousin|brother|woman|man)|是(他的|曹雪芹的)?(妻子|叔叔|堂兄|女子))', fact: 'who', msg: 'Nobody knows who Red Inkstone was.', fix: 'Say “some think”, and mark the line as argued over.' },
        { re: '陳曉旭|歐陽奮強|王立平|1987 (TV|television)|87版', fact: 'titles', msg: 'That belongs to the 1987 television series, which has an owner.', fix: 'Use the old book, or invent your own.' }
      ]
    },
    opera: {
      id: 'opera', zh: '粵劇・戲棚', en: 'Cantonese Opera', kind: 'living', region: 'Hong Kong, Guangdong and Macao', era: 'living',
      blurb: 'White face, red eyes, gongs and a theatre made of bamboo. Some of the audience can’t be seen.',
      steward: { en: 'The Chinese Artists Association of Hong Kong', zh: '香港八和會館' },
      sources: {
        icho: { t: 'Cantonese Opera, Representative List', by: 'Intangible Cultural Heritage Office, HKSAR Government', kind: 'Official register', url: 'https://www.icho.hk/en/web/icho/representative_list_cantoneseopera.html' },
        inv: { t: 'Intangible Cultural Heritage Inventory of Hong Kong (2024)', by: 'HKSAR Government', kind: 'Official register', url: 'https://www.icho.hk/documents/Intangible-Cultural-Heritage-Inventory/2024/ich_inventory_2024_en.pdf' },
        hkc: { t: '粵劇「省港班」與八和會館', by: 'Hong Kong Chronicles Institute', kind: 'Academic', url: 'https://hkchronicles.org.hk/%E5%BF%97%E8%B6%A3%E5%8F%A4%E4%BB%8A/%E5%B0%88%E9%A1%8C%E2%BD%82%E7%AB%A0/%E7%B2%B5%E5%8A%87%E7%9C%81%E6%B8%AF%E7%8F%AD%E8%88%87%E5%85%AB%E5%92%8C%E6%9C%83%E9%A4%A8' },
        mem: { t: 'Cantonese opera: Post-War Development', by: 'Hong Kong Memory', kind: 'Archive', url: 'https://www.hkmemory.hk/en/collections-ichhk-opera-post_war.html' },
        wikip: { t: '粵劇', by: 'Wikipedia (Chinese)', kind: 'Reference', url: 'https://zh.wikipedia.org/zh-hk/%E7%B2%B5%E5%8A%87' },
        baike: { t: 'Cantonese Opera', by: 'Baiduwiki', kind: 'Reference', url: 'https://baike.baidu.com/en/item/Cantonese%20Opera/932919' },
        yeung: { t: 'Red Boat Troupes and Cantonese Opera (2010)', by: 'Loretta Siuling Yeung, University of Georgia', kind: 'Academic', url: 'https://openscholar.uga.edu/nanna/record/7881/files/yeung_loretta_s_201005_ma.pdf' },
        gloss: { t: 'Glossary in 粵劇合士上, for teachers', by: 'Teaching glossary', kind: 'Curriculum text', url: 'https://www.scribd.com/document/802820899/glossary-eng-all-final-2' },
        wusong: { t: 'The Southern School of Cantonese Opera: Wu Song', by: 'LCSD, HKSAR Government', kind: 'Official programme', url: 'https://www.lcsd.gov.hk/CE/CulturalService/Programme/en/chinese_opera/programs_222.html' },
        friday: { t: 'Virus silences Cantonese opera, but just for a while', by: 'Fridayeveryday', kind: 'Press', url: 'https://fridayeveryday.com/virus-silences-cantonese-opera-just-for-a-while/' },
        scmp: { t: 'Cantonese Opera: history, performance, theatre and costume design', by: 'South China Morning Post', kind: 'Press', url: 'https://multimedia.scmp.com/infographics/culture/article/3036661/cantonese-opera/index.html' },
        colg: { t: 'Makeup in Cantonese Opera', by: 'Colgate University', kind: 'Academic', url: 'https://cducomb.colgate.domains/globaltheater/asia/makeup-in-cantonese-opera/' },
        jens: { t: 'Chinese Opera Backstage Photography', by: 'Jensen Chua', kind: 'Field account', url: 'https://jensenchuaphotography.com/chinese-opera-backstage-photography/' },
        ritual: { t: 'Ritual opera', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Ritual_opera' },
        tatler: { t: 'HKPhil revives the most famous Cantonese opera this Christmas', by: 'Tatler Asia', kind: 'Press', url: 'https://www.tatlerasia.com/lifestyle/arts/hkphil-raining-petals-cantonese-opera-2022' },
        shs: { t: '帝女花, first performances', by: 'SecondHandSongs', kind: 'Listing', url: 'https://secondhandsongs.com/performance/2053654' },
        tong: { t: 'Tang Ti-sheng', by: 'Wikipedia', kind: 'Reference', url: 'https://en.wikipedia.org/wiki/Tang_Ti-sheng' }
      },
      facts: {
        cantonese: { s: 'agreed', en: 'It is sung and spoken in Cantonese.', src: ['icho', 'inv'] },
        skills: { s: 'single', en: 'Stories are told through four skills: singing, acting, speaking and martial arts.', src: ['icho'], nums: ['4'] },
        gods: { s: 'agreed', en: 'It entertains people, and it is also staged to thank the gods at festivals.', src: ['icho', 'inv'] },
        seats: { s: 'single', en: 'At operas staged for the gods, the seats at the front can be said to be kept for them.', src: ['ritual'] },
        unesco: { s: 'agreed', en: 'UNESCO listed it in 2009, after Guangdong, Hong Kong and Macao applied together.', src: ['icho', 'inv'], nums: ['2009'] },
        day: { s: 'conflict', en: 'Which day was that? Some sources print 30 September 2009 and others 2 October.', src: ['wikip', 'baike'], nums: ['30', '9', '2009', '2', '10'] },
        national: { s: 'agreed', en: 'It was on China’s first national heritage list in 2006.', src: ['icho', 'wikip'], nums: ['2006', '1'] },
        wahkwong: { s: 'agreed', en: 'Its patron is Wah Kwong, the god of fire. His festival is on the 28th day of the ninth lunar month.', src: ['inv', 'hkc'], nums: ['28', '9'] },
        boats: { s: 'agreed', en: 'Troupes once lived on boats with red bows and travelled the rivers from show to show.', src: ['hkc', 'yeung'] },
        boatsend: { s: 'conflict', en: 'When did the red boats disappear? One history says after 1854. Another says many were still sailing until 1938.', src: ['hkc', 'yeung'], nums: ['1854', '1938'] },
        rebel: { s: 'agreed', en: 'In 1854 the performer Li Wenmao and others joined a rebellion. The Qing burned the performers’ guild hall and banned the opera.', src: ['hkc', 'wikip'], nums: ['1854'] },
        banlong: { s: 'conflict', en: 'How long was the ban? One source says 15 years. Another says only that it was more than ten.', src: ['wikip', 'hkc'], nums: ['15', '10'] },
        halls: { s: 'single', en: 'The guild house built in Guangzhou after the ban had eight halls, with different kinds of role living in different halls.', src: ['hkc'], nums: ['8'] },
        pakwo: { s: 'agreed', en: 'The Hong Kong performers’ guild was set up in 1953.', src: ['hkc', 'mem'], nums: ['1953'] },
        tiger: { s: 'agreed', en: 'On a new stage, a troupe may first make an offering to the White Tiger. The public rarely sees it.', src: ['gloss', 'yeung', 'wusong'] },
        shed: { s: 'agreed', en: 'Temporary theatres of bamboo are still put up for festival operas.', src: ['friday', 'gloss'] },
        face: { s: 'agreed', en: 'The most common stage face is white, with red around the eyes.', src: ['scmp', 'colg'] },
        black: { s: 'conflict', en: 'What does black mean on a painted face? One guide says loyalty and another says valour.', src: ['colg', 'jens'] },
        princess: { s: 'agreed', en: 'The Flower Princess, by Tong Tik-sang, was first staged in June 1957.', src: ['shs', 'tatler'], nums: ['1957', '6'] },
        tong: { s: 'single', en: 'Tong Tik-sang died on 15 September 1959. How long his words are protected depends on the country.', src: ['tong'], nums: ['15', '9', '1959'] }
      },
      deny: [
        { re: '香夭|帝女花之|Fragrant (Death|Sacrifice)', fact: 'tong', msg: 'Those are Tong Tik-sang’s words from 1957. They may still have an owner where you’ll show this.', fix: 'Get permission, or write a song of your own.' },
        { re: '京劇|(Peking|Beijing) opera', fact: 'cantonese', msg: 'This is Cantonese opera. It has its own language, music and guild.', fix: 'Say Cantonese opera, 粵劇.' },
        { re: '任劍輝|白雪仙|龍劍笙|Yam Kim-fai|Pak Suet-sin|Loong Kim', fact: 'princess', msg: 'That is a real performer.', fix: 'Invent a performer, or ask the person or their family first.' }
      ]
    }
  };
  // Things that did not exist in a story set before 1900
  RI.anachronisms = { pre1900: [['手電筒|flashlight|electric torch', 'electric torches'], ['電話|telephone|phone call', 'telephones'], ['汽車|警車|motorcar|police car', 'cars'], ['塑膠|plastic', 'plastic'], ['\\bLED\\b|霓虹|neon', 'neon and LED light'], ['拍照|手機|smartphone|selfie', 'phones and cameras']] };
  RI.genres = {
    drama: { zh: '短劇', en: 'Short drama', spec: 'Vertical micro-drama. 3 episodes of about 45 to 60 seconds. Open on a hook in the first 3 seconds, end every episode on a turn. 2 or 3 scenes per episode, 4 to 6 lines per scene.', unit: 'Episode', parts: 3, ask: '3 scenes, 4 to 6 lines each. Two or three shots per scene, 5 to 8 seconds each', less: '2 scenes, 4 lines each. Two shots per scene' },
    picture: { zh: '兒童故事', en: 'Children’s story', spec: 'Picture book for ages 5 to 8. 3 parts. Short sentences, one idea a page, no graphic harm, a repeated phrase children can join in.', unit: 'Part', parts: 3, ask: '3 scenes. Each scene is one page spread: 1 to 3 short narration lines of at most 14 English words, at most one spoken line, and one shot. The children’s refrain appears word for word once in every part', less: '2 scenes, 2 lines each, one shot per scene' },
    video: { zh: '短視頻', en: 'Short video', spec: 'One 60-second vertical explainer in 3 beats: a surprising object, the story, where to see it today.', unit: 'Video', parts: 1, ask: '3 scenes, one per beat, 3 to 4 lines each. Two shots per scene. The whole video runs 50 to 65 seconds', less: '3 scenes, 2 lines each, one shot per scene' },
    podcast: { zh: '播客', en: 'Podcast', spec: 'Audio only. 3 segments. A host and one witness. Every image must be carried by sound or speech.', unit: 'Segment', parts: 3, ask: '2 scenes, 5 to 7 lines each, at least three quarters of them spoken. Action lines are sound cues only, such as a bell or footsteps. One shot per scene, as cover art', less: '1 scene, 5 lines, one shot' },
    comic: { zh: '漫畫', en: 'Comic script', spec: '3 pages, 3 to 5 panels a page. Captions under 18 words, one speech balloon per line.', unit: 'Page', parts: 3, ask: '1 scene. 4 or 5 shots, each one panel with 1 or 2 lines of its own. Captions are action lines under 18 English words. Speech is under 16 English words', less: '1 scene, 3 panels with one line each' }
  };
  RI.markets = {
    hk: { zh: '香港及大灣區', en: 'Hong Kong and the GBA', lang: 'zh' }, uk: { zh: '英國', en: 'United Kingdom', lang: 'en' }, us: { zh: '美國', en: 'United States', lang: 'en' },
    pt: { zh: '葡萄牙及歐盟', en: 'Portugal and the EU', lang: 'pt' }, my: { zh: '馬來西亞及印尼', en: 'Malaysia and Indonesia', lang: 'en' }
  };
  // culture_translate: term, English, why, then what a faithful line must contain
  RI.glossary = { redchamber: [['脂硯', 'Red Inkstone', 'The red is rouge 脂, the colour women wore. “Red” alone loses the make-up, so say it once in a note.'], ['紅樓', 'Red chamber', 'The rooms where a rich family’s daughters lived. It’s about the people inside. The walls don’t have to be red.'], ['絳珠', 'Crimson pearl', 'A plant with red fruit like drops. Keep both words, because the drops turn into tears.'], ['還淚', 'To repay with tears', 'A debt, paid in crying. “To cry for him” loses the debt.'], ['石頭', 'The stone', 'Another word for a dull person. English readers need to be told once.']], opera: [['戲棚', 'Bamboo opera house', 'A whole theatre built for a few days, then taken down. “Shed” or “tent” makes it sound small.'], ['神功戲', 'Opera for the gods', 'A gift to them that people may also watch. “Religious show” turns it round.'], ['八和', 'Pak Wo', 'The performers’ guild. It means “eight in harmony”, so keep the name and explain it once.'], ['紅船', 'Red boats', 'Only the bow was red. Don’t paint the whole boat.'], ['做大戲', 'To put on the big show', 'The everyday Cantonese name for opera. “Opera” alone sounds grander than people mean.']], monkey: [['大聖', 'Great Sage', 'The title he gave himself. In Hong Kong people who honour him use it, so keep it for devotion and use “Monkey King” for adventure.'], ['筋斗雲', 'Somersault cloud', 'A leap, not a vehicle. Avoid “flying carpet” or “hoverboard”.'], ['金箍棒', 'Gold-banded staff', 'A pillar that became a weapon. “Magic wand” makes it a toy.'], ['緊箍咒', 'Band-tightening spell', 'A real Cantonese idiom for any rule that hurts. A footnote carries the second meaning.'], ['五行山', 'Five Elements Mountain', 'The Buddha’s five fingers. Keep “five”, or the joke of the pillars is lost.']], taihang: [['點睛', 'Dotting the eyes', 'The last brushstroke that wakes a dragon or lion. In English, “bring to life” loses the act, so keep the literal phrase and show it.'], ['合境平安', 'Peace on every house', 'A blessing for everyone inside the district’s boundary. “Peace on earth” would be too wide and too Christian.'], ['龍歸滄海', 'The dragon goes home to the sea', 'The set phrase for the farewell. “Home” carries the 歸.'], ['炮竹', 'Firecrackers, panchões', 'Portuguese uses the Macao word, which readers in Macao will know as their own.'], ['伯', 'Uncle', 'Respect for age, not family. Subtitles keep “Uncle Chung” and never explain it.'], ['珍珠草', 'Pearl grass', 'Translated by its parts. The plain name suits a plant nobody looks at.']], whitesnake: [['端午', 'Dragon Boat Festival', 'Belongs to later versions of this story.'], ['青青', 'Green', 'A name and a colour. Portuguese and English lose the repetition.']], sushi: [['閒人', 'Idle men', 'Both free and unemployed. The joke is about demotion.']], fox: [['不蠱', 'Safe from poison and spells', 'One word covers both.']] };
  RI.terms = { '點睛': { en: 'eye', pt: 'olho' }, '合境平安': { en: 'peace', pt: 'paz' }, '滄海': { en: 'sea', pt: 'mar' }, '炮竹': { en: 'firecracker', pt: 'panch' }, '珍珠草': { en: 'pearl grass', pt: 'erva-pérola' }, '許宣': { en: 'Xu Xuan', pt: 'Xu Xuan' }, '九尾': { en: 'nine', pt: 'nove' }, '脂硯齋': { en: 'Red Inkstone', pt: 'Red Inkstone' }, '戲棚': { en: 'theatre', pt: 'teatro' } };
  RI.audiences = { family: { zh: '親子', en: 'Families' }, teen: { zh: '青少年', en: 'Teens' }, adult: { zh: '成人', en: 'Adults' } };
})(typeof globalThis !== 'undefined' ? globalThis : window);
