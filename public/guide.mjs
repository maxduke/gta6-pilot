import {tips,trophies,sequences,goalsList} from './library.mjs'
import {story} from './story.mjs'
export const stages = ['尚未定位','已解锁 Pipework','已完成 Feng Shui','已完成 Day Release','已开始 Tourist Trap','Coming Home · 接人','Coming Home · 酒吧','已完成 Down to Earth','第一章 · 自由探索','已开始 Recalibration','Day Release · 派对']
export const chapters=['','第一章','第二章','第三章','第四章','第五章','通关后']
const milestones=[
  ['初到 Starlet Motel','已完成 Girl’s Trip','已完成 Coffee Break','准备 Checking Out'],
  ['已完成 Dealer’s Choice','已完成 Mami Knows Best','筹备 The Cartel Heist'],
  ['入住 Y Hotel','已完成 Lawyer Up','已完成 Party Hard','已开始 Power Play','已完成 VCIA Takedown'],
  ['初到新住所','已完成 Taking Liberties','已完成 Honest Abe','已开始 Protective Custody','The End of the Road'],
  ['自由探索与补完']
]

stages[55]='已完成 Operation Savage Glory'
// Keep the original stage IDs for saved games and exported backups.
export const order=[0,8,1,2,5,6,7,10,3,9,4]
export const orders=[[],order]
for(const [index,labels] of milestones.entries()){
  const chapter=index+2
  orders[chapter]=[0,...labels.map((label,k)=>{
    const id=chapter*10+k
    stages[id]=label
    return id
  })]
}
orders[5].splice(3,0,55)
export const places={
  trailer:'唐尼的拖车',yardSale:'庭院旧货摊',bayside:'Bayside 公寓',ufo:'旅馆西北土路',
  garage:'蝴蝶结车库',water:'水务大楼',
  cal:'卡尔家',gambit:'甘比特湾',kenton:'肯顿潜水店',skeeter:'斯基特酒吧',lake:'棉口湖',
  motel:'星光旅馆',moses:'汽配店',farm:'农场',mud:'泥地俱乐部',port:'港镇',kalaga:'卡拉加山',
  pawn:'当铺',bowling:'保龄球馆',capri:'卡普里',salton:'萨尔顿',cuba:'小古巴',
  hotel:'Y 酒店',beach:'海洋海滩',court:'庭院酒吧',mill:'米尔波特',perle:'拉佩尔',gym:'健身房',airport:'机场',
  pent:'顶层住所',plaza:'帕诺斯广场',
  home:'杰森家附近',south:'南部商圈',town:'Key Lento 镇内',north:'北部酒吧',
  gate:'Hamlet 监狱',bay:'Watson Bay',city:'Vice City 西南',center:'社区中心',tower:'研发塔',swamp:'沼泽区'
}
export const modes = ['极简防剧透','标准防剧透','完整攻略']
const firstChapter = [
  {
    "id": "rum",
    "place": "home",
    "name": "帮雪莉买朗姆酒",
    "en": "Get Shirley’s Rum",
    "minimal": "邻居的第一件委托",
    "hint": "解锁 Pipework 后，在家附近留意招呼声",
    "early": "先完成这项，给后续委托留出一天",
    "extra": "可以顺便询问店里的鸟叫声，得到一条额外线索。两件委托均不影响奖杯或 100% 完成度。",
    "slug": "get-shirleys-rum",
    "stage": 1,
    "route": [
      "杰森家",
      "雪莉家门口",
      "Three Sheets 酒铺",
      "把酒交还"
    ],
    "steps": [
      "切换到杰森，回家附近听雪莉招呼，走近接下委托。",
      "到南边 Three Sheets Liquor，和店员交谈取酒。",
      "离店前可以追问鸟叫声，然后回去把酒交给雪莉。"
    ]
  },
  {
    "id": "scooter",
    "place": "home",
    "name": "取回代步车",
    "en": "Steal the Scooter",
    "minimal": "邻居的第二件委托",
    "hint": "送完酒后，约隔一个游戏日再回来",
    "early": "前一项完成约一天后再回来",
    "extra": "这项没有额外物质奖励，重点是体验后续剧情。",
    "slug": "steal-the-scooter",
    "stage": 1,
    "route": [
      "雪莉家",
      "水对岸车道",
      "楼梯旁",
      "雪莉家内"
    ],
    "steps": [
      "送酒后约隔一个游戏日回雪莉家，等她再次招呼。",
      "接受第二件委托，绕到水对岸，在楼梯旁的车道找代步车。",
      "将车送进雪莉家，确认任务结算。"
    ]
  },
  {
    "id": "repairs",
    "place": "home",
    "stage": 2,
    "source": [
      "GTA 6 Notebook",
      "https://gta6notebook.com/walkthrough/coming-home/"
    ],
    "name": "接人前把家修好",
    "en": "House repairs",
    "minimal": "出门前检查四处修缮",
    "hint": "卧室墙面、楼梯、屋顶和健身阳台栏杆",
    "early": "别漏掉屋顶和阳台栏杆",
    "extra": "露西娅回来后会留意房子的变化。",
    "route": [
      "卧室",
      "楼梯",
      "屋顶",
      "阳台"
    ],
    "steps": [
      "补好卧室墙面，再刷漆。",
      "修好楼梯，去屋外找梯子上屋顶修补。",
      "检查健身器材所在阳台，修好栏杆。"
    ]
  },
  {
    "id": "pickup",
    "place": "gate",
    "stage": 5,
    "source": [
      "GTA 6 Notebook",
      "https://gta6notebook.com/walkthrough/coming-home/"
    ],
    "name": "准时去接露西娅",
    "en": "Coming Home · Hamlet",
    "minimal": "留意接人时间",
    "hint": "看手机时间，衣服放进后备厢就出发",
    "early": "别等到最后一刻，先按任务提示抵达",
    "extra": "迟到可能让她独自搭车回去，错过这段互动。",
    "route": [
      "后备厢",
      "Hamlet 监狱",
      "接待处"
    ],
    "steps": [
      "带上放好衣服的车，留意游戏手机时间，按当次任务提示出发。",
      "抵达 Hamlet 监狱后去接待处和警卫交谈。",
      "接到人后一起走向停车场，先停在副驾驶一侧。"
    ]
  },
  {
    "id": "door",
    "place": "gate",
    "stage": 5,
    "source": [
      "Digital Nexus",
      "https://digitalnexus.pl/en/gta-6/lucia-reacts-to-cars/"
    ],
    "name": "帮露西娅开车门",
    "en": "Coming Home · Passenger door",
    "minimal": "先去副驾开门",
    "hint": "走回车旁时，先绕到副驾驶侧，别直接上车",
    "early": "对方上车前，在副驾车门旁看互动提示",
    "extra": "这是本场景的小互动。她对不同接送车辆也可能有不同台词。",
    "route": [
      "接待处",
      "停车场",
      "副驾侧",
      "驾驶位"
    ],
    "steps": [
      "接到露西娅后陪她走回车旁。",
      "绕到副驾一侧，等车门旁出现互动提示，选择替她开门。",
      "等她上车，再回到驾驶位。"
    ]
  },
  {
    "id": "dance",
    "stage": 6,
    "place": "north",
    "source": [
      "VGC",
      "https://www.videogameschronicle.com/guide/gta-6-coming-home-mission-walkthrough/"
    ],
    "name": "接受露西娅的舞蹈邀请",
    "en": "The Rusty Anchor · Dance",
    "minimal": "接受跳舞邀请",
    "hint": "在舞台旁留意邀请，先别急着打台球",
    "early": "邀请出现时选择接受",
    "extra": "一起跳舞能提升感情。",
    "route": [
      "北部酒吧",
      "舞台旁",
      "接受邀请"
    ],
    "steps": [
      "在 The Rusty Anchor 自由交谈时，留意露西娅发出的邀请。",
      "选择接受，走到舞台旁靠近她。",
      "按画面提示一起跳舞，结束后再去找其他朋友。"
    ]
  },
  {
    "id": "iguana",
    "stage": 6,
    "place": "north",
    "source": [
      "VGC",
      "https://www.videogameschronicle.com/guide/gta-6-coming-home-mission-walkthrough/"
    ],
    "name": "找回朗达的鬣蜥",
    "en": "The Rusty Anchor · Rhonda",
    "minimal": "和带宠物的客人聊天",
    "hint": "自由交谈时找 Rhonda，留意街对面的灌木",
    "early": "自由交谈时触发，离开前记得回来交谈",
    "extra": "这是聚会中的可选小故事，建议在找 Mattia 推进流程之前完成。",
    "route": [
      "朗达身边",
      "酒吧门口",
      "对街灌木",
      "返回酒吧"
    ],
    "steps": [
      "与带着大蜥蜴的 Rhonda 对话。",
      "宠物跑掉后走出酒吧，到街对面用专注模式查看灌木，找到后回去交还。"
    ]
  },
  {
    "id": "andy",
    "stage": 6,
    "place": "north",
    "source": [
      "GTA 6 Notebook",
      "https://gta6notebook.com/walkthrough/coming-home/"
    ],
    "name": "听安迪聊往事",
    "en": "The Rusty Anchor · Andy",
    "minimal": "等人时回吧台聊聊",
    "hint": "趁 Mattia 打电话，回吧台和 Andy 交谈",
    "early": "等待期间触发，别跳过自由交谈",
    "extra": "可听到一段额外的人物背景对话。",
    "route": [
      "酒吧后方",
      "吧台",
      "安迪"
    ],
    "steps": [
      "留意酒吧后面打电话的人。",
      "等电话结束的空档，回吧台找 Andy，再和 Brian、Donnie 等人聊聊。"
    ]
  },
  {
    "id": "clock",
    "name": "提前下班",
    "en": "Clock Out",
    "minimal": "留意白天的来电",
    "hint": "电话里接受邀请，游戏内 16:00 前接人",
    "early": "接到电话要当场接受，16:00 前到达",
    "extra": "来电不一定触发。拒绝会跳过这次任务，迟到会失败。步行到场有额外反应，但送她回家仍需要车。",
    "slug": "clock-out",
    "stage": 3,
    "route": [
      "接听电话",
      "社区中心",
      "送她回家"
    ],
    "steps": [
      "Day Release 之后白天留意电话，接听时当场选择接受。",
      "在游戏时间 16:00 前赶到 Key Lento Community Center。",
      "接上露西娅，沿任务导航把她送回家。"
    ],
    "place": "center"
  },
  {
    "id": "clothes",
    "place": "north",
    "name": "帮露西娅取衣服",
    "en": "Get Lucia’s Clothes",
    "minimal": "接听陌生来电",
    "hint": "接到陌生电话后，出发接人前取好衣服",
    "early": "留意陌生来电，出发前准备好衣服",
    "slug": "get-lucias-clothes",
    "stage": 2,
    "route": [
      "接听电话",
      "酒吧柜台",
      "餐桌旁",
      "后备厢"
    ],
    "steps": [
      "接听陌生来电，跟随标记前往北边酒吧。",
      "问酒保安迪在哪，去餐桌边找她拿衣服。",
      "把衣服放进后备厢，接人时开这辆车。"
    ],
    "extra": "完成这项准备可提升与露西娅的感情。"
  },
  {
    "id": "chain",
    "place": "south",
    "name": "为露西娅挑选项链",
    "en": "Buy Lucia a Necklace",
    "minimal": "提前准备一件礼物",
    "hint": "在南边的珠宝店预留 $475",
    "early": "预留 $475，走一趟珠宝店",
    "extra": "除了提升感情，项链还能在第二章用作抵押，提供更轻松的任务路线。",
    "slug": "buy-lucia-a-necklace",
    "stage": 2,
    "route": [
      "南部商圈",
      "理发店旁",
      "珠宝柜台"
    ],
    "steps": [
      "在 Key Lento 南部找到理发店旁的珠宝店。",
      "带够 $475，和店员交谈，确认订制项链。"
    ]
  },
  {
    "id": "flowers",
    "place": "south",
    "name": "买一束花",
    "en": "Buy Flowers",
    "minimal": "顺路去花摊",
    "hint": "任选花束，花摊会送到家",
    "early": "任选花束，花摊会送到家",
    "slug": "buy-flowers",
    "stage": 2,
    "route": [
      "Key Lento 南侧",
      "花摊",
      "送到家"
    ],
    "steps": [
      "到镇子南边的花摊找摊主。",
      "任选一束花，确认购买即可，花店会安排配送。"
    ],
    "extra": "完成这项准备可提升与露西娅的感情。"
  },
  {
    "id": "food",
    "place": "town",
    "name": "采购并送回杂货",
    "en": "Pick up Groceries & Drop Off Groceries",
    "minimal": "补充家里的日用品",
    "hint": "选 3 件标记商品，记得搬进屋里",
    "early": "选 3 件标记商品，记得搬进屋里",
    "slug": "pick-up-groceries",
    "stage": 2,
    "route": [
      "杂货店",
      "后备厢",
      "家中"
    ],
    "steps": [
      "在标记的杂货店选购 3 件带粉色标记的商品，放入后备厢并关好。",
      "回家后手动把东西搬进屋。"
    ],
    "extra": "完成这项准备可提升与露西娅的感情。"
  },
  {
    "id": "hair",
    "place": "south",
    "name": "换个发型",
    "en": "Get The Chop",
    "minimal": "顺路去理发店",
    "hint": "珠宝店旁的理发店，任选新发型",
    "early": "任选新发型，改回去也会收费",
    "slug": "get-the-chop",
    "stage": 2,
    "route": [
      "珠宝店旁",
      "理发店",
      "柜台"
    ],
    "steps": [
      "从珠宝店旁进入理发店，与理发师交谈。",
      "挑一个喜欢的新发型，付费并确认更换。"
    ],
    "extra": "完成这项准备可提升与露西娅的感情。"
  },
  {
    "id": "gold-house",
    "place": "bay",
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · 渔屋",
    "en": "Palmer fishing house",
    "minimal": "黄金收藏 · 渔屋",
    "hint": "Watson Bay 以北，靠近 Grassrivers",
    "early": "海湾北侧的渔屋",
    "route": [
      "Watson Bay",
      "北侧渔屋",
      "电脑房旁"
    ],
    "steps": [
      "在游戏地图上以 Watson Bay 为起点向北查看 Palmer 渔屋。",
      "探索室内时别漏掉电脑房旁边的房间。"
    ],
    "extra": "黄金武器 · La Polilla Negra，可自由探索获取（不限第一章），拾取后永久解锁武器库涂装。"
  },
  {
    "id": "gold-store",
    "place": "bay",
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · 仓库",
    "en": "Palmer fishing warehouse",
    "minimal": "黄金收藏 · 仓库",
    "hint": "Watson Bay 以西，注意与北边渔屋区分",
    "early": "海湾西侧的仓库",
    "route": [
      "Watson Bay",
      "西侧仓库",
      "顶层"
    ],
    "steps": [
      "在 Watson Bay 西侧找 Palmer 渔业仓库。",
      "探索时留意顶层的开口箱子。"
    ],
    "extra": "黄金武器 · Palmer 渔业系列，可自由探索获取（不限第一章），拾取后永久解锁武器库涂装。"
  },
  {
    "id": "gold-yard",
    "place": "city",
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · 船厂",
    "en": "Saber shipyard",
    "minimal": "黄金收藏 · 船厂",
    "hint": "Vice City 西南方向的 Saber 船厂",
    "early": "前往城市西南侧船厂时留意",
    "route": [
      "Vice City 西南",
      "Saber 船厂",
      "白帘后"
    ],
    "steps": [
      "进入 Saber 船厂相关场景后，留意另一栋建筑。",
      "查看白色帘子后面的展示柜。"
    ],
    "extra": "黄金武器 · The Guardian ES18，可自由探索获取（不限第一章），拾取后永久解锁武器库涂装。"
  },
  {
    "id": "gold-tequesta",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · Moneymaker M-10",
    "en": "Moneymaker M-10",
    "minimal": "黄金收藏 · Tequesta 枪店",
    "hint": "在 Tequesta 武器店直接花 $1,730 购买",
    "early": "Tequesta 枪店直接购买",
    "route": [
      "Tequesta 枪店",
      "武器柜台",
      "直接购买"
    ],
    "steps": [
      "前往 Tequesta 的 Guns and Ammo 武器店。",
      "准备 $1,730 直接购入这把黄金版 Mac-10 冲锋枪。"
    ],
    "extra": "开放世界可购黄金武器，解锁后永久存入武器库涂装，不计入章节分母。"
  },
  {
    "id": "gold-junkyard",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · Marabunta Grande KZ-59",
    "en": "Marabunta Grande KZ-59",
    "minimal": "黄金收藏 · Hamlet 废车场",
    "hint": "Hamlet 的 Nova Auto 废车场露天武器箱",
    "early": "Hamlet 废车场内查找开口箱",
    "route": [
      "Hamlet",
      "Nova Auto 废车场",
      "武器箱"
    ],
    "steps": [
      "进入 Hamlet 区域的 Nova Auto 废车场。",
      "在场院中寻找敞开的武器箱并拾取这把黄金 AK 步枪。"
    ],
    "extra": "开放世界黄金武器线索，自由探索即可获取，不计入章节分母。"
  },
  {
    "id": "gold-gallaloko",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · Marabunta Grande Type 9",
    "en": "Marabunta Grande Type 9",
    "minimal": "黄金收藏 · Gallaloko 据点",
    "hint": "Lake Gallaloko 东侧据点办公室墙面",
    "early": "Lake Gallaloko 东侧据点办公室",
    "route": [
      "Lake Gallaloko 东侧",
      "据点建筑",
      "办公室墙面"
    ],
    "steps": [
      "前往 Lake Gallaloko 东边的抢劫据点建筑。",
      "进入办公室检查墙面挂架，拾取黄金版 Type 9 冲锋枪。"
    ],
    "extra": "开放世界黄金武器线索，自由探索即可获取，不计入章节分母。"
  },
  {
    "id": "gold-rockridge",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · San4San Gorse 425",
    "en": "San4San Gorse 425",
    "minimal": "黄金收藏 · Rockridge 公寓",
    "hint": "Rockridge 公寓楼室内厨房台面",
    "early": "Rockridge 公寓厨房台面",
    "route": [
      "Rockridge",
      "公寓楼",
      "厨房台面"
    ],
    "steps": [
      "在 Rockridge 找到可进入的公寓楼。",
      "检查室内厨房台面上的武器箱，拾取玫瑰金霰弹枪。"
    ],
    "extra": "开放世界黄金武器线索，自由探索即可获取，不计入章节分母。"
  },
  {
    "id": "gold-vespucci",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · Kingpin Heathen",
    "en": "Kingpin Heathen",
    "minimal": "黄金收藏 · Vespucci 豪宅",
    "hint": "Vespucci Island 重兵把守的豪宅二楼墙面",
    "early": "Vespucci Island 豪宅二楼",
    "route": [
      "Vespucci Island",
      "清理守卫",
      "二楼墙面"
    ],
    "steps": [
      "攻入 Vespucci Island 守卫严密的豪宅并清理敌人。",
      "上到二楼查看墙面武器架，拿走这把黄金步枪。"
    ],
    "extra": "开放世界黄金武器线索，自由探索即可获取，不计入章节分母。"
  },
  {
    "id": "gold-stockyard",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · San4San K17",
    "en": "San4San K17",
    "minimal": "黄金收藏 · Stockyard 仓库",
    "hint": "Stockyard 抢劫仓库储藏室内",
    "early": "Stockyard 仓库储藏室",
    "route": [
      "Stockyard",
      "抢劫仓库",
      "储藏室"
    ],
    "steps": [
      "前往 Stockyard 的抢劫仓库地点。",
      "在储藏室内搜寻黄金带瞄准镜手枪 San4San K17。"
    ],
    "extra": "开放世界黄金武器线索，自由探索即可获取，不计入章节分母。"
  },
  {
    "id": "gold-knife",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · Tallaloko Knife",
    "en": "Tallaloko Knife",
    "minimal": "黄金收藏 · Tallaloko 解谜",
    "hint": "在 Lake Tallaloko 封闭社区拍下两封隐藏邮件解锁密码房",
    "early": "Lake Tallaloko 封闭社区解谜",
    "route": [
      "Lake Tallaloko",
      "拍下两封邮件",
      "密码小屋"
    ],
    "steps": [
      "探索 Lake Tallaloko 封闭社区，拍下两处隐藏邮件线索获取房间密码。",
      "打开秘密小屋门，取得这把黄金近战匕首。"
    ],
    "extra": "开放世界解谜黄金武器，自由探索即可获取，不计入章节分母。"
  },
  {
    "id": "gold-tyrone",
    "place": null,
    "source": [
      "GTA6.house",
      "https://gta6.house/guides/gta-6-golden-weapons-locations"
    ],
    "name": "黄金武器 · Tyrone’s W-10",
    "en": "Tyrone’s W-10",
    "minimal": "黄金收藏 · Tyrone 支线奖励",
    "hint": "完成 Tyrone 的全部据点支线与最终任务",
    "early": "Tyrone 支线最终奖励",
    "route": [
      "Tyrone 据点线",
      "最终任务",
      "武器奖励"
    ],
    "steps": [
      "依次推进并完成 Tyrone 的非法行动支线系列。",
      "打通最终任务后即可获赠黄金武器 Tyrone’s W-10。"
    ],
    "extra": "支线结局奖励武器，通关后亦可补完，不计入章节分母。"
  },
  {
    "id": "book-shed",
    "place": "home",
    "stage": 8,
    "kind": "book",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "屋下工具棚 · Off the Hook",
    "en": "Off the Hook",
    "minimal": "屋下工具棚的读物",
    "hint": "第一章限定 · 进门后先看右手边。",
    "early": "进门后先看右手边。",
    "route": [
      "杰森家",
      "屋下工具棚",
      "翻阅读物"
    ],
    "steps": [
      "绕到架空屋下方，找到工具棚入口。",
      "进门后先看右手边。打开 Off the Hook 翻阅后再勾选。"
    ],
    "extra": "建议开始 Tourist Trap 前读完。这里只记录这处住宅里的读物，不代表全游戏阅读进度。"
  },
  {
    "id": "book-bed",
    "place": "home",
    "stage": 8,
    "kind": "book",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "卧室床头 · Ashes of Glory",
    "en": "Ashes of Glory",
    "minimal": "卧室床头的读物",
    "hint": "第一章限定 · 查看紧挨床的小桌。",
    "early": "查看紧挨床的小桌。",
    "route": [
      "杰森家",
      "卧室床头",
      "翻阅读物"
    ],
    "steps": [
      "上楼进入杰森卧室，走到床和窗户之间。",
      "查看紧挨床的小桌。打开 Ashes of Glory 翻阅后再勾选。"
    ],
    "extra": "建议开始 Tourist Trap 前读完。这里只记录这处住宅里的读物，不代表全游戏阅读进度。"
  },
  {
    "id": "book-orca",
    "place": "home",
    "stage": 8,
    "kind": "book",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "客厅东窗 · Orca",
    "en": "Orca",
    "minimal": "客厅东窗的读物",
    "hint": "第一章限定 · 检查窗边的小桌，和餐桌上的另一本分开记录。",
    "early": "检查窗边的小桌，和餐桌上的另一本分开记录。",
    "route": [
      "杰森家",
      "客厅东窗",
      "翻阅读物"
    ],
    "steps": [
      "从卧室走进客厅，找到东侧的窗户。",
      "检查窗边的小桌，和餐桌上的另一本分开记录。打开 Orca 翻阅后再勾选。"
    ],
    "extra": "建议开始 Tourist Trap 前读完。这里只记录这处住宅里的读物，不代表全游戏阅读进度。"
  },
  {
    "id": "book-table",
    "place": "home",
    "stage": 8,
    "kind": "book",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "客厅餐桌 · Lethal by Design",
    "en": "Lethal by Design",
    "minimal": "客厅餐桌的读物",
    "hint": "第一章限定 · 沿餐桌查看桌面上的读物。",
    "early": "沿餐桌查看桌面上的读物。",
    "route": [
      "杰森家",
      "客厅餐桌",
      "翻阅读物"
    ],
    "steps": [
      "从窗边转向用餐区。",
      "沿餐桌查看桌面上的读物。打开 Lethal by Design 翻阅后再勾选。"
    ],
    "extra": "建议开始 Tourist Trap 前读完。这里只记录这处住宅里的读物，不代表全游戏阅读进度。"
  },
  {
    "id": "book-deck",
    "place": "home",
    "stage": 8,
    "kind": "book",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "后露台 · Body Copy",
    "en": "Body Copy",
    "minimal": "后露台的读物",
    "hint": "第一章限定 · 在健身器材和哑铃旁边查看。",
    "early": "在健身器材和哑铃旁边查看。",
    "route": [
      "杰森家",
      "后露台",
      "翻阅读物"
    ],
    "steps": [
      "从客厅走到屋后露台。",
      "在健身器材和哑铃旁边查看。打开 Body Copy 翻阅后再勾选。"
    ],
    "extra": "建议开始 Tourist Trap 前读完。这里只记录这处住宅里的读物，不代表全游戏阅读进度。"
  },
  {
    "id": "aimie",
    "place": "north",
    "stage": 8,
    "kind": "local",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "酒吧卡片 · Aimie",
    "en": "Aimie",
    "minimal": "酒吧卡片",
    "hint": "到 The Rusty Anchor 找到 Captain’s Log 房间。",
    "early": "酒吧卡片 · 自由探索时顺路查看",
    "route": [
      "Key Lento",
      "酒吧卡片",
      "Aimie"
    ],
    "steps": [
      "到 The Rusty Anchor 找到 Captain’s Log 房间。",
      "查看附近洗手间的隔间，拾取 Aimie 卡。"
    ],
    "extra": "顺路收集即可，尚无明确的第一章截止证据。"
  },
  {
    "id": "thelma",
    "place": "tower",
    "stage": 8,
    "kind": "local",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "塔顶卡片 · Thelma",
    "en": "Thelma",
    "minimal": "塔顶卡片",
    "hint": "沿 Sunset Drive 找到 Badger R&D Tower，上到最高处。",
    "early": "塔顶卡片 · 自由探索时顺路查看",
    "route": [
      "Key Lento",
      "塔顶卡片",
      "Thelma"
    ],
    "steps": [
      "沿 Sunset Drive 找到 Badger R&D Tower，上到最高处。",
      "进入控制室，查看室内的 Thelma 卡。"
    ],
    "extra": "顺路收集即可，尚无明确的第一章截止证据。"
  },
  {
    "id": "danny",
    "place": "tower",
    "stage": 8,
    "kind": "local",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "阳台卡片 · Danny McLean",
    "en": "Danny McLean",
    "minimal": "阳台卡片",
    "hint": "到 Badger R&D Tower 的上层外阳台。",
    "early": "阳台卡片 · 自由探索时顺路查看",
    "route": [
      "Key Lento",
      "阳台卡片",
      "Danny McLean"
    ],
    "steps": [
      "到 Badger R&D Tower 的上层外阳台。",
      "找黄色电话亭，检查里面的 Danny McLean 卡。"
    ],
    "extra": "顺路收集即可，尚无明确的第一章截止证据。"
  },
  {
    "id": "prom",
    "place": "town",
    "stage": 8,
    "kind": "local",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "路边换书点 · Killer Prom",
    "en": "Killer Prom",
    "minimal": "路边换书点",
    "hint": "沿着 Dolphin Drive 走，留意路边的换书设施。",
    "early": "路边换书点 · 自由探索时顺路查看",
    "route": [
      "Key Lento",
      "路边换书点",
      "Killer Prom"
    ],
    "steps": [
      "沿着 Dolphin Drive 走，留意路边的换书设施。",
      "靠近后互动，查看 Killer Prom。"
    ],
    "extra": "顺路收集即可，尚无明确的第一章截止证据。"
  },
  {
    "id": "scan",
    "place": "south",
    "stage": 8,
    "kind": "local",
    "source": [
      "GTA Dojo",
      "https://gtadojo.com/guides/key-lento-collectibles"
    ],
    "name": "西南角铭牌 · Fatal Incursion Plaque",
    "en": "Fatal Incursion Plaque",
    "minimal": "西南角铭牌",
    "hint": "沿海岸走到岛的西南端，靠近水边。",
    "early": "西南角铭牌 · 自由探索时顺路查看",
    "route": [
      "Key Lento",
      "西南角铭牌",
      "Fatal Incursion Plaque"
    ],
    "steps": [
      "沿海岸走到岛的西南端，靠近水边。",
      "找到纪念铭牌后，打开手机上的 WAiNK 完成扫描。"
    ],
    "extra": "顺路收集即可，尚无明确的第一章截止证据。"
  },
  {
    "id": "meditate",
    "also": ["PowerPyx", "https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap"],
    "stage": 7,
    "place": "home",
    "name": "陪露西娅晨间冥想",
    "minimal": "次日早晨留在家中",
    "en": "Meditate with Lucia",
    "source": [
      "GTA Guide",
      "https://gta.guide/gta-6/guides/meditation-spots"
    ],
    "hint": "Down to Earth 次日先去厨房，别直接出门",
    "early": "早餐时留意对话，跟到健身阳台",
    "route": [
      "杰森家",
      "厨房",
      "健身阳台"
    ],
    "steps": [
      "次日早上用杰森到厨房和露西娅聊天。",
      "听到冥想邀请时答应，跟她到阳台的健身器材旁。",
      "靠近时选择一起冥想，按提示完成呼吸练习。"
    ],
    "extra": "建议先体验家中互动。攻略对这一处是否影响奖杯有分歧，游戏完成度只需 18 处中的 15 处。"
  },
  {
    "id": "swamp",
    "stage": 7,
    "place": "swamp",
    "name": "找齐沼泽的四处遗失包裹",
    "minimal": "由南向北查完四个区域",
    "en": "Find the Lost Drugs",
    "slug": "find-the-lost-drugs",
    "hint": "接到电话后先看地图，建议 Clear Skies 前完成",
    "early": "留意闪光和提示音，最北边的空包不算完成",
    "route": [
      "休闲区",
      "烧毁的房屋",
      "Pelican Valley",
      "Thorpe"
    ],
    "steps": [
      "接到任务电话后看地图的四个搜索圈。最南边先看海滩树上，再查南边码头尽头的水里。",
      "第二圈检查南岸烧毁的房屋前、北岸单独一栋屋内和西南角滑梯旁的蓝色儿童池。",
      "第三圈在鳄鱼出没处附近找两件相邻的包裹，靠近时注意黄色闪光与提示音。",
      "最北圈检查棚屋。门口的包裹是空的，进入室内拿到任务物品，确认搜索目标消失。",
      "保留背包，按任务标记完成交付。"
    ],
    "extra": "如果想保留交给 Donnie 的选项，建议在 Clear Skies 之前交付。"
  }
]
export const items=[...firstChapter.map(i=>({...i,chapter:1})),...story].sort((a,b)=>
  a.chapter-b.chapter||orders[a.chapter].indexOf(a.stage)-orders[b.chapter].indexOf(b.stage))
export const initial={chapter:1,stage:0,resume:{},mode:1,marks:{},stars:[],counts:{}}
export function selectChapter(s,chapter){
  s.resume[s.chapter]=s.stage
  s.chapter=chapter
  s.stage=s.resume[chapter]??0
}
export function restore(raw){
  const {chapter=1,stage,resume={},mode,marks,stars,counts={}}=JSON.parse(raw)
  const itemIds=new Set(items.map(i=>i.id))
  const trophyIds=new Set(trophies.map(i=>i.id))
  const tipIds=new Set(tips.map((_,k)=>'tip-'+k))
  const goalIds=new Set(goalsList.map(row=>row[0]))
  const valid=(c,id)=>Number.isInteger(c)&&orders[c]?.includes(id)
  if(!valid(chapter,stage)||!Number.isInteger(mode)||!modes[mode]||
    !resume||typeof resume!=='object'||Array.isArray(resume)||
    !Object.entries(resume).every(([c,id])=>String(Number(c))===c&&valid(Number(c),id))||
    !counts||typeof counts!=='object'||Array.isArray(counts)||
    !Object.entries(counts).every(([id,n])=>goalIds.has(id)&&Number.isInteger(n)&&n>=0&&n<=999999999)||
    !marks||typeof marks!=='object'||Array.isArray(marks)||
    !Object.entries(marks).every(([id,m])=>(itemIds.has(id)&&['done','skip'].includes(m))||(trophyIds.has(id)&&m==='done'))||
    !Array.isArray(stars)||!stars.every(id=>itemIds.has(id)||tipIds.has(id))) throw Error('无效进度')
  return {chapter,stage,resume,mode,marks,stars:[...new Set(stars)],counts}
}
export function isKey(i){
  if(i.kind==='key'||i.kind==='scene')return true
  return i.chapter===1&&i.stage&&i.stage!==2&&(!i.kind||i.kind==='book')
}
export function group(i,s){
  if(s.marks[i.id])return s.marks[i.id]
  if(!i.stage)return 'collect'
  const sequence=orders[i.chapter]
  const at=sequence.indexOf(s.stage),start=sequence.indexOf(i.stage)
  if(s.stage&&start>at)return 'later'
  if(i.kind==='local')return 'local'
  if(i.kind==='book')return at>=sequence.indexOf(9)?'past':'books'
  if(i.until&&at>=sequence.indexOf(i.until))return 'review'
  if(i.kind==='scene')return at>start?'review':'scene'
  if(i.kind==='key')return 'important'
  if(i.kind==='tip')return 'tips'
  if(i.id==='swamp'&&[10,3].includes(s.stage))return 'morning'
  if(i.stage===1)return [9,4].includes(s.stage)?'past':'risk'
  if(i.stage===3)return at>order.indexOf(3)?'review':'timed'
  if(at>start)return 'review'
  return {2:'optional',5:'pickup',6:'party',7:'morning'}[i.stage]
}
export function check(s){
  return items.filter(i=>{
    if(i.chapter!==s.chapter)return false
    const g=group(i,s)
    if(g==='later'){
      if(s.stage===2&&i.stage===5||s.stage===5&&i.stage===6)return true
      const next=orders[s.chapter][orders[s.chapter].indexOf(s.stage)+1]
      return i.stage===next&&(i.kind==='key'||i.kind==='scene'||['clock','meditate'].includes(i.id))
    }
    return ['risk','timed','past','pickup','party','books','morning','important','scene'].includes(g)
  })
}

// A short route for each milestone, including optional preparations before a transition.
const focus={
  8:['book-shed','book-bed','book-orca'],1:['rum','scooter'],2:['repairs','clothes','chain'],
  5:['pickup','door'],6:['dance','iguana','andy'],7:['meditate','swamp','return-save'],
  10:['shades','yacht','candles'],3:['clock','ring','donnie-revolver','swamp'],9:['cal-grill'],4:['handoff','jacket'],
  20:['collateral','nurse','motel-help'],21:['vehicle','kyle-two'],22:['impound','bret'],23:['motel-help','motel-vicki','motel-bryson','motel-wizard','motel-victor','impound','checkout'],
  30:['race-start','mentor','yago','growler'],31:['yago','lorena','halifax'],32:['yago','growler','halifax','cartel'],
  40:['pool','eddie'],41:['shayna','date'],42:['shayna','felipe','nola'],43:['shayna','tracy','airport'],
  44:['cafe','sunset'],50:['retreat','spa'],51:['mattia','hospital','vinny','restore-world'],
  55:['law-office'],52:['fee-five','final-savings','profile','postpone'],53:['eight-ball','plaza','deal'],54:['final-choice']
}
export function suggestions(s){
  if(!s.stage&&s.chapter!==6)return []
  const preferred=focus[s.stage]||[]
  const pool=s.chapter===6?items.filter(i=>i.chapter===6&&!s.marks[i.id]):check(s)
  const first=preferred.map(id=>items.find(i=>i.id===id)).filter(i=>!s.marks[i.id])
  return [...new Set([...first,...pool])].filter(i=>!['past','later','review'].includes(group(i,s))).slice(0,3)
}

export const byId=Object.fromEntries(items.map(i=>[i.id,i]))
export const missions=sequences.map(([name,...sections])=>{
  const parts=sections.map(ids=>ids?ids.split(' ').map(id=>byId[id]):[])
  const {chapter,stage,id}=parts[1][0]
  return {name,chapter,stage,id,parts}
})
for(const i of items){
  if(!i.stage||i.chapter===6||missions.some(m=>m.parts.some(part=>part.includes(i))))continue
  missions.push({name:i.en,id:i.id,chapter:i.chapter,stage:i.stage,parts:[[],[i],[]]})
}
export function risk(i){
  if(i.id==='arthur-hat')return '建议提前'
  if(['donnie-revolver','cpd-shotgun','gil-pistol','monty-pistol'].includes(i.id))return '截止待核实'
  if(['rum','scooter','felipe','donnie-shades'].includes(i.id))return '本周目可错过'
  if(['clock','ring','shayna','yago','hospital','pickup'].includes(i.id))return '限时'
  if(['halifax','impound','roomfee'].includes(i.id))return '可回访'
  if(i.id==='calfish')return '可补做'
  if(!i.stage)return '待核实'
  if(i.chapter===6)return '统计'
  if(i.kind==='local')return '顺路'
  if(i.kind==='book'||i.id.startsWith('motel-')||i.id.startsWith('apt-'))return '住所限定'
  if(i.stage===2)return '接人前'
  if(i.kind==='scene'||[5,6].includes(i.stage))return '场景限定'
  return isKey(i)?'推进前核对':'提示'
}
export function warnings(s,chapter,stage){
  if(!s.stage||s.chapter===6||chapter<s.chapter)return []
  const seq=orders[s.chapter],start=seq.indexOf(s.stage)
  const end=chapter===s.chapter?seq.indexOf(stage):seq.length
  if(end<=start)return []
  return items.filter(i=>{
    if(i.chapter!==s.chapter||!i.stage||s.marks[i.id]||seq.indexOf(i.stage)>=end)return false
    if(['review','past'].includes(group(i,s)))return false
    if(!isKey(i)&&!(i.stage===2&&!i.kind)&&!i.until)return false
    return chapter>s.chapter||['review','past'].includes(group(i,{...s,stage}))
  })
}
