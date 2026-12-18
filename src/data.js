// Dados fictícios, iguais aos do banco de teste no Neon.
export const BOOKS = [
  { isbn: '978-65-0001-001', t: 'O mapa das marés', a: 'Helena Prado', ed: 'Editora Farol', p: 59.9, s: 170 },
  { isbn: '978-65-0001-002', t: 'Cozinha de domingo', a: 'Rui Almeida', ed: 'Casa Tinta', p: 89.0, s: 70 },
  { isbn: '978-65-0001-003', t: 'Pequeno atlas de bichos', a: 'Lia Moraes', ed: 'Editora Farol', p: 42.5, s: 250 },
  { isbn: '978-65-0001-004', t: 'Contabilidade sem medo', a: 'Paulo Siqueira', ed: 'Gráfica Norte', p: 74.9, s: 47 },
  { isbn: '978-65-0001-005', t: 'A última estação', a: 'Marta Quintela', ed: 'Casa Tinta', p: 64.0, s: 110 },
  { isbn: '978-65-0001-006', t: 'Python para curiosos', a: 'Diego Fontes', ed: 'Gráfica Norte', p: 99.9, s: 34 },
  { isbn: '978-65-0001-007', t: 'Histórias do sertão novo', a: 'Joana Brito', ed: 'Editora Farol', p: 52.0, s: 170 },
  { isbn: '978-65-0001-008', t: 'Jardins verticais', a: 'Caio Ventura', ed: 'Casa Tinta', p: 79.5, s: 7 },
]
export const STORES = [
  { id: 1, n: 'Livraria Entrelinhas', c: 'Curitiba, PR', d: 30, pz: 28 },
  { id: 2, n: 'Sebo e Café Capítulo', c: 'Recife, PE', d: 25, pz: 21 },
  { id: 3, n: 'Livraria Ponto Final', c: 'Belo Horizonte, MG', d: 35, pz: 35 },
  { id: 4, n: 'Rede Leia Mais', c: 'São Paulo, SP', d: 40, pz: 45 },
]
export const FLOW = ['Confirmado', 'Separação', 'Enviado', 'Entregue']

const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }
export const addDays = (n, b = today()) => { const d = new Date(b); d.setDate(d.getDate() + n); return d }
export const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fdate = s => { const [y, m, d] = s.split('-'); return `${d}/${m}/${y}` }
export const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const book = i => BOOKS.find(b => b.isbn === i)
export const store = i => STORES.find(s => s.id === i)
export const tot = o => {
  const sub = o.items.reduce((a, [i, q]) => a + book(i).p * q, 0)
  const desc = sub * o.d / 100
  return { sub, desc, total: sub - desc + (+o.fr || 0) }
}

export function seed() {
  const mk = (id, st, days, items, status, fr = 0) => {
    const s = store(st)
    return { id, st, items, d: s.d, fr, date: ymd(addDays(-days)), venc: ymd(addDays(s.pz - days)), status }
  }
  return {
    next: 1007,
    stock: Object.fromEntries(BOOKS.map(b => [b.isbn, b.s])),
    orders: [
      mk(1001, 4, 20, [['978-65-0001-001', 40], ['978-65-0001-003', 60]], 'Entregue'),
      mk(1002, 1, 12, [['978-65-0001-005', 15], ['978-65-0001-002', 10]], 'Entregue', 35),
      mk(1003, 2, 8, [['978-65-0001-007', 20]], 'Enviado', 48),
      mk(1004, 3, 5, [['978-65-0001-004', 8], ['978-65-0001-006', 6]], 'Separação'),
      mk(1005, 2, 3, [['978-65-0001-003', 12]], 'Cancelado'),
      mk(1006, 4, 1, [['978-65-0001-001', 30], ['978-65-0001-005', 25], ['978-65-0001-008', 5]], 'Confirmado'),
    ],
  }
}
