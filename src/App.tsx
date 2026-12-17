import { useEffect, useMemo, useState } from 'react'
import { SERVICIOS, type Servicio } from './servicios'

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

function useAhora() {
  const [ahora, setAhora] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setAhora(new Date()), 20_000)
    const vis = () => document.visibilityState === 'visible' && setAhora(new Date())
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis) }
  }, [])
  return ahora
}

const normalizar = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function Tarjeta({ s, hora, dia }: { s: Servicio; hora: number; dia: number }) {
  const e = s.estado(hora, dia)
  const [copiado, setCopiado] = useState(false)
  const copiar = async () => {
    try { await navigator.clipboard.writeText(s.url); setCopiado(true); setTimeout(() => setCopiado(false), 1600) } catch { /* sin portapapeles */ }
  }
  return (
    <article className="card" style={{ '--c': s.color } as React.CSSProperties}>
      <header className="card-head">
        <span className="sigla" aria-hidden>{s.sigla}</span>
        <div className="titulos">
          <h2>{s.nombre}</h2>
          <p className="bajada">{s.bajada}</p>
        </div>
        <span className={`estado ${e.tono}`}><i />{e.texto}</span>
      </header>
      {(s.reglas.length > 0 || s.urgencia) && (
        <ul className="reglas">
          {s.reglas.map((r) => <li key={r}>{r}</li>)}
          {s.urgencia && <li className="urg"><b>Urgencias</b> {s.urgencia}</li>}
        </ul>
      )}
      <div className="acciones">
        <a className="abrir" href={s.url} target="_blank" rel="noopener noreferrer">
          Abrir formulario
          <svg viewBox="0 0 24 24" aria-hidden><path d="M7 17 17 7M9 7h8v8" /></svg>
        </a>
        <button className="copiar" onClick={copiar} aria-label={`Copiar enlace de ${s.nombre}`}>
          {copiado ? '✓' : (
            <svg viewBox="0 0 24 24" aria-hidden><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>
          )}
        </button>
      </div>
    </article>
  )
}

export default function App() {
  const ahora = useAhora()
  const [q, setQ] = useState('')
  const hora = ahora.getHours() + ahora.getMinutes() / 60
  const dia = ahora.getDay()
  const lista = useMemo(() => {
    const n = normalizar(q.trim())
    return n ? SERVICIOS.filter((s) => normalizar(`${s.nombre} ${s.bajada} ${s.reglas.join(' ')}`).includes(n)) : SERVICIOS
  }, [q])
  const abiertos = SERVICIOS.filter((s) => s.estado(hora, dia).tono === 'ok').length
  const hhmm = ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })

  return (
    <div className="app">
      <header className="top">
        <div className="top-in">
          <div>
            <p className="kicker"><span className="largo">UTIM · Hospital de Niños Ricardo Gutiérrez</span><span className="corto">UTIM · HNRG</span></p>
            <h1>Interconsultas</h1>
          </div>
          <div className="reloj" aria-live="polite">
            <span className="hora">{hhmm}</span>
            <span className="dia">{DIAS[dia]} {ahora.getDate()}/{ahora.getMonth() + 1}</span>
          </div>
        </div>
        <div className="top-in barra">
          <label className="buscar">
            <svg viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="search" placeholder="Buscar servicio" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <p className="resumen"><b>{abiertos}</b> de {SERVICIOS.length} resuelven hoy</p>
        </div>
      </header>

      <main className="grid">
        {lista.map((s) => <Tarjeta key={s.id} s={s} hora={hora} dia={dia} />)}
        {lista.length === 0 && <p className="vacio">No hay servicios con «{q}».</p>}
      </main>

      <footer className="pie">
        Formularios de la cartelera de la UTIM, probados el 16/12/2026. El estado se calcula con la hora de este dispositivo.
      </footer>
    </div>
  )
}
