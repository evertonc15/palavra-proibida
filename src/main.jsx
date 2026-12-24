import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight, CircleHelp, Dices, Eye, EyeOff, LockKeyhole,
  Maximize, Minimize, Plus, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react'
import { categories } from './categories'
import { drawWord, drawCategory, readStorage, saveStorage } from './game'
import { Editor, Help } from './Dialogs'
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource-variable/nunito'
import './styles.css'

const CUSTOM = 'palavra-proibida:categorias'
const HISTORY = 'palavra-proibida:historico'
const SOUND = 'palavra-proibida:som'

function Sticker({ category }) {
  if (category.custom) return <Sparkles className="custom-icon" />
  return <svg className="sticker" aria-hidden="true" viewBox="0 0 100 100"
    fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <use href={'./categories.svg#' + category.id} />
  </svg>
}

function Header({ help, sound, toggleSound }) {
  const [full, setFull] = useState(false)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement)
    function escape(e) { if (e.key === 'Escape') setFallback(false) }
    document.addEventListener('fullscreenchange', sync)
    window.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  useEffect(() => { document.body.classList.toggle('expanded', fallback) }, [fallback])

  async function toggleFull() {
    if (fallback) return setFallback(false)
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setFallback(true)
    }
  }

  const soundLabel = sound ? 'Desativar som' : 'Ativar som'
  const fullLabel = full || fallback ? 'Sair da tela cheia' : 'Tela cheia'
  return <header>
    <div className="logo" aria-label="Palavra Proibida" role="img">
      <img src="./mark.svg" alt="" />
      <div aria-hidden="true">Palavra<span>Proibida</span></div>
    </div>
    <nav aria-label="Opções do jogo">
      <button className="btn help" onClick={help} aria-label="Como jogar"><CircleHelp /><span>Como jogar</span></button>
      <button className="btn icon" onClick={toggleSound} aria-label={soundLabel} title={soundLabel}>
        {sound ? <Volume2 /> : <VolumeX />}
      </button>
      <button className="btn icon" onClick={toggleFull} aria-label={fullLabel} title={fullLabel}>
        {full || fallback ? <Minimize /> : <Maximize />}
      </button>
    </nav>
  </header>
}

function Picker({ all, start, create }) {
  return <main className="picker">
    <div className="intro">
      <h1>Escolha uma categoria</h1>
      <div className="actions">
        <button className="btn purple" onClick={() => start(drawCategory(all), true)}><Dices />Sortear categoria</button>
        <button className="btn" onClick={create}><Plus />Nova categoria</button>
      </div>
    </div>
    <div className="grid">
      {all.map(c => <button className={'tile ' + c.color} key={c.id} onClick={() => start(c)}>
        <Sticker category={c} />
        <span>{c.name}</span>
      </button>)}
      <button className="tile create" onClick={create}><Plus /><span>Criar categoria</span></button>
    </div>
  </main>
}

function Confetti() {
  return <div className="confetti" aria-hidden="true">
    {Array.from({ length: 52 }, (_, i) => <i key={i} style={{
      left: (i * 37 % 100) + '%', animationDelay: (i % 11) * 0.055 + 's',
      background: ['#ff496c','#6846ea','#51dca6','#ff961d','#22b1ff'][i % 5],
      '--drift': (i % 2 ? -1 : 1) * (25 + i * 11 % 135) + 'px'
    }} />)}
  </div>
}

function Round({ round, home, next, finish, dialogOpen }) {
  const [peek, setPeek] = useState(false)
  const { category, word, end } = round
  const lost = end === 'lost'
  const hide = () => setPeek(false)
  useEffect(() => {
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  useEffect(() => { if (dialogOpen) setPeek(false) }, [dialogOpen])
  const visible = end || (peek && !dialogOpen)
  return <main className="round">
    {end && <Confetti />}
    <section className={'board ' + category.color}>
      {lost && <div className="lost">Perdeu!</div>}
      {!lost && <Sticker category={category} />}
      <h1>{category.name}</h1>
      <div className="secret">
        <div className="caption">{visible ? <Eye size={20} /> : <LockKeyhole size={19} />} Palavra proibida</div>
        {visible
          ? <strong className={'word ' + (end ? 'pop ' : '') + (word.length > 16 ? 'long' : '')}>{word}</strong>
          : <div className="hidden-word" aria-label="Palavra oculta">••••••</div>}
        {!end && <>
          <button className="btn peek" onPointerDown={e => {
            if (e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            setPeek(true)
          }} onPointerUp={hide} onPointerCancel={hide} onLostPointerCapture={hide}
            onContextMenu={e => e.preventDefault()} onBlur={hide}
            onKeyDown={e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); setPeek(true) } }}
            onKeyUp={hide}>
            {peek ? <EyeOff /> : <Eye />}{peek ? 'Solte para ocultar' : 'Ver palavra'}
          </button>
          <p>Segure para ver. Só o organizador deve olhar!</p>
        </>}
      </div>
      <div className="actions">
        {end ? <button className="btn purple" onClick={next}>Próxima rodada <ArrowRight /></button> : <>
          <button className="btn red" onClick={() => finish('lost')}><Zap fill="currentColor" />Perdeu!</button>
          <button className="btn" onClick={() => finish('revealed')}>Revelar palavra</button>
        </>}
      </div>
    </section>
    <button className="plain" onClick={home}><ArrowLeft size={21} />Trocar categoria</button>
  </main>
}

function App() {
  const [custom, setCustom] = useState(() => readStorage('localStorage', CUSTOM, []))
  const [sound, setSound] = useState(() => readStorage('localStorage', SOUND, true))
  const [round, setRound] = useState(null)
  const [dialog, setDialog] = useState('')
  const [history, setHistory] = useState(() => readStorage('sessionStorage', HISTORY, {}))
  const audio = useRef(null)
  const all = [...custom, ...categories]

  function start(category, random = false) {
    const draw = drawWord(category, history)
    setHistory(draw.history)
    saveStorage('sessionStorage', HISTORY, draw.history)
    setRound({ category, random, word: draw.word })
    window.scrollTo(0, 0)
  }

  function finish(end) {
    setRound({ ...round, end })
    if (sound && end === 'lost') {
      audio.current.currentTime = 0
      audio.current.play().catch(() => {})
    }
  }

  function next() {
    start(round.random ? drawCategory(all, round.category.id) : round.category, round.random)
  }

  return <>
    <Header help={() => setDialog('help')} sound={sound} toggleSound={() => {
      if (sound) audio.current.pause()
      saveStorage('localStorage', SOUND, !sound)
      setSound(!sound)
    }} />
    {round ? <Round key={history[round.category.id].length + round.category.id}
      round={round} home={() => setRound(null)} next={next} finish={finish} dialogOpen={!!dialog} />
      : <Picker all={all} start={start} create={() => setDialog('editor')} />}
    {dialog === 'help' && <Help close={() => setDialog('')} />}
    {dialog === 'editor' && <Editor categories={all} custom={custom} close={() => setDialog('')}
      update={items => {
        if (!saveStorage('localStorage', CUSTOM, items)) return false
        setCustom(items)
        return true
      }} />}
    <audio ref={audio} src="./perdeu.wav" preload="auto" />
  </>
}

createRoot(document.getElementById('root')).render(<App />)
