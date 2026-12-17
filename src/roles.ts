import type { NightStep, Phase, Role, Settings } from './types';

/** desc = 직업 설명, ability = 이 직업으로 실제로 하는 일 (직업 카드에 표시) */
export const ROLE_INFO: Record<Role, { name: string; emoji: string; team: '마피아팀' | '시민팀' | '제3세력'; desc: string; ability: string }> = {
  jester: {
    name: '광대', emoji: '🃏', team: '제3세력',
    desc: '투표로 처형되면 혼자 승리합니다. 밤에 사망하거나 깡패에게 협박당한 날 처형되면 패배합니다.',
    ability: '밤에는 다음을 누르세요. 낮에는 다른 사람들이 나를 의심하도록 유도하세요.',
  },
  mafia: { name: '마피아', emoji: '🔪', team: '마피아팀', desc: '생존자의 기본 투표권을 합산해 마피아팀이 나머지와 동점이거나 앞서면 승리합니다. 정치인은 2표, 스파이는 접선 후부터 마피아팀으로 계산합니다.', ability: '밤에 동료 마피아와 같은 사람을 골라 처치합니다.' },
  spy: {
    name: '스파이',
    emoji: '🕵',
    team: '마피아팀',
    desc: '접선에 성공하면 다음 날 낮부터 마피아 전원을 확인할 수 있습니다. 마피아에게는 내 정체가 공개되지 않습니다.',
    ability: '접선 전후로 매일 밤 한 사람의 직업을 조사합니다. 마피아를 찾으면 접선합니다. 광대는 시민으로 표시됩니다.',
  },
  police: { name: '경찰', emoji: '🚓', team: '시민팀', desc: '마피아를 찾아내 시민에게 알리세요.', ability: '밤에 누른 사람이 마피아인지 조사합니다.' },
  doctor: { name: '의사', emoji: '💉', team: '시민팀', desc: '마피아의 공격으로부터 시민을 지키세요.', ability: '밤에 누른 사람을 치료합니다. 그 사람이 마피아에게 공격당하면 살립니다. (자신 가능, 같은 사람 연속 치료 불가)' },
  politician: { name: '정치인', emoji: '🏛', team: '시민팀', desc: '투표로 시민을 이끄세요.', ability: '투표할 때 2표를 행사하고, 투표로는 처형되지 않습니다. (깡패에게 지목된 날은 제외) 게임 승패를 따질 때도 2표로 계산합니다.' },
  gangster: {
    name: '깡패',
    emoji: '😠',
    team: '시민팀',
    desc: '밤에 가장 먼저 움직여 수상한 사람을 묶어두세요.',
    ability: '밤에 누른 사람을 협박합니다. 그 사람은 그날 밤 바로 능력을 못 쓰고, 다음 날 말할 수 없으며 투표가 무효가 됩니다.',
  },
  soldier: {
    name: '군인',
    emoji: '🪖',
    team: '시민팀',
    desc: '마피아의 공격을 한 번 버티는 단단한 시민입니다.',
    ability: '마피아에게 처음 공격당하면 죽지 않고 버티며, 그때 모두에게 군인임이 공개됩니다. 두 번째 공격에는 죽습니다. (의사가 치료한 공격은 세지 않음, 깡패에게 맞은 밤에는 버티지 못함)',
  },
  reporter: {
    name: '기자',
    emoji: '📰',
    team: '시민팀',
    desc: '특종으로 숨은 정체를 밝혀내세요.',
    ability: '게임 중 한 번, 밤에 누른 사람의 직업을 다음 날 아침 모두에게 공개합니다. 쓰고 싶지 않은 밤에는 스킵을 누르세요.',
  },
  citizen: { name: '시민', emoji: '🙂', team: '시민팀', desc: '토론과 투표로 마피아를 찾아내세요.', ability: '특별한 능력은 없습니다. 밤에는 다음만 누르면 됩니다.' },
};

/** 밤 차례 안내 문구 – 모든 사람의 폰에 똑같이 표시 (해당 직업이 죽었어도 표시) */
export const NIGHT_STEP_TEXT: Record<NightStep, { emoji: string; text: string }> = {
  spy: { emoji: '🕵', text: '스파이는 정체를 확인할 사람을 선택하세요' },
  mafia: { emoji: '🔪', text: '마피아는 처치할 사람을 선택하세요' },
  doctor: { emoji: '💉', text: '의사는 치료할 사람을 선택하세요' },
  police: { emoji: '🚓', text: '경찰은 조사할 사람을 선택하세요' },
  gangster: { emoji: '😠', text: '깡패는 협박할 사람을 선택하세요' },
  reporter: { emoji: '📰', text: '기자는 직업을 공개할 사람을 선택하세요' },
};

export const PHASE_LABEL: Record<Phase, string> = {
  lobby: '대기실',
  night: '밤',
  day: '낮',
  vote: '투표',
  voteResult: '투표 결과',
  defense: '최후의 반론',
  final: '찬반 투표',
  execution: '처형 결과',
  ended: '게임 종료',
};

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 10;

/** 서버의 Room.validateRoles 와 동일한 규칙 */
export function validateRoles(s: Settings, n: number): string | null {
  if (n < MIN_PLAYERS) return `최소 ${MIN_PLAYERS}명이 필요합니다.`;
  if (specialCount(s) > n) return '직업 수가 인원보다 많습니다.';
  if ((s.mafia + s.spy) * 2 >= n) return '마피아팀(마피아+스파이)은 전체 인원의 절반보다 적어야 합니다.';
  return null;
}

function specialCount(s: Settings) {
  return s.mafia + s.spy + s.police + s.doctor + s.politician + s.gangster + s.soldier + s.reporter + s.jester;
}

export function citizenCount(s: Settings, n: number) {
  return Math.max(0, n - specialCount(s));
}
