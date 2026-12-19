import type { CaptainCommand, Lobby } from '../../shared/lobby'
import { scenario } from '../../game/content/scenario'

export function Captain({
  lobby,
  command,
}: {
  lobby: Lobby
  command: (intent: CaptainCommand) => void
}) {
  const { briefingPage, exploring, mission } = lobby
  const ready = lobby.online.length >= 2
  const last = scenario.briefing.length - 1
  if (briefingPage !== undefined)
    return (
      <div className="captain-panel">
        <strong>{scenario.speaker}</strong>
        <p role="status">{scenario.briefing[briefingPage]}</p>
        <div className="captain-buttons">
          {briefingPage > 0 && (
            <button onClick={() => command('back')}>Back</button>
          )}
          {briefingPage < last && (
            <button onClick={() => command('next')}>Next</button>
          )}
          <button
            className="primary"
            disabled={!ready}
            onClick={() => command('start')}
          >
            {briefingPage < last ? 'Skip & start' : 'Start rescue!'}
          </button>
          <button onClick={() => command('cancel')}>Cancel</button>
        </div>
        {!ready && <p>Waiting for two active helpers.</p>}
      </div>
    )
  if (!mission && !exploring)
    return (
      <div className="captain-panel captain-buttons">
        <button
          className="primary"
          disabled={!ready}
          onClick={() => command('briefing')}
        >
          Start rescue
        </button>
        <button onClick={() => command('practice')}>Explore village</button>
        {!ready && <p>Invite a second helper to start a rescue.</p>}
      </div>
    )
  if (mission?.result)
    return (
      <div className="captain-panel captain-buttons">
        <button
          className="primary"
          disabled={!ready}
          onClick={() => command('start')}
        >
          Play again
        </button>
        <button onClick={() => command('lobby')}>Back to lobby</button>
      </div>
    )
  return (
    <details className="captain-menu">
      <summary>Captain</summary>
      <div className="captain-buttons">
        <button onClick={() => command('invite')}>
          {lobby.invite ? 'Hide QR' : 'Show QR on TV'}
        </button>
        {mission && (
          <button
            disabled={!ready}
            onClick={() => {
              if (
                window.confirm('Restart the rescue and reset the team score?')
              )
                command('restart')
            }}
          >
            Restart rescue
          </button>
        )}
        <button
          onClick={() => {
            if (
              !mission ||
              window.confirm(
                'End this rescue and return everyone to the lobby?',
              )
            )
              command('lobby')
          }}
        >
          Back to lobby
        </button>
      </div>
    </details>
  )
}
