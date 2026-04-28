import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/useGameStore'

const tabItems = ['홈', '가챠', '도감', '다이어리', '설정']

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getYesterdayKey() {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return toDateKey(yesterday)
}

function Home() {
  const navigate = useNavigate()
  const { state, setStats, setUser } = useGameStore()
  const [bubble, setBubble] = useState('')
  const [showCheckInModal, setShowCheckInModal] = useState(false)
  const bubbleTimeoutRef = useRef(null)

  const displayName = `${state.user.nickname ?? '플레이어'}${state.user.honorific ?? '님'}`

  const bubbleMessages = useMemo(
    () => [
      `${state.user.nickname ?? '플레이어'}아, 오늘도 화이팅!`,
      '오늘 뭐 했어?',
      '보고 싶었어!',
    ],
    [state.user.nickname],
  )

  useEffect(() => {
    const todayKey = toDateKey(new Date())
    if (state.stats.lastCheckInDate === todayKey) return

    const yesterdayKey = getYesterdayKey()
    const nextStreak =
      state.stats.lastCheckInDate === yesterdayKey ? (state.stats.streak ?? 0) + 1 : 1

    setStats({
      streak: nextStreak,
      lastCheckInDate: todayKey,
    })

    setUser({
      gold: (state.user.gold ?? 0) + 10,
    })

    setShowCheckInModal(true)
  }, [
    setStats,
    setUser,
    state.stats.lastCheckInDate,
    state.stats.streak,
    state.user.gold,
  ])

  useEffect(
    () => () => {
      if (bubbleTimeoutRef.current) {
        clearTimeout(bubbleTimeoutRef.current)
      }
    },
    [],
  )

  const onTapCharacter = () => {
    const message =
      bubbleMessages[Math.floor(Math.random() * bubbleMessages.length)] ?? bubbleMessages[0]
    setBubble(message)

    if (bubbleTimeoutRef.current) {
      clearTimeout(bubbleTimeoutRef.current)
    }

    bubbleTimeoutRef.current = setTimeout(() => {
      setBubble('')
      bubbleTimeoutRef.current = null
    }, 3000)
  }

  return (
    <main className="flex min-h-screen flex-col items-center bg-[#f5f0ff] px-4 py-6">
      <section className="w-full max-w-md rounded-2xl bg-white/90 p-4 shadow-sm">
        <div className="flex items-center justify-between text-sm font-semibold text-violet-700">
          <span>💰 코인 {state.user.gold ?? 0}</span>
          <span>🔥 streak {state.stats.streak ?? 0}</span>
        </div>
      </section>

      <section className="relative mt-6 flex w-full max-w-md justify-center">
        {bubble && (
          <div className="absolute -top-12 rounded-xl bg-white px-3 py-2 text-sm text-gray-700 shadow animate-[fadeIn_200ms_ease-out]">
            {bubble}
          </div>
        )}

        <div className="h-[240px] w-[320px] overflow-hidden rounded-xl border-4 border-violet-200 bg-violet-100 shadow-inner">
          <div className="h-full w-full bg-[linear-gradient(45deg,#e5dcff_25%,transparent_25%),linear-gradient(-45deg,#e5dcff_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5dcff_75%),linear-gradient(-45deg,transparent_75%,#e5dcff_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px] p-4">
            <div className="relative h-full w-full rounded-md border-2 border-violet-300 bg-gradient-to-b from-violet-200 to-violet-300">
              <div className="absolute bottom-0 h-16 w-full bg-violet-400/70" />
              <button
                type="button"
                onClick={onTapCharacter}
                className="absolute bottom-10 left-1/2 h-16 w-16 -translate-x-1/2 rounded-md border-2 border-violet-900 bg-violet-500 shadow-[0_4px_0_0_rgba(76,29,149,0.7)] transition active:translate-y-[1px]"
              >
                <span className="sr-only">캐릭터 대사 보기</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 w-full max-w-md rounded-2xl bg-white p-3 shadow-sm">
        <div className="grid grid-cols-5 gap-1 text-center text-xs text-gray-600">
          {tabItems.map((tab, index) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                if (tab === '홈') navigate('/')
                if (tab === '가챠') navigate('/gacha')
                if (tab === '도감') navigate('/collection')
                if (tab === '다이어리') navigate('/diary')
                if (tab === '설정') navigate('/settings')
              }}
              className={`rounded-lg px-2 py-2 ${index === 0 ? 'bg-violet-100 font-semibold text-violet-700' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {showCheckInModal && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-lg animate-[fadeIn_220ms_ease-out]">
            <p className="text-base font-semibold text-violet-700">
              반가워, {displayName}! 오늘도 왔구나 🎉
            </p>
            <p className="mt-2 text-sm text-gray-600">출석 보상으로 코인 +10을 받았어요.</p>
            <button
              type="button"
              onClick={() => setShowCheckInModal(false)}
              className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-sm text-white"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </main>
  )
}

export default Home
