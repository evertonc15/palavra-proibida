import { useEffect, useRef, useState } from 'react'
import { Plus, X, Check, Trash2 } from 'lucide-react'
import { normalize, parseWords } from './game'

export function Dialog({ title, children, close }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={close}
    onClick={event => { if (event.target === dialog.current) close() }}>
    <section className="dialog-inner">
      <button className="close" onClick={close} aria-label="Fechar"><X /></button>
      <h2 id="dialog-title">{title}</h2>
      {children}
    </section>
  </dialog>
}

export function Help({ close }) {
  return <Dialog title="Como jogar" close={close}>
    <ol>
      <li>Escolha ou sorteie uma categoria. O jogo sorteia a palavra proibida em segredo.</li>
      <li>Como organizador, esconda a tela dos outros e segure <b>Ver palavra</b>. Solte para ocultar.</li>
      <li>Cada pessoa fala uma palavra da categoria, na sua vez. O organizador ouve as respostas.</li>
      <li>Alguém disse a palavra proibida? Aperte <b>Perdeu!</b> para revelar. Se ninguém perdeu, use <b>Revelar palavra</b>.</li>
      <li>Jogue outra rodada ou troque de categoria.</li>
    </ol>
    <button className="btn purple wide" onClick={close}>Entendi!</button>
  </Dialog>
}

export function Editor({ categories, custom, update, close }) {
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const words = parseWords(text)

  function select(value) {
    const selected = custom.find(c => c.id === value)
    setId(value)
    setName(selected?.name || '')
    setText(selected?.words.join(', ') || '')
    setError('')
    setConfirm(false)
  }

  function commit(next) {
    if (update(next)) close()
    else setError('Não foi possível salvar. Verifique o espaço e o armazenamento do navegador.')
  }

  function save(event) {
    event.preventDefault()
    const title = name.trim().replace(/\s+/g, ' ')
    if (!normalize(title)) return setError('Digite o nome da categoria.')
    if (categories.some(c => c.id !== id && normalize(c.name) === normalize(title))) {
      return setError('Essa categoria já existe. Escolha outro nome.')
    }
    if (!words.length) return setError('Adicione pelo menos uma palavra.')
    if (words.some(word => word.length > 50)) return setError('Use até 50 caracteres por palavra.')
    const category = { id: id || crypto.randomUUID(), custom: true, name: title, words, color: 'lilac' }
    commit(id ? custom.map(c => c.id === id ? category : c) : [category, ...custom])
  }

  return <Dialog title={id ? 'Editar categoria' : 'Nova categoria'} close={close}>
    <form onSubmit={save}>
      {!!custom.length && <label>Minhas categorias
        <select value={id} onChange={event => select(event.target.value)}>
          <option value="">Criar nova categoria</option>
          {custom.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>}
      <label>Nome da categoria
        <input value={name} placeholder="Ex. Brinquedos" maxLength={36}
          onChange={event => setName(event.target.value)} />
      </label>
      <label>Palavras
        <textarea rows={4} value={text} placeholder="Bola, boneca, carrinho, pião…"
          onChange={event => setText(event.target.value)} />
      </label>
      <small>Separe por vírgula ou linha. {words.length} {words.length === 1 ? 'palavra única' : 'palavras únicas'}.</small>
      {error && <p role="alert">{error}</p>}
      <button className="btn purple wide" type="submit">{id ? <Check /> : <Plus />}Salvar categoria</button>
      {id && <button type="button" className="plain danger"
        onClick={() => confirm ? commit(custom.filter(c => c.id !== id)) : setConfirm(true)}>
        <Trash2 size={19} />{confirm ? 'Confirmar exclusão' : 'Excluir categoria'}
      </button>}
    </form>
  </Dialog>
}
