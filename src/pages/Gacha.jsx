import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/useGameStore'

const RARE_ITEMS = ['고양이 펫', '토끼 펫', '햄스터 펫']
const UNCOMMON_ITEMS = ['책상', '별 조명', '화분', '달 시계']
const COMMON_ITEMS = ['연필꽂이', '응원 카드', '코인 +10', '작은 곰인형']
const tabItems = ['홈', '가챠', '도감', '다이어리', '설정']

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function pickOne(list) {
  return list[Math.floor(Math.random() * list.length)] ?? list[0]
}

function createPull() {
  const roll = Math.random() * 100

  if (roll < 3) {
    return { rarity: 'RARE', name: pickOne(RARE_ITEMS) }
  }

  if (roll < 20) {
    return { rarity: 'UNCOMMON', name: pickOne(UNCOMMON_ITEMS) }
  }

  return { rarity: 'COMMON', name: pickOne(COMMON_ITEMS) }
}

function createGuaranteedHigh() {
  const rareChanceInGuaranteed = 0.15
  if (Math.random() < rareChanceInGuaranteed) {
    return { rarity: 'RARE', name: pickOne(RARE_ITEMS) }
  }
  return { rarity: 'UNCOMMON', name: pickOne(UNCOMMON_ITEMS) }
}

function rarityCardClass(rarity) {
  if (rarity === 'RARE') {
    return 'border-yellow-400 shadow-[0_0_18px_rgba(250,204,21,0.65)] animate-[sparkle_1.2s_ease-in-out_infinite]'
  }
  if (rarity === 'UNCOMMON') {
    return 'border-slate-300'
  }
  return 'border-violet-200'
}

function Gacha() {
  const navigate = useNavigate()
  const { state, setState } = useGameStore()
  const [results, setResults] = useState([])
  const [isAnimating, setIsAnimating] = useState(false)

  const todayKey = useMemo(() => toDateKey(new Date()), [])
  const hasUsedFreeToday = state.gacha.lastFreePullDate === todayKey
  const hasEnoughCoins = (state.user.gold ?? 0) >= 100

  const runTenPull = (source) => {
    if (isAnimating) return
    if (source === 'free' && hasUsedFreeToday) return
    if (source === 'paid' && !hasEnoughCoins) return

    const pulled = Array.from({ length: 10 }, createPull)
    const hasHighTier = pulled.some((card) => card.rarity !== 'COMMON')

    if (!hasHighTier) {
      const replaceIndex = Math.floor(Math.random() * 10)
      pulled[replaceIndex] = createGuaranteedHigh()
    }

    const stamped = pulled.map((card, index) => ({
      ...card,
      id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    }))

    setResults(stamped)
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 420)

    const rewardCoin = stamped.reduce(
      (total, card) => (card.name === '코인 +10' ? total + 10 : total),
      0,
    )

    setState((prev) => {
      const now = new Date().toISOString()
      const session = {
        createdAt: now,
        source,
        results: stamped,
      }

      return {
        ...prev,
        user: {
          ...prev.user,
          gold:
            (prev.user.gold ?? 0) -
            (source === 'paid' ? 100 : 0) +
            rewardCoin,
        },
        inventory: {
          ...prev.inventory,
          items: [
            ...prev.inventory.items,
            ...stamped.map((card) => ({
              id: card.id,
              name: card.name,
              rarity: card.rarity,
              obtainedAt: now,
              source: 'gacha',
            })),
          ],
        },
        gacha: {
          ...prev.gacha,
          lastResult: stamped,
          lastFreePullDate: source === 'free' ? todayKey : prev.gacha.lastFreePullDate,
          history: [...(prev.gacha.history ?? []), session],
          pity: 0,
        },
      }
    })
  }

  return (
    <main className="flex min-h-screen flex-col items-center bg-[#f5f0ff] px-4 py-6">
      <section className="w-full max-w-md rounded-2xl bg-white/90 p-4 shadow-sm">
        <h1 className="text-lg font-bold text-violet-700">가챠</h1>
        <p className="mt-1 text-sm text-gray-600">코인: {state.user.gold ?? 0}</p>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            disabled={hasUsedFreeToday || isAnimating}
            onClick={() => runTenPull('free')}
            className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-violet-300"
          >
            {hasUsedFreeToday ? '내일 다시 오세요 🌙' : '일 1회 무료 10연차'}
          </button>
          <button
            type="button"
            disabled={!hasEnoughCoins || isAnimating}
            onClick={() => runTenPull('paid')}
            className="rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-amber-200"
          >
            코인 100개로 10연차
          </button>
        </div>
      </section>

      <section className="mt-5 w-full max-w-md rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">결과</h2>
        <div className="grid grid-cols-5 gap-2">
          {results.length > 0 ? (
            results.map((card, index) => (
              <div
                key={card.id}
                className={`rounded-lg border-2 p-2 text-center text-[10px] text-gray-700 ${rarityCardClass(card.rarity)} ${isAnimating ? 'animate-[flipY_0.4s_ease-in-out]' : ''}`}
                style={{ animationDelay: `${index * 35}ms` }}
              >
                <div className="mb-1 h-10 w-full rounded-sm border border-violet-100 bg-[linear-gradient(45deg,#e9ddff_25%,transparent_25%),linear-gradient(-45deg,#e9ddff_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e9ddff_75%),linear-gradient(-45deg,transparent_75%,#e9ddff_75%)] bg-[length:8px_8px] bg-[position:0_0,0_4px,4px_-4px,-4px_0px]" />
                <p className="font-semibold">{card.rarity}</p>
                <p className="truncate">{card.name}</p>
              </div>
            ))
          ) : (
            <p className="col-span-5 rounded-lg bg-violet-50 p-3 text-center text-xs text-violet-700">
              아직 결과가 없어요. 10연차를 돌려보세요!
            </p>
          )}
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
              className={`rounded-lg px-2 py-2 ${index === 1 ? 'bg-violet-100 font-semibold text-violet-700' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Gacha
