import { useEffect, useState } from 'react'
import { BOOKS, STORES, FLOW, seed, tot, book, store, brl, fdate, ymd, addDays } from './data.js'

const KEY = 'jubart-erp-v1'
const SKEY = 'jubart-surface-key'
const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x?.orders) return x } catch { /* sem armazenamento */ } return seed() }
const hasKey = () => { try { return !!localStorage.getItem(SKEY) } catch { return false } }

export default function App() {
  const [S, setS] = useState(load)
  const [view, setView] = useState('pedidos')
  const [sel, setSel] = useState(1006)
  const [cfg, setCfg] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S))
      // resumo lido pelo miniapp "A receber" da sidebar quando a API não responde ao navegador
      localStorage.setItem('jubart-recebiveis', JSON.stringify(S.orders.map(o => ({ pedido_id: o.id, livraria: store(o.st).n, status: o.status, vencimento: o.venc, total: tot(o).total }))))
    } catch { /* ignora */ }
  }, [S])

  const setStatus = (id, status) => setS(s => {
    const o = s.orders.find(x => x.id === id)
    const stock = { ...s.stock }
    if (status === 'Cancelado') o.items.forEach(([i, q]) => { stock[i] += q })
    return { ...s, stock, orders: s.orders.map(x => x.id === id ? { ...x, status } : x) }
  })
  const addOrder = d => {
    const id = S.next
    const stock = { ...S.stock }
    d.items.forEach(([i, q]) => { stock[i] -= q })
    setS({ next: id + 1, stock, orders: [...S.orders, { ...d, id, date: ymd(addDays(0)), venc: ymd(addDays(store(d.st).pz)), status: 'Confirmado' }] })
    setSel(id); setView('pedidos')
  }
  const tabs = [['pedidos', 'Pedidos'], ['novo', 'Novo pedido'], ['catalogo', 'Catálogo'], ['livrarias', 'Livrarias']]

  return <>
    <header>
      <div className="brand">
        <img src="logo-icon.png" alt="Logo JubArt, baleia jubarte" width="44" height="44" />
        <div><b>JubArt</b><small>Distribuidora de livros · ERP de teste</small></div>
      </div>
      <nav aria-label="Seções">
        {tabs.map(([v, l]) => <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => setView(v)}>{l}</button>)}
        <button className="ghost" onClick={() => setCfg(true)}>Configurar Surface</button>
      </nav>
    </header>
    <div className="sample">Dados fictícios para teste. As telas usam dados de exemplo guardados neste navegador. O botão Surface, no canto inferior direito, abre o miniapp A receber.</div>
    {!hasKey() && <div className="warn">A sidebar do Surface ainda não tem a chave da API. <button onClick={() => setCfg(true)}>Configurar Surface</button></div>}
    <main>
      {view === 'pedidos' && <Pedidos S={S} sel={sel} setSel={setSel} setView={setView} setStatus={setStatus} />}
      {view === 'novo' && <Novo S={S} addOrder={addOrder} />}
      {view === 'catalogo' && <Catalogo S={S} />}
      {view === 'livrarias' && <Livrarias S={S} />}
    </main>
    {cfg && <Config close={() => setCfg(false)} />}
  </>
}

function Pedidos({ S, sel, setSel, setView, setStatus }) {
  const [q, setQ] = useState('')
  const [fs, setFs] = useState('')
  const act = S.orders.filter(o => o.status !== 'Cancelado')
  const aberto = act.filter(o => o.status !== 'Entregue')
  const list = S.orders
    .filter(o => (!fs || o.status === fs) && (!q || String(o.id).includes(q) || store(o.st).n.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.id - a.id)
  const o = S.orders.find(x => x.id === sel)
  return <div className="split">
    <section>
      <div className="title"><h1>Pedidos de livrarias</h1><button className="pri" onClick={() => setView('novo')}>Novo pedido</button></div>
      <div className="kpis">
        <div className="kpi hi"><span>A receber em pedidos abertos</span><b>{brl(aberto.reduce((a, x) => a + tot(x).total, 0))}</b></div>
        <div className="kpi"><span>Pedidos abertos</span><b>{aberto.length}</b></div>
        <div className="kpi"><span>Entregues</span><b>{act.length - aberto.length}</b></div>
      </div>
      <div className="filters">
        <input type="search" placeholder="Buscar por número ou livraria" aria-label="Buscar pedidos" value={q} onChange={e => setQ(e.target.value)} />
        <select aria-label="Filtrar status" value={fs} onChange={e => setFs(e.target.value)}>
          <option value="">Todos os status</option>{[...FLOW, 'Cancelado'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="scroll"><table>
        <thead><tr><th>Pedido</th><th>Livraria</th><th>Vencimento</th><th className="n">Total</th><th>Status</th></tr></thead>
        <tbody>
          {list.map(x => <tr key={x.id} className={x.id === sel ? 'sel' : ''} tabIndex={0} onClick={() => setSel(x.id)} onKeyDown={e => e.key === 'Enter' && setSel(x.id)}>
            <td><b>#{x.id}</b></td><td>{store(x.st).n}</td><td>{fdate(x.venc)}</td><td className="n">{brl(tot(x).total)}</td><td><span className={'pill ' + x.status}>{x.status}</span></td>
          </tr>)}
          {!list.length && <tr><td colSpan={5}>Nenhum pedido encontrado.</td></tr>}
        </tbody>
      </table></div>
    </section>
    {o && <Detalhe o={o} setStatus={setStatus} />}
  </div>
}

function Detalhe({ o, setStatus }) {
  const t = tot(o), i = FLOW.indexOf(o.status)
  return <aside aria-label="Detalhe do pedido">
    <h2>Pedido #{o.id}</h2>
    <p>{store(o.st).n}</p>
    {o.items.map(([k, q]) => <div className="row" key={k}><span>{q}× {book(k).t}</span><span>{brl(book(k).p * q)}</span></div>)}
    <div className="row sep"><span>Desconto {o.d}%</span><span>− {brl(t.desc)}</span></div>
    <div className="row"><span>Frete</span><span>{brl(+o.fr || 0)}</span></div>
    <div className="row big"><b>Total</b><b>{brl(t.total)}</b></div>
    <div className="row"><span>Vencimento</span><span>{fdate(o.venc)}</span></div>
    <div className="row"><span>Status</span><span className={'pill ' + o.status}>{o.status}</span></div>
    <div className="acts">
      {i >= 0 && i < FLOW.length - 1 && <button className="pri" onClick={() => setStatus(o.id, FLOW[i + 1])}>Mover para {FLOW[i + 1]}</button>}
      {(o.status === 'Confirmado' || o.status === 'Separação') && <button onClick={() => setStatus(o.id, 'Cancelado')}>Cancelar</button>}
    </div>
  </aside>
}

function Novo({ S, addOrder }) {
  const [D, setD] = useState({ st: '', items: [['', 1]], d: 0, fr: 0 })
  const s = store(+D.st)
  const valid = D.items.filter(([i, q]) => i && q > 0)
  const t = tot({ ...D, items: valid })
  const over = valid.filter(([i, q]) => q > S.stock[i])
  const item = (k, pos, v) => setD({ ...D, items: D.items.map((it, j) => j === k ? (pos ? [it[0], v] : [v, it[1]]) : it) })
  return <section className="narrow">
    <div className="title"><h1>Novo pedido</h1></div>
    <div className="card">
      <label className="lab" htmlFor="st">Livraria</label>
      <select id="st" value={D.st} onChange={e => { const x = store(+e.target.value); setD({ ...D, st: e.target.value, d: x ? x.d : D.d }) }}>
        <option value="">Escolha a livraria</option>{STORES.map(x => <option key={x.id} value={x.id}>{x.n} · {x.c}</option>)}
      </select>
      {s && <p className="hint">Desconto padrão {s.d}% · prazo {s.pz} dias · vence em {fdate(ymd(addDays(s.pz)))}</p>}
      <span className="lab">Itens</span>
      {D.items.map(([i, q], k) => <div className="item" key={k}>
        <select aria-label={'Livro ' + (k + 1)} value={i} onChange={e => item(k, 0, e.target.value)}>
          <option value="">Escolha o livro</option>{BOOKS.map(b => <option key={b.isbn} value={b.isbn}>{b.t} · {brl(b.p)} · {S.stock[b.isbn]} em estoque</option>)}
        </select>
        <input type="number" min="1" aria-label={'Quantidade ' + (k + 1)} value={q} onChange={e => item(k, 1, Math.max(1, parseInt(e.target.value) || 1))} />
        <button aria-label={'Remover item ' + (k + 1)} onClick={() => setD({ ...D, items: D.items.length > 1 ? D.items.filter((_, j) => j !== k) : [['', 1]] })}>×</button>
      </div>)}
      <button onClick={() => setD({ ...D, items: [...D.items, ['', 1]] })}>Adicionar livro</button>
      <div className="two">
        <div><label className="lab" htmlFor="dd">Desconto (%)</label><input id="dd" type="number" min="0" max="70" value={D.d} onChange={e => setD({ ...D, d: Math.min(70, Math.max(0, +e.target.value || 0)) })} /></div>
        <div><label className="lab" htmlFor="fr">Frete (R$)</label><input id="fr" type="number" min="0" step="0.01" value={D.fr} onChange={e => setD({ ...D, fr: Math.max(0, +e.target.value || 0) })} /></div>
      </div>
      <div className="totals">
        <div className="row"><span>Subtotal</span><span>{brl(t.sub)}</span></div>
        <div className="row"><span>Desconto</span><span>− {brl(t.desc)}</span></div>
        <div className="row"><span>Frete</span><span>{brl(+D.fr || 0)}</span></div>
        <div className="row big"><b>Total</b><b>{brl(t.total)}</b></div>
      </div>
      {over.length > 0 && <p className="err">Estoque insuficiente para {over.map(([i]) => book(i).t).join(', ')}.</p>}
      <div className="acts end"><button className="pri" disabled={!s || !valid.length || over.length > 0} onClick={() => addOrder({ st: +D.st, items: valid, d: D.d, fr: +D.fr || 0 })}>Confirmar pedido</button></div>
    </div>
  </section>
}

function Catalogo({ S }) {
  return <section>
    <div className="title"><h1>Catálogo e estoque</h1></div>
    <div className="scroll"><table>
      <thead><tr><th>Título</th><th>Autor</th><th>Editora</th><th className="n">Preço</th><th className="n">Estoque</th></tr></thead>
      <tbody>{BOOKS.map(b => <tr key={b.isbn}><td><b>{b.t}</b><br /><small>ISBN {b.isbn}</small></td><td>{b.a}</td><td>{b.ed}</td><td className="n">{brl(b.p)}</td><td className={'n' + (S.stock[b.isbn] < 20 ? ' low' : '')}>{S.stock[b.isbn]}</td></tr>)}</tbody>
    </table></div>
    <p className="hint">Estoque abaixo de 20 aparece em vermelho. Os ISBNs são fictícios.</p>
  </section>
}

function Livrarias({ S }) {
  return <section>
    <div className="title"><h1>Livrarias clientes</h1></div>
    <div className="scroll"><table>
      <thead><tr><th>Livraria</th><th>Cidade</th><th className="n">Desconto</th><th className="n">Prazo</th><th className="n">Pedidos</th><th className="n">Comprado</th></tr></thead>
      <tbody>{STORES.map(s => { const os = S.orders.filter(o => o.st === s.id && o.status !== 'Cancelado'); return <tr key={s.id}><td><b>{s.n}</b></td><td>{s.c}</td><td className="n">{s.d}%</td><td className="n">{s.pz} dias</td><td className="n">{os.length}</td><td className="n">{brl(os.reduce((a, o) => a + tot(o).total, 0))}</td></tr> })}</tbody>
    </table></div>
  </section>
}

function Config({ close }) {
  const [k, setK] = useState('')
  const saved = hasKey()
  const save = e => {
    e.preventDefault()
    try { k.trim() ? localStorage.setItem(SKEY, k.trim()) : localStorage.removeItem(SKEY) } catch { /* ignora */ }
    location.reload()
  }
  return <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="cfg-t">
    <form className="dlg" onSubmit={save}>
      <h2 id="cfg-t">Configurar Surface</h2>
      <p>Cole a chave da API do app JubArt 2 (portal Surface One, aba Documentação). Ela fica guardada só neste navegador e não vai para o repositório.</p>
      <p className="hint">{saved ? 'Já existe uma chave salva. Salvar em branco remove a chave.' : 'Nenhuma chave salva ainda.'}</p>
      <label className="lab" htmlFor="sk">Chave da API</label>
      <input id="sk" type="password" autoComplete="off" value={k} onChange={e => setK(e.target.value)} />
      <div className="acts end"><button type="button" onClick={close}>Cancelar</button><button className="pri" type="submit">Salvar e recarregar</button></div>
    </form>
  </div>
}
