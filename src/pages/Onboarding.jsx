import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/useGameStore'

const honorificOptions = ['님', '양', '군', '공주님', '왕자님']

const characterOptions = [
  { id: 'cat', name: '고양이 모험가', color: 'bg-pink-300', image: null },
  { id: 'fox', name: '여우 마법사', color: 'bg-amber-300', image: null },
  { id: 'slime', name: '슬라임 기사', color: 'bg-sky-300', image: null },
]

function ProgressDots({ step }) {
  return (
    <div className="mb-5 text-center text-xl tracking-[0.4em] text-violet-500">
      {[0, 1, 2].map((dot) => (dot === step ? '●' : '○')).join('')}
    </div>
  )
}

function Onboarding() {
  const navigate = useNavigate()
  const { setUser } = useGameStore()

  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [title, setTitle] = useState(honorificOptions[0])
  const [month, setMonth] = useState('')
  const [day, setDay] = useState('')
  const [characterId, setCharacterId] = useState(characterOptions[0].id)

  const canProceed = useMemo(() => {
    if (step === 0) return name.trim().length > 0 && title
    if (step === 1) return month && day
    return Boolean(characterId)
  }, [characterId, day, month, name, step, title])

  const goNext = () => {
    if (!canProceed) return
    setStep((prev) => Math.min(prev + 1, 2))
  }

  const goBack = () => {
    setStep((prev) => Math.max(prev - 1, 0))
  }

  const finishOnboarding = () => {
    if (!canProceed) return

    const selectedCharacter = characterOptions.find((item) => item.id === characterId)
    const mm = String(month).padStart(2, '0')
    const dd = String(day).padStart(2, '0')

    setUser({
      id: crypto.randomUUID(),
      nickname: name.trim(),
      honorific: title,
      birthday: `${mm}-${dd}`,
      characterId,
      characterName: selectedCharacter?.name ?? '',
      onboarded: true,
    })

    navigate('/', { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f0ff] p-4">
      <div
        key={step}
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-md animate-[fadeIn_280ms_ease-out]"
      >
        <ProgressDots step={step} />

        {step === 0 && (
          <section className="space-y-4">
            <h1 className="text-xl font-bold text-gray-800">안녕하세요! 이름을 알려주세요</h1>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="이름 입력"
              className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
            />
            <div className="grid grid-cols-3 gap-2">
              {honorificOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTitle(option)}
                  className={`rounded-xl border px-2 py-2 text-sm transition ${
                    title === option
                      ? 'border-violet-500 bg-violet-50 text-violet-700'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-4">
            <h1 className="text-xl font-bold text-gray-800">생일이 언제예요?</h1>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-sm text-gray-600">
                월
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={month}
                  onChange={(event) => setMonth(event.target.value)}
                  className="rounded-xl border border-violet-200 px-4 py-3 outline-none focus:border-violet-400"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-gray-600">
                일
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={day}
                  onChange={(event) => setDay(event.target.value)}
                  className="rounded-xl border border-violet-200 px-4 py-3 outline-none focus:border-violet-400"
                />
              </label>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-4">
            <h1 className="text-xl font-bold text-gray-800">캐릭터를 골라주세요</h1>
            <div className="grid grid-cols-3 gap-3">
              {characterOptions.map((character) => (
                <button
                  key={character.id}
                  type="button"
                  onClick={() => setCharacterId(character.id)}
                  className={`rounded-2xl border p-3 transition ${
                    character.id === characterId
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  {character.image ? (
                    <img
                      src={character.image}
                      alt={character.name}
                      className="mx-auto h-16 w-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className={`mx-auto h-16 w-16 rounded-lg ${character.color}`} />
                  )}
                  <p className="mt-2 text-xs text-gray-700">{character.name}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mt-6 flex justify-between gap-2">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0}
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-600 disabled:opacity-40"
          >
            이전
          </button>

          {step < 2 ? (
            <button
              type="button"
              onClick={goNext}
              disabled={!canProceed}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white disabled:opacity-40"
            >
              다음
            </button>
          ) : (
            <button
              type="button"
              onClick={finishOnboarding}
              disabled={!canProceed}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white disabled:opacity-40"
            >
              완료
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

export default Onboarding
