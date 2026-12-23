import type { Promise18Id, TrackId } from '../core/types';
export const promises: { id: Promise18Id; label: string; short: string }[] = [
  { id: 'EASY_COLLEGE', label: '熬过高考，上了大学就轻松了', short: '大学就轻松了' },
  { id: 'NOT_ORDINARY', label: '我绝不会活成普通人', short: '绝不普通' },
  { id: 'REPAY_PARENTS', label: '一定要让爸妈过上好日子', short: '报答爸妈' },
];
export const edits: Record<Promise18Id, string[]> = {
  EASY_COLLEGE: ['考上研就轻松了', '上岸就轻松了', '……到底什么时候才轻松？'],
  NOT_ORDINARY: ['标准答案里没有这一项', '建议服从调剂'],
  REPAY_PARENTS: ['可我现在连自己的房租', '都还在伸手要'],
};
export const truths: Record<TrackId, string> = {
  UNDECIDED: '妈，我其实很害怕。',
  GAMING: '妈，对不起，我挂了好几科，每天熬到天亮都不知道自己在干嘛。',
  ACADEMIC: '妈，模考又差了二十多分，头发一把一把掉，我怕我真的考不上。',
  STARTUP: '爸，项目黄了，钱也赔光了，我觉得自己特别没用。',
  AWAKENED: '妈，我其实很害怕，拼了命追也追不回那两年了。',
};
export const reply = '妈，最近挺稳的，刚吃完饭，钱够花别担心。';
export const relatives = [
  '阿姨家孩子去年就进体制了，妈没拿你跟人比啊。',
  '爸妈这辈子没本事，全指望你争这口气。',
  '在外面别省着，家里啃点老底也能托你几年。',
  '怎么上了大学反而不爱说话了？笑一个嘛。',
];
export const knifeNames: Record<string, string> = {
  promise: '十八岁写下的诺言',
  redpen: '红笔划掉的心事',
  dinner: '春节圆桌上的点头',
  chat: '退格键删掉的真话',
  message: '家人和学校的来信',
  release: '劈开「真懂事」的那一刀',
};
