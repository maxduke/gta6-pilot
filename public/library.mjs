// IDs are part of exported progress. Keep them stable when changing display names.
export const topics={
  '钱与储蓄':'family checkout fee-four fee-five final-savings yago mud',
  '感情与互动':'repairs clothes chain flowers food door dance meditate nurse date',
  '车辆与改装':'vehicle impound mentor growler showroom bike gift-return',
  '服饰与奖励':'hair shades jacket ring clothing nola felipe donnie-revolver donnie-shades cpd-shotgun gil-pistol monty-pistol',
  '探索与彩蛋':'joy kirk effigy kirk-end tourists trophy-room candles tracy arthur-hat apt-pricks apt-passion lobby-card ajax-card ajax-book ufo-event',
  '选择与结局':'halifax mattia profile postpone deal final-choice',
  '100% 补完':'stats optional-count diving-count read-count scan-count games-count race-count job-count store-count value-count style-count stunt-count other-count'
}
export const awards={
  '主线':'完成开场钓鱼任务|第一章结束|第二章结束|第三章结束|第四章结束|完成最终任务|完成 Breakfast Run|完成 The Cartel Heist|完成 Child’s Play|完成 Headliners|完成 VCIA Takedown|完成 Operation Savage Glory',
  '支线':'在钓鱼挑战中胜过卡尔|完成肯顿最终任务|完成安迪最终任务|完成比利最终任务|完成兰迪最终任务|完成泰隆最终任务|完成布雷特的独特动物目标|完成 8 条陌生人任务线',
  '活动':'游戏统计达到 100%|完成 250 项特技|全部靶场挑战金牌|每种活动都试一次|在各地点赢下无人机比赛|赢下 20 场不同比赛|Stick Fiddler · 完整通关一款电子游戏|冥想点奖杯 · 首章家庭互动建议提前体验，是否必需有分歧|完成 50 个挑战|两位主角力量练满|通过选择塑造个人档案',
  '探索':'清除全图迷雾|扫描 100 个地点|集齐 3 套收藏卡|发现 100 辆车|在海洋海滩高处喝鸡尾酒',
  '世界事件':'Hot Together · 双人甩掉四星通缉|Retail Therapy · 双人连续抢劫三家商店|Sneakthief · 无声抢劫珠宝店|Maximum Withdrawal · 抢劫 5 座金库并逃脱|A Classic Blitz Play · 抢劫运钞车并逃脱|Pest Control · 攻破各帮派据点|保龄球馆三件贵重品|累计处理 25 万标记钞票|Catch Me If You Can · 机场盗取登机桥客机起飞|Challenging Tank · Rhino 坦克事件（Mile Zero 空军基地）|Capital Offense · 从车行展厅破窗冲出|Gunslinger · 单次专注模式击倒 5 名敌人|Ten Pin · 驾车近战攻击击倒目标',
  '消费':'商店累计消费 10 万|购齐可买的车库|登记 10 辆车',
  '隐藏':'Bad Luck, I Guess · 社区线索 · 第三章 Credit Check 后，露西娅单独重访小古巴序章贷款店，留意徒步离场条件|The Truth Is Out There · 凌晨 2 点后独自到星光旅馆西北土路，留意闪灯车辆',
  '白金':'其余 54 项全部解锁后核对平台白金'
}
export const trophies=Object.entries(awards).flatMap(([section,names],k)=>names.split('|').map((label,n)=>({id:'award-'+k+'-'+n,label,section})))
export const tips=[
  ['任务图标不见了','打开游戏地图，在左侧索引向右查看故事任务。先看上方必做目标，再看下面的可选任务。清掉上一次的地图筛选，选中任务设置导航。',0],
  ['短信太多，谁在等我回复？','打开游戏手机的 Reminders（提醒）。PS5 默认按方向键上，再按方块。优先找等你回复的联系人，出现沙漏先处理。',0],
  ['附近地点快速导航','PS5 默认长按方向键下，选中附近的商店、任务或标记后按 R3。远处目标用地图索引分类查找。',0],
  ['快速旅行怎么跳过车程？','先设目的地，再叫出租车或用已解锁的 RydeMe 约车。上车面向司机按住 L2 / LT，再长按 △ / Y 跳过路程。除车费外还需支付跳程费，确认前看报价。',1],
  ['车停得太远，怎么取回？','游戏手机解锁 Scooter Bros 后，选个人车辆查看配送价格。确认后看小地图找车。临时停进车库和正式登记是两回事，想长期保留先到 Pay ’n’ Spray 查看 Register。',0],
  ['路过就能补图鉴','长按方向键上调出 WAiNK 扫描车辆。看见陌生动物时用望远镜对准，按住 R1 / RB 观察。打开界面设置里的通知，确认是否新增记录。',1],
  ['家庭储蓄能转回吗？','Family Savings 转入后无法当作活期余额取出。先在 BuckMe 核对当前任务要求的账户和金额，预留支出，再另存一格决定转多少。',1],
  ['怎样提升体力？','Coffee Break 后买健身房会员并邀请伴侣同行，练力量器械或壶铃可同步提升两人力量（跑步机与单车不涨力量，有助解锁 Personal Best 奖杯）。训练后补充蛋白质有助缩短恢复时间。',1],
  ['读档后怎样回退清单？','点顶部的进度按钮，选读档时所在的节点。已有勾选会保留，回到「已完成」或「已跳过」撤销需要重做的事项。尝试分支前可在设置导出备份。'],
  ['泥地比赛能赚多少？','在泥地俱乐部选比赛时，先看报名费和租车费。用最高奖金减去这两项才是本场理论净收益。还没熟悉赛道时，选入场成本低的场次。',2],
  ['留钱还是转入家庭储蓄？','先查任务要求的活期余额，再扣掉想保留的购车和旅行预算。转入家庭储蓄前单独存档，别把家庭储蓄算进随时能花的钱。',1],
  ['奖杯和 100% 为什么对不上？','奖杯和完成度用不同阈值。例如赢下 20 场不同比赛对应竞速奖杯，游戏完成度要求 30 场。以两份统计分别核对。',[3,5]],
  ['没有任务重玩，怎么防错过？','游戏共有 15 个手动存档槽，但没有任务重玩和章节选择功能。进入章末节点或关键任务前建议另存一格；另外开启作弊码会禁用奖杯，打奖杯前请保持关闭。',1]
]
export const tipSources=[
  ['Push Square','https://www.pushsquare.com/guides/gta-6-tips-and-tricks-you-need-to-know'],
  ['PowerPyx','https://www.powerpyx.com/gta-6-tips-tricks/'],
  ['All Things How','https://allthings.how/gta-6-how-to-make-money-early/'],
  ['PowerPyx 奖杯指南','https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap'],
  ['GTA Vice Guides','https://www.gtaviceguides.com/guides/gta-6-trophies/'],
  ['PowerPyx 完成度','https://www.powerpyx.com/gta-6-100-completion-checklist-guide/']
]
export const prerequisites={
  scooter:['rum'], 'kenton-return':['dive'],maritime:['dive','kenton-return'],
  effigy:['kirk'],'kirk-end':['effigy'],'kyle-two':['kyle-one'],buddy:['kyle-one','kyle-two'],
  mentor:['race-start'],yago:['race-start','mentor'],halifax:['capri'],
  'lorena-again':['lorena'],eddie:['pool'],'gift-return':['felipe'],
  hospital:['mattia'],'restore-world':['vinny','mattia'],'law-office':['restore-world'],
  'fee-five':['law-office'],postpone:['fee-five']
}
// Three columns describe preparation, the scene and the last check.
export const sequences=[
  ['Coming Home','repairs clothes chain flowers food hair','pickup door','iguana dance andy'],
  ['Day Release','','shades yacht','candles'],
  ['Recalibration','return-save rum scooter','cal-grill',''],
  ['Home Sweet Home','','handoff','jacket'],
  ['Don Gone','','donnie-revolver donnie-shades',''],
  ['Checking Out','motel-help motel-vicki motel-bryson motel-wizard motel-victor impound','checkout',''],
  ['Dubious Provenance','','capri','halifax'],
  ['The Cartel Heist','apt-pricks apt-passion lobby-card growler halifax yago prep','cartel',''],
  ['Power Play','felipe','tracy',''],
  ['Sunset','cafe','sunset',''],
  ['VC Baby','','mattia','hospital'],
  ['Operation Savage Glory','vinny mattia','restore-world','law-office'],
  ['Protective Custody','fee-five final-savings profile postpone','eight-ball plaza','deal']
]

export const targets={
  '主线与任务':[
    ['story','主线通关',1],['optional','可选任务',100],['gang','帮派据点',39],['bank','银行',22],
    ['loan','贷款店',7],['smash','Smash ’N’ Grabs',34],['stores','Stick Ups',50],
    ['narcotics','Narcotics 金额',100000],['jewelry','珠宝金额',100000],['bills','标记钞票金额',250000],
    ['vault','金库',8],['vehicles','车辆金额',200000]
  ],
  '探索与活动':[
    ['kenton','肯顿套组',5],['cards','完整卡组',15],['locations','地点扫描',100],['underwater','水下发现',33],
    ['reading','读物',30],['meditation','冥想点',15],['birds','火烈鸟',100],['playlists','歌单',2],
    ['styles','造型',70],['races','不同比赛胜利',30],['raceGold','赛车挑战金牌',10],['range','靶场金牌',42],
    ['games','电子游戏',4],['pool','台球对手',5],['golf','迷你高尔夫地点',2],['basketball','篮架',90],
    ['drones','无人机计时',42],['stunts','特技',300],['challenges','挑战',70],['bret','布雷特套组',15]
  ],
  '发现':[['models','基础车型',200],['standard','标准武器图鉴',50],['animals','动物',100]]
}
export const goalsList=Object.values(targets).flat()
