import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/useGameStore'

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60
const tabItems = ['홈', '가챠', '도감', '다이어리', '설정']

function formatSeconds(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function computeReminderDelay(reminderTime) {
  const [hour, minute] = reminderTime.split(':').map(Number)
  if (Number.isNaN(hour) || Number.isNaN(minute)) return null

  const now = new Date()
  const target = new Date()
  target.setHours(hour, minute, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)
  return target.getTime() - now.getTime()
}

async function showAppNotification(title, body) {
  if (typeof window === 'undefined' || !('Notification' in window)) return
  if (Notification.permission !== 'granted') return

  const registration = await navigator.serviceWorker?.ready
  if (registration) {
    await registration.showNotification(title, { body, icon: '/vite.svg' })
    return
  }

  new Notification(title, { body })
}

function Settings() {
  const navigate = useNavigate()
  const { state, setState } = useGameStore()

  const [phase, setPhase] = useState('focus')
  const [remainingSec, setRemainingSec] = useState(FOCUS_SECONDS)
  const [isRunning, setIsRunning] = useState(false)
  const [toast, setToast] = useState('')
  const [coinFx, setCoinFx] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported',
  )
  const [reminderTime, setReminderTime] = useState(state.settings.reminderTime ?? '21:00')
  const [reminderEnabled, setReminderEnabled] = useState(state.settings.reminderEnabled ?? false)

  const reminderTimeoutRef = useRef(null)

  const shouldShowBanner =
    notificationPermission === 'default' || notificationPermission === 'denied'

  const phaseLabel = phase === 'focus' ? '집중 시간' : '휴식 시간'
  const canSetReminder = notificationPermission === 'granted' && reminderEnabled

  const clearReminderTimer = () => {
    if (reminderTimeoutRef.current) {
      clearTimeout(reminderTimeoutRef.current)
      reminderTimeoutRef.current = null
    }
  }

  const showToast = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 1800)
  }

  const scheduleReminder = (time) => {
    clearReminderTimer()
    if (!canSetReminder) return

    const delay = computeReminderDelay(time)
    if (delay == null) return

    reminderTimeoutRef.current = window.setTimeout(async () => {
      await showAppNotification('오늘 노트 쓸 시간이야!', '지금 오늘의 기록을 남겨볼까요?')
      scheduleReminder(time)
    }, delay)
  }

  useEffect(() => {
    if (!isRunning) return undefined

    const interval = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval)
          setIsRunning(false)

          if (phase === 'focus') {
            setState((current) => ({
              ...current,
              user: {
                ...current.user,
                gold: (current.user.gold ?? 0) + 5,
              },
            }))
            setCoinFx(true)
            window.setTimeout(() => setCoinFx(false), 900)
            showToast('집중 완료! 코인 +5')
            showAppNotification('집중 완료! 잘했어 🎉', '5분 휴식하고 다시 힘내요!')
            setPhase('break')
            return BREAK_SECONDS
          }

          showToast('휴식 완료! 다시 집중해볼까요?')
          showAppNotification('휴식 완료!', '다음 집중 시간을 시작해볼까요?')
          setPhase('focus')
          return FOCUS_SECONDS
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [isRunning, phase, setState])

  useEffect(() => {
    scheduleReminder(reminderTime)
    return clearReminderTimer
  }, [canSetReminder, reminderTime])

  const onRequestPermission = async () => {
    if (!('Notification' in window)) {
      showToast('이 브라우저는 알림을 지원하지 않아요.')
      return
    }

    const permission = await Notification.requestPermission()
    setNotificationPermission(permission)

    if (permission === 'granted') {
      showToast('알림 권한이 허용됐어요.')
      return
    }

    showToast('알림 권한이 거부되어 있어요.')
  }

  const onResetTimer = () => {
    setIsRunning(false)
    setPhase('focus')
    setRemainingSec(FOCUS_SECONDS)
  }

  const onSaveReminder = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        reminderTime,
        reminderEnabled,
      },
    }))
    showToast('리마인더 설정을 저장했어요.')
  }

  const progressPercent = useMemo(() => {
    const total = phase === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS
    return Math.round(((total - remainingSec) / total) * 100)
  }, [phase, remainingSec])

  return (
    <main className="relative flex min-h-screen flex-col items-center bg-[#f5f0ff] px-4 py-6">
      {shouldShowBanner && (
        <section className="mb-4 w-full max-w-md rounded-2xl border border-amber-300 bg-amber-50 p-3 shadow-sm">
          <p className="text-xs text-amber-900">
            알림이 꺼져 있어 타이머/리마인더 알림을 받을 수 없어요.
          </p>
          <button
            type="button"
            onClick={onRequestPermission}
            className="mt-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white"
          >
            알림 허용
          </button>
        </section>
      )}

      <section className="w-full max-w-md rounded-2xl bg-white/90 p-4 shadow-sm">
        <h1 className="text-lg font-bold text-violet-700">설정</h1>
        <p className="mt-1 text-sm text-gray-600">코인: {state.user.gold ?? 0}</p>
      </section>

      <section className="mt-5 w-full max-w-md rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-700">공부/업무 타이머 (뽀모도로)</h2>
        <p className="mt-1 text-xs text-gray-500">25분 집중 + 5분 휴식</p>

        <div className="mt-4 rounded-xl bg-violet-50 p-4 text-center">
          <p className="text-xs text-violet-600">{phaseLabel}</p>
          <p className="mt-1 text-4xl font-bold tracking-wider text-violet-800">
            {formatSeconds(remainingSec)}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-violet-100">
            <div
              className="h-full rounded-full bg-violet-500 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setIsRunning(true)}
            disabled={isRunning}
            className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white disabled:bg-violet-300"
          >
            시작
          </button>
          <button
            type="button"
            onClick={() => setIsRunning(false)}
            disabled={!isRunning}
            className="rounded-xl bg-gray-600 px-3 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
          >
            일시정지
          </button>
          <button
            type="button"
            onClick={onResetTimer}
            className="rounded-xl bg-rose-500 px-3 py-2 text-sm font-semibold text-white"
          >
            리셋
          </button>
        </div>
      </section>

      <section className="mt-5 w-full max-w-md rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-700">일일 리마인더</h2>
        <p className="mt-1 text-xs text-gray-500">원하는 시간에 노트 알림을 보냅니다.</p>

        <div className="mt-3 flex items-center gap-3">
          <input
            type="time"
            value={reminderTime}
            onChange={(event) => setReminderTime(event.target.value)}
            className="rounded-xl border border-violet-200 px-3 py-2 text-sm outline-none focus:border-violet-400"
          />
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(event) => setReminderEnabled(event.target.checked)}
            />
            리마인더 켜기
          </label>
        </div>

        <button
          type="button"
          onClick={onSaveReminder}
          className="mt-3 w-full rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white"
        >
          리마인더 저장
        </button>
        {notificationPermission !== 'granted' && (
          <p className="mt-2 text-xs text-amber-700">
            리마인더를 받으려면 먼저 알림 권한을 허용해주세요.
          </p>
        )}
      </section>

      <section className="mt-5 w-full max-w-md rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-700">QR 코드</h2>
        <p className="mt-1 text-xs text-gray-500">
          현재 앱 주소를 QR로 저장해 노트에 붙여둘 수 있어요.
        </p>
        <button
          type="button"
          onClick={() => navigate('/qrcode')}
          className="mt-3 w-full rounded-xl border border-violet-300 px-3 py-2 text-sm font-semibold text-violet-700"
        >
          QR 코드 페이지 열기
        </button>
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
              className={`rounded-lg px-2 py-2 ${index === 4 ? 'bg-violet-100 font-semibold text-violet-700' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {coinFx && (
        <div className="pointer-events-none fixed right-5 top-5 z-20 rounded-xl bg-amber-300 px-3 py-2 text-sm font-bold text-amber-900 animate-[coinGain_900ms_ease-out_forwards]">
          +5 코인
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

export default Settings
