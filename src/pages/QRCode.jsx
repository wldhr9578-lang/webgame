import { QRCodeCanvas } from 'qrcode.react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/useGameStore'

function QRCodePage() {
  const navigate = useNavigate()
  const { state } = useGameStore()

  const appUrl = useMemo(() => window.location.href, [])
  const userName = state.user.nickname ?? '플레이어'
  const characterName = state.user.characterName ?? '기본 캐릭터'

  const onDownloadPng = () => {
    const canvas = document.getElementById('app-qr-canvas')
    if (!(canvas instanceof HTMLCanvasElement)) return

    const link = document.createElement('a')
    link.download = 'today-note-qr.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f0ff] px-4 py-6">
      <section className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 shadow-sm print:shadow-none">
        <div className="text-center">
          <h1 className="text-xl font-bold text-gray-800">오늘의 노트 QR</h1>
          <p className="mt-2 text-sm text-gray-600">
            이 QR코드를 노트에 붙여두세요. 언제든 접속할 수 있어요.
          </p>
        </div>

        <div className="mt-5 flex justify-center rounded-2xl border border-dashed border-violet-200 bg-violet-50 p-4">
          <QRCodeCanvas
            id="app-qr-canvas"
            value={appUrl}
            size={220}
            includeMargin
            bgColor="#ffffff"
            fgColor="#1f1d2b"
          />
        </div>

        <div className="mt-4 rounded-2xl border border-pink-200 bg-pink-50 px-4 py-3 text-center">
          <p className="text-sm font-semibold text-pink-700">{userName}</p>
          <p className="mt-1 text-xs text-pink-600">{characterName}</p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDownloadPng}
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
          >
            QR코드 PNG 다운로드
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="rounded-xl border border-violet-300 px-4 py-2 text-sm font-semibold text-violet-700"
          >
            설정으로 돌아가기
          </button>
        </div>
      </section>
    </main>
  )
}

export default QRCodePage
