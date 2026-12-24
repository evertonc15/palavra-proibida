export const normalize = text => text.trim().replace(/\s+/g, ' ')
  .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function parseWords(text) {
  const unique = new Map()
  for (const entry of text.split(/[,;\n]/)) {
    const word = entry.trim().replace(/\s+/g, ' ')
    const key = normalize(word)
    if (key && !unique.has(key)) unique.set(key, word)
  }
  return [...unique.values()]
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)]
}

export function drawCategory(categories, previousId) {
  const choices = categories.filter(c => c.id !== previousId)
  return pick(choices.length ? choices : categories)
}

export function drawWord(category, history = {}) {
  const { id, words } = category
  let used = history[id] || []
  let available = words.filter(word => !used.includes(normalize(word)))

  // Cada categoria reinicia seu ciclo apenas quando esgota as opções.
  if (!available.length) {
    available = words
    used = []
  }
  // Prefere palavras inéditas mesmo se duas categorias compartilharem termos.
  const seen = new Set(Object.values(history).flat())
  const fresh = available.filter(word => !seen.has(normalize(word)))
  const different = available.filter(word => normalize(word) !== history.last)
  const word = pick(fresh.length ? fresh : different.length ? different : available)
  const key = normalize(word)
  return { word, history: { ...history, [id]: [...used, key], last: key } }
}

export function readStorage(storage, key, fallback) {
  try {
    return JSON.parse(window[storage].getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function saveStorage(storage, key, value) {
  try {
    window[storage].setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
