import { useEffect, useMemo, useRef, useState } from 'react'
import { SERVICIOS, type Servicio } from './servicios'

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const normalizar = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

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

function Grupo({ s, hora, dia }: { s: Servicio; hora: number; dia: number }) {
  const e = s.estado(hora, dia)
  return (
    <section className="grupo">
      <a className="fila" href={s.url} target="_blank" rel="noopener noreferrer">
        <span className="icono" style={{ background: s.color }} aria-hidden>{s.sigla}</span>
        <span className="textos">
          <span className="nombre">{s.nombre}</span>
          <span className={`estado ${e.tono}`}>{e.texto}</span>
        </span>
        <svg className="flecha" viewBox="0 0 12 20" aria-hidden><path d="M2 2l8 8-8 8" /></svg>
      </a>
      {(
        <div className="pie-grupo">
          <p>{s.bajada}.</p>
          {s.reglas.map((r) => <p key={r}>{r}</p>)}
          {s.urgencia && <p className="urg">{s.urgencia}</p>}
        </div>
      )}
    </section>
  )
}

export default function App() {
  const ahora = useAhora()
  const [q, setQ] = useState('')
  const [chico, setChico] = useState(false)
  const titulo = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = titulo.current
    if (!el) return
    const io = new IntersectionObserver(([x]) => setChico(!x.isIntersecting), { rootMargin: '-44px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const hora = ahora.getHours() + ahora.getMinutes() / 60
  const dia = ahora.getDay()
  const hhmm = ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
  const lista = useMemo(() => {
    const n = normalizar(q.trim())
    return n ? SERVICIOS.filter((s) => normalizar(`${s.nombre} ${s.bajada} ${s.reglas.join(' ')}`).includes(n)) : SERVICIOS
  }, [q])

  return (
    <>
      <nav className={`barra ${chico ? 'con-titulo' : ''}`}>
        <span className="barra-titulo">Interconsultas</span>
      </nav>
      <main className="pagina">
        <p className="fecha">{DIAS[dia]} {ahora.getDate()} de {MESES[ahora.getMonth()]} · {hhmm}</p>
        <h1 ref={titulo}>Interconsultas</h1>
        <label className="buscar">
          <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.8-4.8" /></svg>
          <input type="search" placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="search" />
        </label>
        <p className="cabecera">UTIM · Hospital de Niños Ricardo Gutiérrez</p>
        {lista.map((s) => <Grupo key={s.id} s={s} hora={hora} dia={dia} />)}
        {lista.length === 0 && <p className="vacio">Sin resultados para «{q}»</p>}
        <p className="nota">Formularios de la cartelera de la UTIM, probados el 16/12/2026.<br />El estado se calcula con la hora de este dispositivo.</p>
      </main>
    </>
  )
}
