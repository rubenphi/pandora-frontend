import { TextDecoder, TextEncoder } from 'util';

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// eslint-disable-next-line global-require
const { construirPdfReporteAnual } = require('@/components/reports/ReporteAnualPdf');

const opcionesBase = () => ({
  anio: 2026,
  fecha: '30/11/2026',
  institucion: 'Colegio Prueba',
  branding: null,
  performanceScale: [
    { shortLabel: 'BAJO', color: '#EF4444', min: 1, max: 2.9 },
    { shortLabel: 'BÁSICO', color: '#F59E0B', min: 3, max: 3.9 },
    { shortLabel: 'ALTO', color: '#10B981', min: 4, max: 4.4 },
    { shortLabel: 'SUPERIOR', color: '#3B82F6', min: 4.5, max: 5 },
  ],
  estudiantes: [
    {
      nombre: 'Ana Pérez',
      document: '123',
      documentType: 'TI',
      codigo: '001',
      curso: '5° A',
      sede: 'Principal',
      promedio: 4.12,
      puestoCurso: 1,
      puestoInstitucion: 2,
      inasistencias: { llegadasTarde: 1, total: 3 },
      aviso: '—',
      areas: [
        {
          areaName: 'Matemáticas',
          teacherName: 'Prof. Juan',
          finalGrade: 4.2,
          fall: 1,
          weeklyHours: 5,
          desempeno: { shortLabel: 'ALTO', color: '#10B981' },
        },
        { areaName: 'Lenguaje', finalGrade: 3.8, fall: 2, weeklyHours: 4, desempeno: null },
      ],
    },
  ],
});

describe('ReporteAnualPdf', () => {
  it('muestra todos los encabezados del listado y no muestra la columna N°', () => {
    const salida = construirPdfReporteAnual(opcionesBase()).output();
    ['ESTUDIANTE', 'CURSO', 'PROMEDIO', 'PUESTO CURSO', 'PUESTO INST.', 'INASISTENCIAS', 'AVISO'].forEach(
      (etiqueta) => expect(salida).toContain(`(${etiqueta}) Tj`),
    );
    expect(salida).not.toContain('(N°) Tj');
  });

  it('no dibuja cajas de encabezado blancas con texto blanco', () => {
    const salida = construirPdfReporteAnual(opcionesBase()).output();
    const finEncabezados = salida.indexOf('(Ana Pérez) Tj');
    const bloque = salida.slice(salida.indexOf('(LISTADO ANUAL ACADÉMICO) Tj'), finEncabezados);
    let colorRelleno = null;
    const cajasBlancas = [];
    bloque.split('\n').forEach((linea) => {
      const rgb = linea.match(/^([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+rg$/);
      const gris = linea.match(/^([\d.]+)\s+g$/);
      if (rgb) colorRelleno = rgb.slice(1).map(Number);
      if (gris) colorRelleno = [Number(gris[1]), Number(gris[1]), Number(gris[1])];
      if (linea.endsWith(' re') && colorRelleno?.every((canal) => canal > 0.95)) {
        cajasBlancas.push(linea);
      }
    });
    expect(cajasBlancas).toHaveLength(0);
  });

  it('genera el listado y un boletín anual por estudiante', () => {
    const doc = construirPdfReporteAnual(opcionesBase());
    expect(doc.getNumberOfPages()).toBe(2);
  });

  it('funciona sin branding', () => {
    const datos = opcionesBase();
    const doc = construirPdfReporteAnual(datos);
    expect(doc.getNumberOfPages()).toBe(2);
  });
});
