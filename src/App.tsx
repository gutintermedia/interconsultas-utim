import { useEffect, useState } from 'react'
import { SERVICIOS, type Servicio } from './servicios'

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DESDE = 6, HASTA = 18
const pos = (h: number) => `${((Math.min(Math.max(h, DESDE), HASTA) - DESDE) / (HASTA - DESDE)) * 100}%`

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

function Escala({ s, hora }: { s: Servicio; hora: number }) {
  const fuera = hora < DESDE || hora > HASTA
  return (
    <div className="escala" aria-hidden>
      <div className="regla">
        {s.cortes.length > 0 && <span className="tramo" style={{ width: pos(s.cortes[0]) }} />}
        {Array.from({ length: HASTA - DESDE + 1 }, (_, i) => (
          <span key={i} className={`tick ${(DESDE + i) % 2 === 0 ? 'mayor' : ''}`} style={{ left: pos(DESDE + i) }}>
            {(DESDE + i) % 2 === 0 && <em>{DESDE + i}</em>}
          </span>
        ))}
        {s.cortes.map((c) => <span key={c} className="corte" style={{ left: pos(c) }}><em>{c} h</em></span>)}
        <span className={`ahora ${fuera ? 'fuera' : ''}`} style={{ left: pos(hora) }} />
      </div>
      {s.cortes.length === 0 && <p className="sin-corte">sin hora de corte · respuesta 24–48 h</p>}
    </div>
  )
}

function Lamina({ s, n, hora, dia }: { s: Servicio; n: number; hora: number; dia: number }) {
  const e = s.estado(hora, dia)
  return (
    <article className="lamina" style={{ '--lavado': s.lavado } as React.CSSProperties}>
      <span className="mancha" aria-hidden />
      <header className="rotulo">
        <span className="fig">Lám. {String(n).padStart(2, '0')}</span>
        <span className={`nota ${e.tono}`}>{e.texto}</span>
      </header>
      <h2>{s.nombre}</h2>
      <p className="bajada">{s.bajada}</p>
      <Escala s={s} hora={hora} />
      <ul className="apuntes">
        {s.reglas.map((r) => <li key={r}>{r}</li>)}
        {s.urgencia && <li className="urg">{s.urgencia}</li>}
      </ul>
      <a className="abrir" href={s.url} target="_blank" rel="noopener noreferrer">
        Abrir formulario <span aria-hidden>⟶</span>
      </a>
    </article>
  )
}

export default function App() {
  const ahora = useAhora()
  const hora = ahora.getHours() + ahora.getMinutes() / 60
  const dia = ahora.getDay()
  const hhmm = ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
  return (
    <div className="hoja">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id="trazo"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="1.6" /></filter>
      </svg>
      <header className="portada">
        <div className="marca">
          <p className="meta">UTIM · Hospital de Niños Ricardo Gutiérrez</p>
          <h1>Interconsultas</h1>
          <p className="lema">Cinco servicios, un formulario cada uno. Tocá la lámina para pedir.</p>
        </div>
        <dl className="cajetin">
          <div><dt>Fecha</dt><dd>{DIAS[dia]} {ahora.getDate()} de {MESES[ahora.getMonth()]}</dd></div>
          <div><dt>Hora</dt><dd className="num">{hhmm}</dd></div>
          <div><dt>Escala</dt><dd>06 – 18 h</dd></div>
          <div><dt>Hoja</dt><dd>1 / 1</dd></div>
        </dl>
      </header>
      <main className="laminas">
        {SERVICIOS.map((s, i) => <Lamina key={s.id} s={s} n={i + 1} hora={hora} dia={dia} />)}
      </main>
      <footer className="pie">
        <span>Formularios de la cartelera de la UTIM · verificados el 16/12/2026</span>
        <span>El estado se calcula con la hora de este dispositivo</span>
      </footer>
    </div>
  )
}
