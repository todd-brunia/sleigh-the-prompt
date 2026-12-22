import { deck } from '../game/content/challenges.ts'
import {
  expireChallenge,
  playChallenge,
  reconcileChallenge,
  shuffled,
} from '../game/mechanics/challenges.ts'
import { privateCue } from './challenges.ts'
import { route } from '../game/content/quest.ts'
import {
  closeBuild,
  depart,
  playOffice,
  reconcile,
  retire,
  settleRescue,
  type Quest,
} from '../game/mechanics/quest.ts'
import { questView } from './quest.ts'
import type { Scope } from '../shared/quest.ts'
import { build, prepare, type Preparation } from '../game/mechanics/building.ts'
import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import { helpers, type HelperName } from '../game/content/helpers.ts'
import { publicScenarios } from './content.ts'
import { briefing } from '../game/content/scenario.ts'
import {
  helperRadius,
  move,
  spawn,
  steering,
  stepMs,
  type Point,
  type Steering,
} from '../game/mechanics/movement.ts'
import {
  rescueSteering,
  replayScenario,
  startRound,
  advanceRound,
  newcomer,
  releaseGift,
  type Round,
} from '../game/mechanics/rescue.ts'
import { mission, scene } from './mission.ts'
import {
  claimSeat,
  presenceTimeoutMs,
  reservationMs as defaultReservationMs,
  type Seat,
} from './seats.ts'
import type { ClientEvents, Lobby, ServerEvents } from '../shared/lobby.ts'

import { selectCards, type Pack } from '../game/content/adventure.ts'
import { cookieCaper } from '../game/content/cookie-caper.ts'

export function attachLobby(
  server: HttpServer,
  controllerUrl: string,
  reservationMs = defaultReservationMs,
  scenarios = publicScenarios,
  pack?: Pack,
  legacy = false,
) {
  const io = new Server<ClientEvents, ServerEvents>(server, {
    serveClient: false,
    maxHttpBufferSize: 4096,
    pingInterval: 5_000,
    pingTimeout: 5_000,
  })
  const choices = legacy ? scenarios.map(({ id, title }) => ({ id, title })) : []
  let scenario = scenarios[0]
  function selectScenario(id: string, publishChange = true) {
    const selected = scenarios.find((s) => s.id === id)
    if (!selected || selected === scenario) return
    scenario = selected
    io.emit('scenario', scenario, choices)
    if (publishChange) publish()
  }
  const seats = new Map<HelperName, Seat>()
  const positions = new Map<HelperName, Point>()
  const inputs = new Map<HelperName, Steering>()
  const bursts = new Set<HelperName>()
  const readingHelp = new Set<HelperName>()
  let departureId = 1
  let quest: Quest | undefined
  // Keep the next topic across replay and lobby returns, until this host closes.
  let topicOffset = 0
  function beginTrip(full: boolean) {
    if (!full) return depart(departureId)
    const cards = selectCards(pack, shuffled(deck, Math.random), Math.random, topicOffset)
    if (pack?.topicsPerTrip) topicOffset += cards.length
    return { ...depart(departureId, cards), pack }
  }
  const inScope = (scope?: Scope) =>
    quest
      ? scope?.run === quest.run && scope.turn === quest.turn
      : scope == null || typeof scope !== 'object'
  let replay = 0
  let buildId = 0
  let plan: Preparation | undefined
  let exploring = false
  let round: Round | undefined
  let captain: HelperName | undefined
  let briefingPage: number | undefined
  let invite = false

  const activeNames = () =>
    [...seats.values()].filter((seat) => seat.active).map((seat) => seat.name)
  const canStart = () => activeNames().length > 0
  const asleep = (name: HelperName) =>
    !seats.get(name)?.active || readingHelp.has(name)

  function awakePositions() {
    return [...positions].filter(([name]) => !asleep(name)).map(([, p]) => p)
  }

  function stop(name: HelperName) {
    inputs.delete(name)
    bursts.delete(name)
  }

  function makeRoom(name: HelperName) {
    const p = positions.get(name)
    if (!p || round?.result) return
    const others = awakePositions().filter((other) => other !== p)
    if (
      others.some(
        (other) =>
          Math.hypot(p.x - other.x, p.z - other.z) < 2 * helperRadius - 1e-8,
      )
    )
      positions.set(name, spawn(others))
  }

  const snapshot = (): Lobby => ({
    legacy,
    customQuest: !!pack,
    controllerUrl,
    scenarioId: scenario.id,
    departureId:
      !quest && !plan && !round && !exploring && briefingPage === undefined
        ? departureId
        : undefined,
    quest: quest && questView(quest, performance.now()),
    players: [...seats.keys()],
    online: activeNames(),
    captain,
    briefingPage,
    invite,
    exploring,
    sleeping: exploring || round ? [...seats.keys()].filter(asleep) : [],
    build: plan && {
      id: plan.id,
      seconds: Math.max(
        0,
        Math.ceil((plan.deadline - performance.now()) / 1000),
      ),
      placed: plan.placed,
      previews: plan.previews.filter((p) => !asleep(p.owner)),
    },
    mission: round && mission(round, performance.now()),
  })

  let lastState = ''
  function publish() {
    if (!captain || !seats.get(captain)?.active) captain = activeNames()[0]
    if (quest && (quest.phase === 'reader' || quest.phase === 'pair'))
      quest = reconcile(
        quest,
        activeNames().filter((n) => !asleep(n)),
        Math.random(),
      )
    if (quest?.game)
      quest = reconcileChallenge(
        expireChallenge(quest, performance.now()),
        activeNames(),
        Math.random,
      )
    const state = snapshot()
    const key = JSON.stringify(state)
    if (key === lastState) return
    lastState = key
    const reader = quest?.roles[0]
    const socketId = reader && seats.get(reader)?.socketId
    if (quest?.game && reader && socketId && !asleep(reader)) {
      io.except(socketId).emit('lobby', state)
      io.to(socketId).emit('lobby', privateCue(state, quest, reader))
    } else io.emit('lobby', state)
  }

  function reset(mode: 'map' | 'lobby' | 'explore' | 'build' | 'rescue') {
    if (mode === 'lobby') {
      if (quest) selectScenario(route.scenario, false)
      replay = 0
      quest = undefined
      departureId++
    }
    if (mode === 'build' && round?.result) replay++
    exploring = mode === 'explore'
    round =
      mode === 'rescue'
        ? startRound(
            activeNames(),
            performance.now(),
            plan?.placed,
            replayScenario(scenario, replay),
          )
        : undefined
    if (round && quest?.cards.length)
      round.deadline =
        performance.now() + (quest.results.snowfield ? 150000 : 240000)
    plan = mode === 'build' ? prepare(++buildId, performance.now()) : undefined
    briefingPage = undefined
    invite = false
    readingHelp.clear()
    inputs.clear()
    bursts.clear()
    positions.clear()
    if (exploring || round)
      for (const [name, seat] of seats) {
        positions.set(name, spawn([...positions.values()]))
        if (round && !seat.active)
          round.helpers[name] = newcomer(performance.now())
      }
    io.to('displays').emit(
      'positions',
      Object.fromEntries(positions),
      round && scene(round, performance.now()),
    )
    publish()
  }

  function setActive(seat: Seat, active: boolean, now: number) {
    // Delayed disconnects and duplicate pagehide events must not renew a sleeping seat.
    if (active || seat.active) seat.seenMs = now
    if (seat.active === active) return
    stop(seat.name)
    seat.active = active
    if (active && !readingHelp.has(seat.name)) makeRoom(seat.name)
    publish()
  }

  function release(seat: Seat) {
    const { name, socketId } = seat
    seats.delete(name)
    if (quest) quest = retire(quest, name)
    if (socketId) io.to(socketId).emit('sessionEnded')
    readingHelp.delete(name)
    stop(name)
    const p = positions.get(name)
    if (round && p) round = releaseGift(round, name, p)
    if (plan) {
      plan.placed = plan.placed.filter((p) => p.owner !== name)
      plan.previews = plan.previews.filter((p) => p.owner !== name)
    }
    positions.delete(name)
    if (!seats.size) {
      reset('lobby')
      selectScenario(scenarios[0].id)
    } else publish()
  }

  const presence = setInterval(() => {
    const now = performance.now()
    for (const seat of seats.values()) {
      if (!seat.token) continue
      if (now - seat.seenMs >= reservationMs) release(seat)
      else if (seat.active && now - seat.seenMs >= presenceTimeoutMs)
        setActive(seat, false, seat.seenMs)
    }
  }, 250)

  function launch(skipped = false) {
    if (quest) quest = closeBuild(quest, plan?.placed.length ?? 0, skipped)
    if (skipped) plan = undefined
    reset('rescue')
  }

  function settle(outcome: 'success' | 'timeout' | 'skipped') {
    if (!quest || !round) return
    if (quest.results.snowfield) selectScenario(route.scenario, false)
    quest = settleRescue(quest, outcome, round.delivered, round.target)
    reset('map')
  }

  const simulation = setInterval(() => {
    const now = performance.now()
    if (plan) {
      if (now >= plan.deadline && canStart()) launch()
      else publish()
      return
    }
    if (quest?.game?.deadline !== undefined) return publish()
    if (!exploring && !round) return
    if (round?.returnAt !== undefined) {
      if (now >= round.returnAt) reset('lobby')
      else publish()
      return
    }
    const awake = new Map([...positions].filter(([name]) => !asleep(name)))
    for (const [name, position] of awake) {
      let input = inputs.get(name)
      if (input && round) input = rescueSteering(round, name, input, now)
      const next = move(
        position,
        input,
        now,
        [...awake.values()],
        round && {
          gifts: round.gifts,
          handsFull: Boolean(
            round.helpers[name]?.carrying ||
            (round.helpers[name]?.slowUntil ?? 0) > now,
          ),
        },
      )
      awake.set(name, next)
      positions.set(name, next)
    }
    if (round) {
      round = advanceRound(round, awake, bursts, now)
      if (round.result && quest)
        return settle(round.result === 'won' ? 'success' : 'timeout')
      if (round.result) readingHelp.clear()
      bursts.clear()
      publish()
    }
  }, stepMs)
  const broadcast = setInterval(() => {
    if (exploring || round)
      io.to('displays').volatile.emit(
        'positions',
        Object.fromEntries(positions),
        round && scene(round, performance.now()),
      )
  }, 1000 / 15)
  server.once('close', () => {
    clearInterval(simulation)
    clearInterval(broadcast)
    clearInterval(presence)
  })

  io.on('connection', (socket) => {
    socket.emit('scenario', scenario, choices)
    const { display, recover, token, visible } = socket.handshake.auth
    let seat: Seat | undefined
    const current = () =>
      seat && seats.get(seat.name) === seat && seat.socketId === socket.id
        ? seat
        : undefined

    if (display === true) {
      socket.join('displays')
      socket.emit(
        'positions',
        Object.fromEntries(positions),
        round && scene(round, performance.now()),
      )
    } else if (recover === true && typeof token === 'string') {
      seat = [...seats.values()].find((candidate) => candidate.token === token)
      if (seat && performance.now() - seat.seenMs >= reservationMs) {
        release(seat)
        seat = undefined
      }
      if (seat) {
        // A refreshed tab can reconnect before the old socket closes.
        const oldId = seat.socketId
        stop(seat.name)
        seat.socketId = socket.id
        if (oldId) io.to(oldId).emit('sessionEnded')
        setActive(seat, visible !== false, performance.now())
        socket.emit('joined', seat.name, seat.token)
      } else socket.emit('sessionEnded')
    }
    const initial = snapshot()
    socket.emit(
      'lobby',
      quest && seat?.active ? privateCue(initial, quest, seat.name) : initial,
    )

    const canHost = () =>
      display === true || (current()?.active && seat?.name === captain)
    socket.on('selectScenario', (id) => {
      if (!legacy) return
      if (
        display === true ||
        quest ||
        !canHost() ||
        plan ||
        exploring ||
        round ||
        briefingPage !== undefined
      )
        return
      selectScenario(id)
    })
    socket.on('captain', (command) => {
      if (!legacy || quest || !canHost()) return
      switch (command) {
        case 'briefing':
          if (!plan && !exploring && !round && canStart()) briefingPage ??= 0
          break
        case 'next':
          if (briefingPage !== undefined)
            briefingPage = Math.min(
              briefingPage + 1,
              briefing(scenario).length - 1,
            )
          break
        case 'back':
          if (briefingPage !== undefined)
            briefingPage = Math.max(briefingPage - 1, 0)
          break
        case 'cancel':
          briefingPage = undefined
          break
        case 'start':
          if (canStart() && (briefingPage !== undefined || round?.result))
            return reset('build')
          break
        case 'finish':
          if (plan && canStart()) return reset('rescue')
          break
        case 'restart':
          if (canStart() && round && !round.result) return reset('build')
          break
        case 'practice':
          if (
            !plan &&
            !round &&
            !exploring &&
            briefingPage === undefined &&
            activeNames().length
          )
            return reset('explore')
          break
        case 'lobby':
          return reset('lobby')
        case 'invite':
          if (plan || exploring || (round && !round.result)) invite = !invite
          break
      }
      publish()
    })
    if (display === true) {
      socket.on('resetGame', () => {
        for (const { socketId } of seats.values())
          if (socketId) io.to(socketId).emit('sessionEnded')
        seats.clear()
        captain = undefined
        selectScenario(scenarios[0].id, false)
        reset('lobby')
      })
      if (!legacy) return
      socket.on('explore', (active) => {
        if (quest) return
        if (active === false && (plan || exploring || round)) reset('lobby')
        if (active === true && !plan && !exploring && !round) {
          if (activeNames().length) reset('explore')
          else socket.emit('lobby', snapshot())
        }
      })
      socket.on('startRescue', () => {
        if (quest) return
        if (canStart() && !plan && !exploring && (!round || round.result))
          reset('build')
        else socket.emit('lobby', snapshot())
      })
      return
    }

    socket.on('quest', (intent) => {
      const owned = current()
      if (
        !owned?.active ||
        asleep(owned.name) ||
        !intent ||
        typeof intent !== 'object'
      )
        return
      const host = owned.name === captain
      if (!quest) {
        if (
          !host ||
          (intent.action !== 'family' && !(legacy && intent.action === 'start')) ||
          intent.run !== departureId ||
          intent.turn !== 0 ||
          exploring ||
          plan ||
          round ||
          briefingPage !== undefined ||
          !scenarios.some((s) => s.id === route.scenario)
        )
          return
        quest = beginTrip(intent.action === 'family')
        selectScenario(route.scenario)
        return reset('map')
      }
      if (!inScope(intent)) return
      const now = performance.now()
      if (plan && now >= plan.deadline) return launch()
      if (round && now >= round.deadline) return settle('timeout')
      const expired = expireChallenge(quest, now)
      if (expired !== quest) {
        quest = expired
        return publish()
      }
      if (host) {
        switch (intent.action) {
          case 'showQR':
          case 'hideQR':
            invite = intent.action === 'showQR'
            return publish()
          case 'exit':
            return reset('lobby')
          case 'replay':
            if (quest.phase !== 'complete') return
            replay++
            departureId++
            quest = beginTrip(quest.cards.length > 0)
            return reset('map')
          case 'finish':
            if (plan) launch()
            return
          case 'skip':
            if (plan || quest.phase === 'intro') return launch(true)
            if (round) return settle('skipped')
            break
        }
      }
      if (plan || round) return
      const next = quest.game
        ? playChallenge(
            quest,
            owned.name,
            host,
            intent,
            activeNames(),
            now,
            Math.random,
          )
        : playOffice(
            quest,
            owned.name,
            host,
            intent,
            activeNames(),
            Math.random(),
          )
      if (next === quest) return
      if (next.turn !== quest.turn) invite = false
      quest = next
      if (quest.phase === 'rescue' && quest.results.snowfield) {
        selectScenario(cookieCaper.id, false)
        return reset('rescue')
      }
      if (quest.phase === 'building') return reset('build')
      publish()
    })

    let phoneVisible = visible !== false
    socket.on('presence', (active) => {
      if (typeof active !== 'boolean') return
      phoneVisible = active
      const owned = current()
      if (!owned?.token) return
      const now = performance.now()
      if (now - owned.seenMs >= reservationMs) release(owned)
      else setActive(owned, active, now)
    })
    socket.on('join', (name) => {
      const owned = current()
      if (owned) return socket.emit('joined', owned.name, owned.token)
      if (!helpers.some((helper) => helper.name === name))
        return socket.emit('rejected', 'invalid')
      if (seats.size >= helpers.length) return socket.emit('rejected', 'full')
      if (seats.has(name)) return socket.emit('rejected', 'taken')

      seat = claimSeat(
        name,
        socket.id,
        recover === true,
        phoneVisible,
        performance.now(),
      )
      seats.set(name, seat)
      if (round) round.helpers[name] = newcomer(performance.now())
      if (exploring || round) positions.set(name, spawn(awakePositions()))
      socket.emit('joined', name, seat.token)
      publish()
    })

    socket.on('build', (intent) => {
      const owned = current()
      if (!plan || !owned?.active) return
      plan = build(plan, owned.name, intent, performance.now())
      publish()
    })
    socket.on('help', (open, scope) => {
      if (!inScope(scope)) return
      const owned = current()
      if (
        !owned?.active ||
        typeof open !== 'boolean' ||
        (!exploring && !round) ||
        round?.result ||
        open === readingHelp.has(owned.name)
      )
        return
      const { name } = owned
      stop(name)
      if (open) readingHelp.add(name)
      else {
        readingHelp.delete(name)
        makeRoom(name)
      }
      publish()
    })
    socket.on('burst', (scope) => {
      if (!inScope(scope)) return
      const owned = current()
      if (owned && !asleep(owned.name) && round && !round.result)
        bursts.add(owned.name)
    })
    socket.on('steer', (direction, scope) => {
      if (!inScope(scope)) return
      const owned = current()
      if (
        !owned ||
        asleep(owned.name) ||
        (!exploring && !round) ||
        round?.result
      )
        return
      const input = steering(direction, performance.now())
      if (input) inputs.set(owned.name, input)
      else inputs.delete(owned.name)
    })
    socket.on('leave', () => {
      const owned = current()
      if (owned) release(owned)
    })
    socket.on('disconnect', () => {
      const owned = current()
      if (!owned) return
      if (!owned.token) return release(owned)
      owned.socketId = undefined
      setActive(owned, false, performance.now())
    })
  })
  return io
}
