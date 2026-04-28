import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/useGameStore'

const moods = ['😊', '😐', '😢', '😤', '🥰']
const tabItems = ['홈', '가챠', '도감', '다이어리', '설정']
const MAX_LENGTH = 200

const SYSTEM_PROMPT = `당신은 따뜻한 데스크탑 컴패니언 캐릭터입니다.
사용자의 하루 기록을 읽고 50자 이내로 오늘을 요약하고,
30자 이내의 진심 어린 위로 또는 응원 메시지를 전해주세요.
JSON 형식으로 응답: {summary: '...', message: '...'}`

function clampText(value, max) {
  return value.length > max ? value.slice(0, max) : value
}

function parseAIJson(rawText) {
  try {
    return JSON.parse(rawText)
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/)
    if (!match) return null

    try {
      return JSON.parse(match[0])
    } catch {
      return null
    }
  }
}

async function requestDiaryResponse({ mood, todo }) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  if (!apiKey) {
    throw new Error('VITE_GROQ_API_KEY가 설정되지 않았어요.')
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: `기분: ${mood}\n오늘 한 일: ${todo}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 220,
    }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data?.error?.message ?? 'Groq API 호출에 실패했어요.')
  }

  const text = data?.choices?.[0]?.message?.content ?? ''
  const parsed = parseAIJson(text)
  if (!parsed?.summary || !parsed?.message) {
    throw new Error('AI 응답을 JSON으로 읽지 못했어요.')
  }

  return {
    summary: clampText(String(parsed.summary), 50),
    message: clampText(String(parsed.message), 30),
  }
}

function Diary() {
  const navigate = useNavigate()
  const { state, setState } = useGameStore()
  const [selectedMood, setSelectedMood] = useState(moods[0])
  const [todo, setTodo] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [toast, setToast] = useState('')
  const [coinFx, setCoinFx] = useState(false)
  const [result, setResult] = useState(() => {
    const latest = state.diary.entries?.at(-1)
    return latest ? { summary: latest.summary, message: latest.message } : null
  })

  const canSubmit = useMemo(
    () => todo.trim().length > 0 && !isLoading,
    [isLoading, todo],
  )

  const showToast = (text) => {
    setToast(text)
    window.setTimeout(() => setToast(''), 1700)
  }

  const onSubmitToAI = async () => {
    if (!canSubmit) return

    setIsLoading(true)
    try {
      const ai = await requestDiaryResponse({
        mood: selectedMood,
        todo: todo.trim(),
      })

      const now = new Date().toISOString()
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        mood: selectedMood,
        todo: todo.trim(),
        summary: ai.summary,
        message: ai.message,
        createdAt: now,
      }

      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          gold: (prev.user.gold ?? 0) + 15,
        },
        diary: {
          ...prev.diary,
          entries: [...(prev.diary.entries ?? []), entry],
          lastWrittenAt: now,
        },
      }))

      setResult(ai)
      setCoinFx(true)
      window.setTimeout(() => setCoinFx(false), 900)
      showToast('AI 응원이 도착했어요! 코인 +15')
    } catch (error) {
      showToast(error.message || '요청 처리 중 오류가 발생했어요.')
    } finally {
      setIsLoading(false)
    }
  }

  const onCopyMessage = async () => {
    if (!result?.message) return
    try {
      await navigator.clipboard.writeText(result.message)
      showToast('응원 문구를 복사했어요.')
    } catch {
      showToast('복사에 실패했어요.')
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center bg-[#f5f0ff] px-4 py-6">
      <section className="w-full max-w-md rounded-2xl bg-white/90 p-4 shadow-sm">
        <h1 className="text-lg font-bold text-violet-700">AI 다이어리</h1>
        <p className="mt-1 text-sm text-gray-600">코인: {state.user.gold ?? 0}</p>
      </section>

      <section className="mt-5 w-full max-w-md rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-700">오늘 기분 선택</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {moods.map((mood) => (
            <button
              key={mood}
              type="button"
              onClick={() => setSelectedMood(mood)}
              className={`rounded-xl border px-2 py-2 text-xl ${selectedMood === mood ? 'border-violet-500 bg-violet-50' : 'border-gray-200'}`}
            >
              {mood}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-sm font-semibold text-gray-700">
          오늘 한 일
          <textarea
            value={todo}
            onChange={(event) => setTodo(clampText(event.target.value, MAX_LENGTH))}
            maxLength={MAX_LENGTH}
            placeholder="오늘 있었던 일을 적어주세요."
            className="mt-2 h-28 w-full resize-none rounded-xl border border-violet-200 px-3 py-2 text-sm outline-none focus:border-violet-400"
          />
        </label>
        <p className="mt-1 text-right text-xs text-gray-500">
          {todo.length}/{MAX_LENGTH}
        </p>

        <button
          type="button"
          disabled={!canSubmit}
          onClick={onSubmitToAI}
          className="mt-3 w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-violet-300"
        >
          {isLoading ? 'AI가 읽는 중...' : 'AI에게 오늘 전달하기'}
        </button>
      </section>

      <section className="mt-5 w-full max-w-md rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-700">오늘의 AI 메시지</h2>
        {result ? (
          <div className="mt-3 rounded-2xl bg-violet-50 p-4">
            <p className="text-xs text-violet-700">요약: {result.summary}</p>
            <div className="relative mt-3 rounded-xl bg-white p-3 text-sm text-gray-700 shadow">
              <span className="absolute -left-2 top-3 h-3 w-3 rotate-45 bg-white" />
              {result.message}
            </div>
            <button
              type="button"
              onClick={onCopyMessage}
              className="mt-3 w-full rounded-xl border border-violet-300 px-3 py-2 text-sm font-semibold text-violet-700"
            >
              오늘의 응원 문구 → 노트에 옮겨 적기
            </button>
          </div>
        ) : (
          <p className="mt-3 rounded-xl bg-violet-50 p-3 text-xs text-violet-700">
            아직 AI 메시지가 없어요. 오늘을 기록해보세요.
          </p>
        )}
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
              className={`rounded-lg px-2 py-2 ${index === 3 ? 'bg-violet-100 font-semibold text-violet-700' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {coinFx && (
        <div className="pointer-events-none fixed right-5 top-5 z-20 rounded-xl bg-amber-300 px-3 py-2 text-sm font-bold text-amber-900 animate-[coinGain_900ms_ease-out_forwards]">
          +15 코인
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 z-20 rounded-xl bg-gray-900/90 px-4 py-2 text-xs text-white animate-[fadeIn_180ms_ease-out]">
          {toast}
        </div>
      )}
    </main>
  )
}

export default Diary
