import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'game-store'

const initialGameState = {
  user: {
    id: null,
    nickname: '플레이어',
    level: 1,
    exp: 0,
    gold: 0,
  },
  stats: {
    hp: 100,
    stamina: 100,
    mood: 50,
    intelligence: 1,
    charm: 1,
    streak: 0,
    lastCheckInDate: null,
  },
  inventory: {
    items: [],
    capacity: 30,
  },
  gacha: {
    tickets: 0,
    pity: 0,
    lastResult: null,
    history: [],
    lastFreePullDate: null,
  },
  diary: {
    entries: [],
    lastWrittenAt: null,
  },
  room: {
    theme: 'basic',
    furniture: [],
    wallpaper: 'default',
  },
  settings: {
    reminderTime: '21:00',
    reminderEnabled: false,
  },
}

function loadStoredState() {
  if (typeof window === 'undefined') {
    return initialGameState
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return initialGameState
    }

    const parsed = JSON.parse(raw)
    return {
      ...initialGameState,
      ...parsed,
    }
  } catch {
    return initialGameState
  }
}

export default function useGameStore() {
  const [state, setState] = useState(loadStoredState)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const actions = useMemo(
    () => ({
      setState,
      setUser: (payload) => {
        setState((prev) => ({ ...prev, user: { ...prev.user, ...payload } }))
      },
      setStats: (payload) => {
        setState((prev) => ({ ...prev, stats: { ...prev.stats, ...payload } }))
      },
      setInventory: (payload) => {
        setState((prev) => ({
          ...prev,
          inventory: { ...prev.inventory, ...payload },
        }))
      },
      setGacha: (payload) => {
        setState((prev) => ({ ...prev, gacha: { ...prev.gacha, ...payload } }))
      },
      setDiary: (payload) => {
        setState((prev) => ({ ...prev, diary: { ...prev.diary, ...payload } }))
      },
      setRoom: (payload) => {
        setState((prev) => ({ ...prev, room: { ...prev.room, ...payload } }))
      },
      resetState: () => {
        setState(initialGameState)
      },
    }),
    [],
  )

  return {
    state,
    ...actions,
  }
}

export { initialGameState, STORAGE_KEY }
