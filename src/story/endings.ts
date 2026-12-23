import type { EndingId, GameState } from '../core/types';
export interface Ending {
  id: EndingId;
  name: string;
  seal: string;
  poem: string[];
  hint: string;
}
export const endings: Ending[] = [
  {
    id: 'E01',
    name: '稳妥上岸',
    seal: '踏浪成岸',
    poem: [
      '合上最后一本真题的那天傍晚，',
      '图书馆外下着干净的小雨。',
      '你把准考证折好放进衣兜，',
      '原来真的能靠一笔一画走过那道窄门。',
    ],
    hint: '沿着书山前行，守住你自己的节奏。',
  },
  {
    id: 'E02',
    name: '书山二战',
    seal: '再叩山门',
    poem: [
      '离红线只差几分的那天，你没有哭太久。',
      '租来的小屋灯又亮到凌晨两点，',
      '你把撕掉的日历重新贴回墙上——',
      '这座山，你决定再爬一次。',
    ],
    hint: '离红线差了一点，但灯仍然亮着。',
  },
  {
    id: 'E03',
    name: '学术灯塔',
    seal: '格物微光',
    poem: [
      '别人赶着去抢喧嚣的风口时，',
      '你在冷清的实验室洗了三年器皿。',
      '今夜仪器绿灯静静亮起，',
      '你的名字第一次写在了真理的注脚里。',
    ],
    hint: '试着走进虚掩的实验室，或留意冷门的研究公告。',
  },
  {
    id: 'E04',
    name: '大厂入场券',
    seal: '初入江湖',
    poem: [
      '你把实习工牌和行李一起塞进背包，',
      '凌晨的高架桥灯火像一条倒流的星河。',
      '虽然前面还有无数张需求单，',
      '但至少这一次，门为你开了。',
    ],
    hint: '既要动手做过东西，也要守住学业。留意黑客松与实习。',
  },
  {
    id: 'E05',
    name: '草根创业者',
    seal: '微火成炬',
    poem: [
      '从宿舍那张皱巴巴的传单开始，',
      '你摔过三次账本，散过两次伙。',
      '毕业这天，小办公室的白板上写满新计划——',
      '只要还在牌桌上，故事就没完。',
    ],
    hint: '从宿舍传单起步，撑住现金流，找到愿意同行的人。',
  },
  {
    id: 'E06',
    name: '独立破局者',
    seal: '自成一格',
    poem: [
      '你没有走任何一条模板里的标准答案，',
      '靠几件亲手打磨的小作品和陌生人的支持，',
      '你把热爱变成了自己的船票——',
      '原来旷野里也能自己搭起港口。',
    ],
    hint: '留意第一次付费支持，用亲手做出的作品立足。',
  },
  {
    id: 'E07',
    name: '大三黑马',
    seal: '破晓赶路',
    poem: [
      '所有人都以为你在大二那年已经掉队了，',
      '只有你知道凌晨三点拔掉电源的那一声有多响。',
      '两年的债用一年半还清——',
      '晚点出发的人，也能在终点撞线。',
    ],
    hint: '在断电夜或最后通牒中觉醒，把落下的能力追回高处。',
  },
  {
    id: 'E08',
    name: '峡谷余烬',
    seal: '大梦初醒',
    poem: [
      '屏幕熄灭的那一刻，宿舍里静得能听见风扇停转。',
      '四年好像只打完了几千局十几分钟的梦。',
      '你推开积灰的窗帘，太阳有点刺眼——',
      '还好，人生真正的开局现在才算开始。',
    ],
    hint: '在一局又一局之后，听见风扇停下的声音。',
  },
  {
    id: 'E09',
    name: '电竞幻梦与现实',
    seal: '不负热爱',
    poem: [
      '你最终明白自己未必能捧起世界赛奖杯，',
      '但那些精准的操作、剪辑和并肩的夜晚不是虚度。',
      '你带着这套手艺走进了游戏与内容行业——',
      '热爱换了种方式，继续陪你走下去。',
    ],
    hint: '从游戏出发，接住比赛或剪辑的机会。',
  },
  {
    id: 'E10',
    name: '旷野间隔年',
    seal: '山海无疆',
    poem: [
      '别人都在急着往简历上填满头衔时，',
      '你背起包去远方看了一个月的云。',
      '晚一年入局并不会让人失去全部，',
      '心先松下来，路才会长出来。',
    ],
    hint: '接起老友的电话，也许你会愿意出门看看。',
  },
  {
    id: 'E11',
    name: '延毕重整旗鼓',
    seal: '重整行装',
    poem: [
      '离校清单上还有几行未完待续，',
      '看着室友拉着箱子走远，心里确实空了一下。',
      '但你没有删掉课表，而是坐回桌前翻开第一页——',
      '慢一拍的人生，依然算数。',
    ],
    hint: '学分仍有空缺。翻开课表，也是一个新的开头。',
  },
  {
    id: 'E12',
    name: '深夜热汤与平凡英雄',
    seal: '人间烟火',
    poem: [
      '你没有成为热搜上的天才，也没有被黑夜彻底吞掉。',
      '毕业夜的便利店亮着一整排暖黄的灯，',
      '端起那碗滚烫的面时你忽然明白——',
      '认真接住普通的一天，就已经很了不起。',
    ],
    hint: '有些人生在普通日子里落地。毕业前，留意街角的面馆。',
  },
];
export function evaluateEnding(state: GameState): EndingId {
  const a = state.stats,
    f = state.flags,
    academic = state.initialTrack === 'ACADEMIC' || state.currentTrack === 'AWAKENED';
  if (state.awakenedAtAct !== null && (a.academic >= 62 || a.spark >= 62) && a.grit >= 55)
    return 'E07';
  if (state.initialTrack === 'GAMING' && (f.opp_esports || f.opp_creator) && a.spark >= 34)
    return 'E09';
  if ((f.opp_indie_paid || f.opp_creator) && a.spark >= 56) return 'E06';
  if ((f.opp_lab || f.opp_paper) && a.academic >= 68) return 'E03';
  if (state.initialTrack === 'STARTUP' && a.spark >= 54 && a.connection >= 38) return 'E05';
  if ((f.opp_intern || f.opp_hackathon) && a.spark >= 45 && a.academic >= 42) return 'E04';
  if (academic && a.academic >= 60) return 'E01';
  if (academic && a.academic >= 40 && a.grit >= 42) return 'E02';
  if (f.opp_gap_seed || (a.connection >= 45 && a.fatigue <= 42 && a.academic < 55)) return 'E10';
  if (state.currentTrack === 'GAMING' && a.academic < 32 && a.spark < 32) return 'E08';
  if (a.academic < 38) return 'E11';
  return 'E12';
}
export function endingById(id: EndingId) {
  return endings.find((e) => e.id === id)!;
}
