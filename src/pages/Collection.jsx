import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { COLLECTION_ITEMS } from '../assets/items'
import useGameStore from '../store/useGameStore'

const tabItems = ['홈', '가챠', '도감', '다이어리', '설정']
const collectionTabs = [
  { id: 'pet', label: '펫' },
  { id: 'furniture', label: '가구' },
  { id: 'card', label: '응원카드' },
]

function rarityBorder(rarity) {
  if (rarity === 'RARE') return 'border-yellow-400'
  if (rarity === 'UNCOMMON') return 'border-slate-300'
  return 'border-violet-200'
}

function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}/${day}`
}

function Collection() {
  const navigate = useNavigate()
  const { state } = useGameStore()
  const [activeTab, setActiveTab] = useState('pet')

  const ownedMap = useMemo(() => {
    const map = new Map()
    for (const item of state.inventory.items ?? []) {
      if (!map.has(item.name)) {
        map.set(item.name, item.obtainedAt)
      }
    }
    return map
  }, [state.inventory.items])

  const allItems = useMemo(
    () => [...COLLECTION_ITEMS.pet, ...COLLECTION_ITEMS.furniture, ...COLLECTION_ITEMS.card],
    [],
  )

  const ownedCount = useMemo(
    () => allItems.filter((item) => ownedMap.has(item.name)).length,
    [allItems, ownedMap],
  )

  const totalCount = allItems.length
  const progressPercent = Math.round((ownedCount / totalCount) * 100)
  const items = COLLECTION_ITEMS[activeTab]

  return (
    <main className="flex min-h-screen flex-col items-center bg-[#f5f0ff] px-4 py-6">
      <section className="w-full max-w-md rounded-2xl bg-white/90 p-4 shadow-sm">
        <h1 className="text-lg font-bold text-violet-700">도감</h1>
        <p className="mt-1 text-xs text-gray-600">
          수집률 {ownedCount}/{totalCount} ({progressPercent}%)
        </p>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-violet-100">
          <div
            className="h-full rounded-full bg-violet-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      <section className="mt-5 w-full max-w-md rounded-2xl bg-white p-3 shadow-sm">
        <div className="grid grid-cols-3 gap-2">
          {collectionTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-3 py-2 text-sm ${
                activeTab === tab.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-violet-50 text-violet-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-4 w-full max-w-md rounded-2xl bg-white p-4 shadow-sm">
        <div className="grid grid-cols-3 gap-3">
          {items.map((item) => {
            const obtainedAt = ownedMap.get(item.name)
            const isOwned = Boolean(obtainedAt)

            return (
              <article
                key={item.id}
                className={`rounded-xl border-2 p-2 text-center ${rarityBorder(item.rarity)} ${isOwned ? 'bg-white' : 'bg-gray-50'}`}
              >
                <div
                  className={`mx-auto flex h-16 w-16 items-center justify-center rounded-md text-2xl ${
                    isOwned ? item.color : 'bg-gray-200 grayscale'
                  }`}
                >
                  {isOwned ? item.emoji : '⬛'}
                </div>
                <p className={`mt-2 truncate text-xs ${isOwned ? 'text-gray-700' : 'text-gray-400'}`}>
                  {isOwned ? item.name : '???'}
                </p>
                <p className="mt-1 text-[10px] text-gray-500">
                  {isOwned ? formatDate(obtainedAt) : '🔒'}
                </p>
              </article>
            )
          })}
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
              className={`rounded-lg px-2 py-2 ${index === 2 ? 'bg-violet-100 font-semibold text-violet-700' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Collection
