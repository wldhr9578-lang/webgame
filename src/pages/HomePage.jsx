import useGameStore from '../store/useGameStore'

function HomePage() {
  const { state } = useGameStore()
  const displayName = `${state.user.nickname ?? ''}${state.user.honorific ?? ''}`

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col p-6">
      <header className="mb-6 rounded-2xl bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold text-violet-700">오늘의 노트</h1>
        <p className="mt-1 text-sm text-gray-600">{displayName} 환영해요!</p>
      </header>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-800">초기 게임 상태</h2>
        <pre className="overflow-auto rounded-lg bg-gray-50 p-4 text-xs text-gray-700">
          {JSON.stringify(state, null, 2)}
        </pre>
      </section>
    </main>
  )
}

export default HomePage
