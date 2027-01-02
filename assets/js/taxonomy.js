// 全站條目分類的唯一來源。規範見 TAXONOMY.md；改完跑 node tools/check_taxonomy.js
// 每個函式回傳 { g: 大類, s: 小類 }；分不出來一律回傳 g:'未分類'，檢查工具會擋下來。
(function (root) {
  var NONE = '未分類';
  function has(list, v) { return list.indexOf(v) >= 0; }
  function first(rules, id) { for (var i = 0; i < rules.length; i++) if (rules[i][1].test(id)) return rules[i][0]; return NONE; }

  // ---------- 技能：由上往下，第一個符合的就是答案 ----------
  var SKILL_GROUPS = ['戰技', '魔法', '被動', '流派招式', '融合技', '眷屬・精神', '眼睛', '大罪・美德', '種族・體質', '盧恩', '稱號'];
  var RACE_SUB = { '人化': '人化', '天翼': '翅膀', '魔王': '魔王', '種族': '種族技', '龍之碎片': '龍之碎片', '特性覺醒': '特性覺醒' };
  // 魔法依屬性分小類；沒列到的（無屬性）留在「通用」
  var MAGIC_ELEMENT = {
    '火': ['fire', 'storm', 'hellfire', 'detonation'],
    '冰・水': ['ice', 'freeze', 'zero', 'blizzard', 'torrent'],
    '雷': ['bolt', 'chainbolt', 'thunder', 'punisher'],
    '風・土': ['sandstorm', 'galeforce'],
    '聖魔法': ['holy', 'judgment'],
    '暗': ['voidspell', 'darkball', 'darkmist', 'souldrain', 'darkimplode', 'abyssgate'],
    '空間': ['spacefold', 'spacerend', 'dimblade'],
    '治療': ['heal', 'massheal']
  };
  // 不是技能樹、也不是 NPC 教的被動，依來源補小類
  var SKILL_SUB = { n_usurper: '聖獸', n_heirbless: '聖獸', n_kinslayer: '聖獸', sh_roar: '聖獸', n_cook: '生活', t_insight: '戰鬥' };
  // 遊戲把少數「要施放、會耗 SP」的技能也標成被動，以說明裡有沒有 SP 消耗為準
  function passive(x) { return !!x.pas && !/耗 \d+ SP/.test(x.d || ''); }
  function elementOf(id) { for (var k in MAGIC_ELEMENT) if (has(MAGIC_ELEMENT[k], id)) return k; return ''; }
  var STYLE_BY_MOVE = null;
  function styleOf(id, schools) {
    if (!STYLE_BY_MOVE) { STYLE_BY_MOVE = {}; ((schools || root.SCHOOLDATA || {}).styles || []).forEach(function (st) { st.moves.forEach(function (m) { if (!STYLE_BY_MOVE[m.id]) STYLE_BY_MOVE[m.id] = st.n; }); }); }
    return STYLE_BY_MOVE[id];
  }
  function skill(x, schools) {
    var c = x.c, s = SKILL_SUB[x.id] || x.sub || '', st;
    if (x.npc && has(['', '特殊', '風', '仙術', '其他', '通用'], s)) s = 'NPC 傳授';   // 沒有專門流派、由 NPC 教的，統一歸這一小類
    if (s === '稱號') return { g: '稱號', s: '稱號' };
    if (s === '大罪' || s === '美德') return { g: '大罪・美德', s: s };
    if (s === '眼') return { g: '眼睛', s: '眼睛' };
    if (RACE_SUB[c] || RACE_SUB[s]) return { g: '種族・體質', s: RACE_SUB[c] || RACE_SUB[s] };
    if ((st = styleOf(x.id, schools))) return { g: '流派招式', s: st };
    if (c === '流派') return { g: '流派招式', s: { '二天一流': '二刀流' }[s] || s || '其他' };
    if (c === '盧恩') return { g: '盧恩', s: s || '盧恩' };
    if (c === '融合技') return { g: '融合技', s: '融合技' };
    if (c === '眷屬' || c === '精神') return { g: '眷屬・精神', s: s || c };
    if (c === '經驗') return { g: '被動', s: '經驗' };
    if (!has(['戰技', '魔法', '被動'], c)) return { g: NONE, s: c };
    if (passive(x) || c === '被動') return { g: '被動', s: s || (c === '魔法' ? '魔力' : '其他') };
    if (c === '魔法' && !s) s = elementOf(x.id);
    return { g: c, s: s || '通用' };
  }

  // ---------- 素材：依材質；「特殊」再依用途拆開 ----------
  var MAT_GROUPS = ['礦石・金屬', '木材', '皮革・皮毛', '布料', '骨牙', '甲殼', '魔石', '藥草', '食材', '靈性素材', '鍊金・進化', '難題寶物', '異界碎片', '信物・紀念'];
  var MAT_RAW = { '礦石': '礦石・金屬', '金屬': '礦石・金屬', '木材': '木材', '皮革': '皮革・皮毛', '皮毛': '皮革・皮毛', '布料': '布料', '絲布': '布料', '骨牙': '骨牙', '甲殼': '甲殼', '魔石': '魔石', '藥草': '藥草', '食材': '食材' };
  var MAT_SPECIAL = [
    ['礦石・金屬', /^vermilion$/],
    ['異界碎片', /^(frag_|memshard$|driftcrystal$)/],
    ['難題寶物', /^(dragonjewel|fireratrobe|swallowcowry|stonebowl|houraibranch)$/],
    ['鍊金・進化', /^(philostone|greatstone|rebirthseed|elderblood|yeouiju|undeadgear|ajaruby|rewindglass|namelesswater|coordsig|silverbox|moltdew|gospel|scripture|relicshard|corepart|elderheart)$/],
    ['信物・紀念', /^(knightbadge|demonbadge|bloodletter|onisake|sj_blindfold)$/],
    ['靈性素材', /^(soulshard|ectoplasm|worldleaf|monsterblood|lakepearl|tengufeather|phantomwisp|sakurapetal|sakuraorb|barriershard|higanpetal|dreamshard|cloudfluff|gravewax|fallenfeather|thunderplume)$/]
  ];
  function material(x) { return { g: MAT_RAW[x.c] || (x.c === '特殊' ? first(MAT_SPECIAL, x.id) : NONE), s: x.c }; }

  // ---------- 魔物：依「在哪裡、怎麼遇到」；首領／獵人是另外的標記，不是分類 ----------
  var MON_GROUPS = ['野外', '地點首領', '懸賞', '地城・塔・九淵', '境界', '事件戰', '試煉・切磋', '追兵・攻城', '眷屬限定'];
  var MON_RULES = [
    ['境界', /^rl_/],
    ['懸賞', /^nb_/],
    ['地城・塔・九淵', /^(st_|jy_|jyb|ug_|mimic$|ws_boss$)/],
    ['試煉・切磋', /^(master_|cc_|ts_|exam|wm_|.*_duel$|.*_spar$|.*_play$|.*gate$|dummy$|shadowself$|seph_self$|cryptguard$|lakeelder$|uq_remnant$|wl_(woodman|pusher|gatekeeper|emeisister|beggarkid|trialmech|trialcorpse)$)/],
    ['追兵・攻城', /^(hunter\d|siege_|purge_|hf_(pursuer|paladin)|townguard$|caravanguard$|royalknight$|knightcaptain$|courtmage$)/],
    ['地點首領', /^(wl_(white|black|butcher|swordmad|shanjun|hanba|taotie|huapi|evil_jiao)|jadeguard|oldlord|elderdragon|shuten|alhe|elderbeast|elderheir|dh_lindworm|sd_leviathan)$/],
    ['事件戰', /^(inc_|shade_|saigyou$|outershade$|fugitive$|poacher|vampcount$|gashadokuro$|hyakki$|wl_taoist$|vaultgolem$)/],
    ['眷屬限定', /^(doll_|fw_|tr_|al_zombie$|saiba_|sd_levi_f$|bobo$|mumi$|bigslime$|giantrat$|hornedking$|twinhound$|cerberus$|flamewolf$|kingslime$|deathknight$|highfairy$|venomkin$|gaiagolem$|tidelord$|nightmare$|biggob$|goblinking$|koboldchief$|fairyqueen$|ratking$|skyrabbit$|spiderqueen$|seadragon$|crabking$|tenko$)/]
  ];
  function monster(x) { return { g: x.sp && x.sp.length ? '野外' : first(MON_RULES, x.id), s: '' }; }

  // ---------- 流派：依「體系」（在哪個勢力學），遊戲的 kind（武術／法術…）保留當第二個篩選 ----------
  var SCHOOL_GROUPS = ['王國・西大陸', '北大陸', '秋津', '武林', '幻想鄉', '蒼翼', '咒術高專', '獨立'];
  var SCHOOL_IDS = {
    '王國・西大陸': ['kingdom', 'shield', 'kisou', 'choukyu', 'saikou', 'kage'],
    '北大陸': ['kensei', 'dankou', 'kyofu', 'tatefu', 'hakuga', 'ginki'],
    '秋津': ['akitsu', 'yukine', 'onmyou'],
    '武林': ['shaolin', 'wudang', 'huashan', 'emei', 'beggar', 'tang', 'maoshan', 'tao', 'yangjia'],
    '幻想鄉': ['konpaku', 'izayoi', 'qigong', 'scarlet', 'hakurou', 'shichiyou', 'yakumo', 'cirno', 'suika', 'kokoro'],
    '蒼翼': ['ragna', 'jin', 'susanoo', 'hakumen', 'hazama', 'terumi', 'mai', 'noel', 'jubei', 'es', 'nine', 'celica'],
    '獨立': ['nitou', 'wmaster', 'spider', 'muga', 'kurumi']
  };
  function school(x) {
    if (/^jj_/.test(x.id)) return { g: '咒術高專', s: x.kind };
    for (var k in SCHOOL_IDS) if (has(SCHOOL_IDS[k], x.id)) return { g: k, s: x.kind };
    return { g: NONE, s: x.kind };
  }

  // ---------- 蒼翼流派的招式不花 SP，改用必殺條（白面除外）；不是的回傳 '' ----------
  var HEAT_SUPER = ['rg_carnage', 'rg_devour', 'jn_touga', 'jn_hyouyoku', 'jn_yukikaze', 'su_kishin', 'su_masou', 'su_ensa', 'hz_jayoku', 'hz_mizuchi', 'hz_orochi',
    'tr_messenga', 'tr_soutenjin', 'tr_burensen', 'tr_zanrouga', 'tr_renshouga', 'mai_dankuu', 'mai_rikka', 'nl_fenrir', 'nl_rain', 'jb_senju', 'jb_niou', 'jb_sarenjin',
    'es_palomides', 'es_galahad', 'es_percival', 'nin_flame', 'nin_nova', 'nin_azurite', 'cl_armure', 'cl_sabre', 'cl_casque'];
  function heat(id) {
    if (!/^(rg|jn|su|hz|tr|mai|nl|jb|es|nin|cl)_/.test(id) || /^cl_(sword|thorn|imitate)$/.test(id)) return '';   // cl_sword、cl_thorn、cl_imitate 是克萊兒教的，不是雪莉佳
    return id === 'tr_fuuenjin' ? '必殺條 50 以上' : has(HEAT_SUPER, id) ? '必殺條 50' : '集必殺條';
  }

  // ---------- 稱號：依「為什麼拿到」 ----------
  var TITLE_GROUPS = ['真覺醒', '身分・名聲', '討伐', '異變・奇遇', '組織・信仰', '奧義傳人', '境界', '處決紀錄', '生涯成就', '活動'];
  var TITLE_RAW = { '真覺醒': '真覺醒', '身分・名聲': '身分・名聲', '閻魔審判': '身分・名聲', '爵位': '身分・名聲', '守矢信仰': '組織・信仰', '獵人': '組織・信仰', '學院': '組織・信仰', '書籍': '生涯成就', '奧義傳人': '奧義傳人', '境界武器': '境界', '處決紀錄': '處決紀錄' };
  var TITLE_RULES = [
    ['活動', /^t2_(sj_|spider|ck_|ny)/],
    ['境界', /^t2_(armament|letgo|beast|abyss|drifter|observer)$/],
    ['討伐', /^(n_dragonslayer|n_beastslayer|n_jiuyuan|n_levi|n_alhe|n_oniyaraii|n_hunterofdead|n_thronebreaker|t2_jy5|t2_mimic|t2_silence)$/],
    ['異變・奇遇', /^(n_tewiluck|n_hyakki|n_muen|n_yuuka|n_recorded|n_koishi|n_hourai)$/],
    ['生涯成就', /^t2_(kg_.*|combo|about|siegecastle|broke|nemesis|sleep|siegefort|fortlord|astral)$/]
  ];
  function title(x) { var g = first(TITLE_RULES, x.id); return { g: g !== NONE ? g : (TITLE_RAW[x.g] || NONE), s: x.g }; }

  // ---------- 物品：遊戲沒有分類，由 itemdata.js 的 c 決定，只能用這幾類 ----------
  var ITEM_GROUPS = ['回復', '體力', '增益', '探索', '特產', '特殊'];
  function item(x) { return { g: has(ITEM_GROUPS, x.c) ? x.c : NONE, s: '' }; }

  var T = { NONE: NONE, skill: skill, passive: passive, material: material, monster: monster, school: school, title: title, item: item, heat: heat,
    GROUPS: { skill: SKILL_GROUPS, material: MAT_GROUPS, monster: MON_GROUPS, school: SCHOOL_GROUPS, title: TITLE_GROUPS, item: ITEM_GROUPS } };
  root.TAXONOMY = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
