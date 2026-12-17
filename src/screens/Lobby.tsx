import { send } from '../socket';
import { DISCUSSION_SEC, VOTE_SEC } from '../types';
import type { GameView, Settings } from '../types';
import type { Notify } from '../App';
import { citizenCount, MAX_PLAYERS, ROLE_INFO, validateRoles } from '../roles';

type Props = { view: GameView; notify: Notify; onLeave: () => void };

const ROLE_KEYS = ['mafia', 'spy', 'police', 'doctor', 'politician', 'gangster', 'soldier', 'reporter', 'jester'] as const;
const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

export default function Lobby({ view, notify, onLeave }: Props) {
  const isHost = view.me.isHost;
  const s = view.settings;
  const n = view.players.length;
  const error = validateRoles(s, n);

  const change = async (key: keyof Settings, delta: number) => {
    const res = await send('room:settings', { [key]: s[key] + delta });
    if (!res.ok) notify(res.error!);
  };

  const call = async (event: string, ...args: unknown[]) => {
    const res = await send(event, ...args);
    if (!res.ok) notify(res.error!);
  };

  const invite = async () => {
    const url = `${location.origin}${location.pathname}?room=${view.code}`;
    try {
      if (navigator.share) await navigator.share({ title: '마피아 게임 초대', url });
      else {
        await navigator.clipboard.writeText(url);
        notify('초대 링크를 복사했습니다.');
      }
    } catch {
      /* 공유 취소 */
    }
  };

  const Stepper = ({ k, step = 1, suffix = '' }: { k: keyof Settings; step?: number; suffix?: string }) => (
    <div className="stepper">
      {isHost && <button onClick={() => change(k, -step)}>−</button>}
      <b>
        {s[k]}
        {suffix}
      </b>
      {isHost && <button onClick={() => change(k, step)}>+</button>}
    </div>
  );

  return (
    <main className="screen lobby">
      <header className="lobby-head">
        <button className="link" onClick={onLeave}>
          ← 나가기
        </button>
        <div className="room-code" onClick={invite}>
          <span className="muted">방 코드</span>
          <strong>{view.code}</strong>
          <span className="muted small">탭해서 초대 링크 공유</span>
        </div>
      </header>

      <section className="card">
        <h2>
          참가자 <span className="muted">{n}/{MAX_PLAYERS}</span>
        </h2>
        <ul className="player-list">
          {view.players.map((p) => (
            <li key={p.id} className={p.connected ? '' : 'offline'}>
              <span>
                {p.isHost && '👑 '}
                {p.name}
                {p.id === view.me.id && <span className="muted"> (나)</span>}
                {!p.connected && <span className="muted"> · 연결 끊김</span>}
              </span>
              {isHost && !p.isHost && (
                <button className="link danger" onClick={() => call('room:kick', p.id)}>
                  강퇴
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>직업 설정</h2>
        <div className="settings">
          {ROLE_KEYS.map((k) => (
            <div className="setting-row" key={k}>
              <span>
                {ROLE_INFO[k].emoji} {ROLE_INFO[k].name}{k === 'jester' && ' (50%)'}
              </span>
              <Stepper k={k} />
            </div>
          ))}
          <div className="setting-row">
            <span>{ROLE_INFO.citizen.emoji} 시민 (자동)</span>
            <div className="stepper">
              <b>{citizenCount(s, n)}{s.jester === 1 && !error && `~${citizenCount(s, n) + 1}`}</b>
            </div>
          </div>
        </div>
        {s.jester === 1 && (
          <p className="muted small">매 판 한 자리가 광대 또는 일반 시민으로 정해집니다(각 50%). 광대는 투표로 처형되면 혼자 승리하지만, 깡패에게 협박당한 날에는 승리할 수 없습니다.</p>
        )}
      </section>

      <section className="card">
        <h2>시간 설정</h2>
        <div className="settings">
          <div className="setting-row">
            <span>☀️ 낮 토론 시간</span>
            <div className="stepper">
              {isHost && (
                <button disabled={view.discussionSec <= DISCUSSION_SEC.min} onClick={() => call('room:discussion', view.discussionSec - DISCUSSION_SEC.step)}>−</button>
              )}
              <b>{fmtTime(view.discussionSec)}</b>
              {isHost && (
                <button disabled={view.discussionSec >= DISCUSSION_SEC.max} onClick={() => call('room:discussion', view.discussionSec + DISCUSSION_SEC.step)}>+</button>
              )}
            </div>
          </div>
          <div className="setting-row">
            <span>🗳 투표 시간</span>
            <div className="stepper">
              {isHost && (
                <button disabled={view.voteSec <= VOTE_SEC.min} onClick={() => call('room:voteTime', view.voteSec - VOTE_SEC.step)}>−</button>
              )}
              <b>{fmtTime(view.voteSec)}</b>
              {isHost && (
                <button disabled={view.voteSec >= VOTE_SEC.max} onClick={() => call('room:voteTime', view.voteSec + VOTE_SEC.step)}>+</button>
              )}
            </div>
          </div>
          <p className="muted small">모든 단계는 시간이 끝나면 자동으로 넘어갑니다. 토론 → 투표 → 결과(5초) → 최후의 반론(30초) → 찬반 투표 → 처형 결과(5초) → 밤. 투표 시간은 지목 투표와 찬반 투표에 모두 쓰입니다. 낮마다 한 사람당 한 번, 토론 시간 15초 늘리기나 줄이기 중 하나를 쓸 수 있습니다.</p>
        </div>
      </section>

      <div className="sticky-bottom">
        {error && <p className="error-text">{error}</p>}
        {isHost ? (
          <button className="btn primary big" disabled={!!error} onClick={() => call('game:start')}>
            게임 시작
          </button>
        ) : (
          <p className="muted center">방장이 게임을 시작하기를 기다리는 중…</p>
        )}
      </div>
    </main>
  );
}
