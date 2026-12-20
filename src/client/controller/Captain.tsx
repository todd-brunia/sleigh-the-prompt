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
          <button className="primary" onClick={() => command('start')}>
            {briefingPage < last ? 'Skip & start' : 'Start building!'}
          </button>
          <button onClick={() => command('cancel')}>Cancel</button>
        </div>
      </div>
    )
  if (!lobby.build && !mission && !exploring)
    return (
      <div className="captain-panel captain-buttons">
        <button className="primary" onClick={() => command('briefing')}>
          Start rescue
        </button>
        <button onClick={() => command('practice')}>Explore village</button>
        {lobby.online.length === 1 && (
          <p>Play solo or invite friends anytime.</p>
        )}
      </div>
    )
  if (mission?.result)
    return (
      <div className="captain-panel captain-buttons">
        <button className="primary" onClick={() => command('start')}>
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
        {lobby.build && (
          <button className="primary" onClick={() => command('finish')}>
            Finish building
          </button>
        )}
        {mission && (
          <button
            onClick={() => {
              if (
                window.confirm(
                  'Start building again and reset all structures and the team score?',
                )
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
              (!mission && !lobby.build) ||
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
