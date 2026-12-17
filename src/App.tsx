import { useEffect, useRef, useState } from 'react'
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

function Lamina({ s, n, hora, dia, onInfo }: { s: Servicio; n: number; hora: number; dia: number; onInfo: () => void }) {
  const e = s.estado(hora, dia)
  return (
    <article className="lamina" style={{ '--lavado': s.lavado } as React.CSSProperties}>
      <span className="mancha" aria-hidden />
      <div className="cab">
        <header className="rotulo">
          <span className="fig">Lám. {String(n).padStart(2, '0')}</span>
          <span className={`nota ${e.tono}`}>{e.texto}</span>
        </header>
        <h2>{s.nombre}</h2>
        <p className="bajada">{s.bajada}</p>
      </div>
      <Escala s={s} hora={hora} />
      <p className="corta">{s.corta}</p>
      <ul className="apuntes">
        {s.reglas.map((r) => <li key={r}>{r}</li>)}
        {s.urgencia && <li className="urg">{s.urgencia}</li>}
      </ul>
      <a className="abrir" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir formulario de ${s.nombre}`}>
        <b>Abrir formulario</b> <span aria-hidden>⟶</span>
      </a>
      <button className="info" onClick={onInfo} aria-label={`Ver indicaciones de ${s.nombre}`}>i</button>
    </article>
  )
}

function Ficha({ s, cerrar }: { s: Servicio | null; cerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (s && !d.open) d.showModal()
    if (!s && d.open) d.close()
  }, [s])
  return (
    <dialog ref={ref} className="ficha" onClose={cerrar} onClick={(e) => e.target === ref.current && cerrar()}>
      {s && (
        <div className="ficha-in" style={{ '--lavado': s.lavado } as React.CSSProperties}>
          <p className="fig">Indicaciones</p>
          <h3>{s.nombre}</h3>
          <p className="bajada">{s.bajada}</p>
          <ul className="apuntes">
            {s.reglas.map((r) => <li key={r}>{r}</li>)}
            {s.urgencia && <li className="urg">{s.urgencia}</li>}
          </ul>
          <a className="abrir" href={s.url} target="_blank" rel="noopener noreferrer"><b>Abrir formulario</b> <span aria-hidden>⟶</span></a>
          <button className="cerrar" onClick={cerrar}>Cerrar</button>
        </div>
      )}
    </dialog>
  )
}

export default function App() {
  const ahora = useAhora()
  const hora = ahora.getHours() + ahora.getMinutes() / 60
  const dia = ahora.getDay()
  const [info, setInfo] = useState<Servicio | null>(null)
  const hhmm = ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
  return (
    <div className="hoja">
      <header className="portada">
        <div className="marca">
          <p className="meta">UTIM · Hospital de Niños Ricardo Gutiérrez</p>
          <h1>Interconsultas</h1>
          <p className="lema">Tocá la lámina para abrir el formulario.</p>
        </div>
        <dl className="cajetin">
          <div><dt>Fecha</dt><dd>{DIAS[dia]} {ahora.getDate()} de {MESES[ahora.getMonth()]}</dd></div>
          <div><dt>Hora</dt><dd className="num">{hhmm}</dd></div>
          <div><dt>Escala</dt><dd>06 – 18 h</dd></div>
          <div><dt>Hoja</dt><dd>1 / 1</dd></div>
        </dl>
      </header>
      <main className="laminas">
        {SERVICIOS.map((s, i) => <Lamina key={s.id} s={s} n={i + 1} hora={hora} dia={dia} onInfo={() => setInfo(s)} />)}
      </main>
      <Ficha s={info} cerrar={() => setInfo(null)} />
      <footer className="pie">
        <span>Formularios de la cartelera de la UTIM · verificados el 16/12/2026</span>
        <span>El estado se calcula con la hora de este dispositivo</span>
      </footer>
    </div>
  )
}
