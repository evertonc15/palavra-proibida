import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categories } from '../src/categories.js'
import { drawWord, drawCategory, normalize, parseWords } from '../src/game.js'

test('as 19 categorias têm identificadores únicos e pelo menos 15 palavras distintas', () => {
  assert.equal(categories.length, 19)
  assert.equal(new Set(categories.map(c => c.id)).size, categories.length)
  for (const c of categories) {
    const keys = c.words.map(normalize)
    assert.ok(keys.length >= 15 && !keys.includes(''), c.name)
    assert.equal(new Set(keys).size, keys.length, c.name)
  }
})

test('três ciclos completos por categoria, sem repetição na virada', () => {
  for (const category of categories) {
    let history = {}
    let previous
    for (let i = 0; i < 3; i++) {
      const drawn = new Set()
      for (let j = 0; j < category.words.length; j++) {
        const result = drawWord(category, history)
        assert.notEqual(result.word, previous)
        drawn.add(result.word)
        previous = result.word
        history = result.history
      }
      assert.deepEqual(drawn, new Set(category.words))
    }
  }
})

test('ao trocar de categoria dá preferência a palavras ainda não usadas', () => {
  const { history } = drawWord({ id: 'a', words: ['Maçã'] })
  const other = { id: 'b', words: ['maca', 'Kiwi'] }
  assert.equal(drawWord(other, history).word, 'Kiwi')
  assert.equal(drawWord({ id: 'a', words: ['Maçã'] }, history).word, 'Maçã')
})

test('a próxima categoria aleatória muda e sempre pertence à lista', () => {
  for (const c of categories) {
    const next = drawCategory(categories, c.id)
    assert.ok(categories.includes(next))
    assert.notEqual(next.id, c.id)
  }
})

test('aceita vários separadores e ignora palavras vazias e duplicadas', () => {
  assert.deepEqual(parseWords(' Maçã, maca; \nMAÇÃ,\r\n Chá    gelado;chá gelado,'), ['Maçã', 'Chá gelado'])
})
