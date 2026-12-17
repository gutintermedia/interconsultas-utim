export type Estado = { tono: 'ok' | 'tarde' | 'alerta'; texto: string }

export type Servicio = {
  id: string
  nombre: string
  sigla: string
  color: string
  url: string
  bajada: string
  reglas: string[]
  urgencia?: string
  cortes: number[]
  corta: string
  lavado: string
  estado: (hora: number, dia: number) => Estado
}

const hoyHasta = (h: number, lim: number, siNo: string): Estado =>
  h < lim ? { tono: 'ok', texto: `Hoy · hasta las ${lim} h` } : { tono: 'tarde', texto: siNo }

export const SERVICIOS: Servicio[] = [
  {
    id: 'endo',
    corta: 'Urgencias: presenciales, ir al servicio',
    cortes: [],
    lavado: '#b9a98c',
    nombre: 'Endocrinología',
    sigla: "EN",
    color: '#af52de',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSdv1GxvYnFGtky2lmbUFKblnpY0nQNRuF7IHeXRNOOMEiBj4g/viewform',
    bajada: 'Responden por SIGEHOS',
    reglas: [],
    urgencia: 'Urgencias presenciales: ir al servicio.',
    estado: () => ({ tono: 'ok', texto: 'Respuesta en 24-48 h' }),
  },
  {
    id: 'nutri',
    corta: 'Hasta 10 h · martes sin recorrida',
    cortes: [10],
    lavado: '#a8b59a',
    nombre: 'Nutrición',
    sigla: "NU",
    color: '#34c759',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSewH1vX_w_j_TIx-CO9Xz9ZEMo5lF_eJGRCRZLn0T7EtDMC2w/viewform',
    bajada: 'Internados: iniciar o continuar seguimiento',
    reglas: ['Se leen hasta las 10 h; después, al día siguiente.', 'Martes: día académico, sin recorrida.'],
    urgencia: 'Urgencias (diabetes, hiperglucemia, cetoacidosis o inicio de NP): ir al servicio.',
    estado: (h, d) => (d === 2 ? { tono: 'alerta', texto: 'Martes · sin recorrida' } : hoyHasta(h, 10, 'Pasa a mañana')),
  },
  {
    id: 'pali',
    corta: 'Después de las 8 h, al día siguiente',
    cortes: [8],
    lavado: '#9fb0bd',
    nombre: 'Cuidados Paliativos',
    sigla: 'CP',
    color: '#007aff',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSeiWjWoauRkcyEYUKgrObq6Qh9dSCKgsQaxhyQgLqKlCGhZwg/viewform',
    bajada: 'Se ven cada mañana a las 8 h',
    reglas: ['Las que llegan después de las 8 h, al día siguiente.'],
    estado: (h) => (h < 8 ? { tono: 'ok', texto: 'Hoy a las 8 h' } : { tono: 'tarde', texto: 'Mañana a las 8 h' }),
  },
  {
    id: 'plas',
    corta: 'Urgencias: int. 546/547',
    cortes: [10],
    lavado: '#c9a7a0',
    nombre: 'Cirugía Plástica',
    sigla: "PL",
    color: '#ff2d55',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSekjZ8lsoQJIqSO7_76jcrvKVY-LhqL4_cMPCugf6hMPpwdqQ/viewform',
    bajada: 'Antes de las 10 h se resuelven en el día',
    reglas: ['Internación: solo por este formulario.'],
    urgencia: 'Urgencias: enviarlo y llamar al int. 546/547, o escribir a cirplasticagutierrez@gmail.com.',
    estado: (h) => hoyHasta(h, 10, 'Pasa a mañana'),
  },
  {
    id: 'gastro',
    corta: 'Hasta 14 h · solo médicos',
    cortes: [10, 14],
    lavado: '#c79a6b',
    nombre: 'Gastroenterología',
    sigla: "GA",
    color: '#ff9500',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSeFKbNUWhPxA-BLdalI1FzmiDnQZsV-E3-zzKDMkelfC3XrNA/viewform',
    bajada: 'Solo médicos · se carga hasta las 14 h',
    reglas: ['Antes de las 10 h se resuelven en el día.', 'Ambulatorios: enviarlo y presentar al paciente en el servicio.'],
    urgencia: 'Urgencias: enviarlo y comunicarse con el servicio.',
    estado: (h) =>
      h >= 14 ? { tono: 'tarde', texto: 'Cerrado · mañana' } : h < 10 ? { tono: 'ok', texto: 'Hoy · hasta las 10 h' } : { tono: 'tarde', texto: 'Carga hasta las 14 h' },
  },
]
