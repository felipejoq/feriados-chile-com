import { jsPDF } from 'jspdf';
import { REVIEWED_LABEL } from './coverage.ts';
import {
  MONTHS, CALENDAR_PAGE, COMMERCE_SOURCE, calendarTitle, calendarSubtitle,
  legalSource, monthGrid, type CalendarOptions, type DatedHoliday,
} from './calendar-export.ts';

const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const sage = [177, 199, 167] as const;
const paleSage = [229, 238, 224] as const;
const border = [115, 139, 107] as const;
const margin = 12;
const width = 273;
const column = width / 7;
const top = 38;
const bottom = 179;

function drawName(pdf: jsPDF, name: string, x: number, y: number, height: number) {
  // Keep every line below the date and within the cell, even in six-week months.
  pdf.setFont('helvetica', 'bold');
  let size = 10.5;
  let lines: string[];
  do {
    pdf.setFontSize(size);
    lines = pdf.splitTextToSize(name, column - 5);
    if (lines.length * size * 1.15 * 25.4 / 72 <= height - 10) break;
    size -= 0.5;
  } while (size >= 7);
  pdf.text(lines, x + 2.5, y + 12, { lineHeightFactor: 1.15 });
}

function drawGrid(pdf: jsPDF, year: number, month: number, holidays: DatedHoliday[]) {
  const grid = monthGrid(year, month);
  const weeks = grid.length / 7;
  const height = (bottom - top) / weeks;
  const byDay = new Map(holidays.map(h => [Number(h.date.slice(8)), h]));

  pdf.setFillColor(...sage);
  pdf.rect(margin, top - 10, width, 10, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  weekdays.forEach((label, i) => {
    pdf.text(label, margin + column * (i + 0.5), top - 3.6, { align: 'center' });
  });

  grid.forEach((day, i) => {
    if (!day) return;
    const x = margin + (i % 7) * column;
    const y = top + Math.floor(i / 7) * height;
    const holiday = byDay.get(day);
    if (holiday) {
      pdf.setFillColor(...paleSage);
      pdf.rect(x, y, column, height, 'F');
      drawName(pdf, holiday.description || 'Feriado', x, y, height);
    }
    pdf.setFont('helvetica', holiday ? 'bold' : 'normal');
    pdf.setFontSize(15);
    pdf.text(String(day) + (holiday?.irrenunciable ? '*' : ''), x + 2.5, y + 6.7);
  });

  pdf.setDrawColor(...border);
  pdf.setLineWidth(0.28);
  pdf.rect(margin, top - 10, width, bottom - top + 10);
  for (let i = 1; i < 7; i++) {
    const x = margin + i * column;
    pdf.line(x, top, x, bottom);
  }
  for (let i = 0; i < weeks; i++) {
    const y = top + i * height;
    pdf.line(margin, y, margin + width, y);
  }
}

function drawFooter(pdf: jsPDF, holidays: DatedHoliday[]) {
  pdf.setFontSize(8.5);
  pdf.setFont('helvetica', 'bold');
  if (holidays.length) {
    pdf.text('Fuentes legales', margin, 186);
    let x = margin + 26;
    pdf.setFont('helvetica', 'normal');
    for (const h of holidays) {
      const label = h.date.slice(8) + ' · ' + h.legalSupport;
      const length = pdf.textWithLink(label, x, 186, { url: legalSource(h) });
      pdf.line(x, 187, x + length, 187);
      x += length + 7;
    }
  } else {
    pdf.text('Sin feriados para la selección de este mes.', margin, 186);
  }
  pdf.setFont('helvetica', 'normal');
  pdf.textWithLink('* Irrenunciable del comercio, con excepciones legales. Ver Dirección del Trabajo.', margin, 194, { url: COMMERCE_SOURCE });
  pdf.text('Revisión del ' + REVIEWED_LABEL + ' · Copia sin actualización automática', margin + width, 194, { align: 'right' });
}

/** One printable landscape A4 sheet per month, including months with no matches. */
export function createCalendarPDF(holidays: DatedHoliday[], options: CalendarOptions): jsPDF {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  pdf.setProperties({
    title: calendarTitle(options), author: 'feriados-chile.com',
    subject: calendarSubtitle(options), creator: 'Feriados de Chile',
  });
  const months = options.month ? [options.month] : MONTHS.map((_, i) => i + 1);
  months.forEach((month, index) => {
    if (index) pdf.addPage('a4', 'landscape');
    const entries = holidays.filter(h => Number(h.date.slice(5, 7)) === month);
    pdf.setTextColor(0);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(30);
    const title = MONTHS[month - 1];
    pdf.text(title, margin, 20);
    const badgeX = margin + pdf.getTextWidth(title) + 5;
    pdf.setFillColor(...sage);
    pdf.roundedRect(badgeX, 11, 23, 10, 1.5, 1.5, 'F');
    pdf.setFontSize(17);
    pdf.text(String(options.year), badgeX + 11.5, 18.1, { align: 'center' });

    pdf.setFontSize(13);
    const site = 'feriados-chile.com';
    pdf.textWithLink(site, margin + width - pdf.getTextWidth(site), 14, { url: CALENDAR_PAGE });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(calendarSubtitle(options), margin + width, 21, { align: 'right' });

    drawGrid(pdf, options.year, month, entries);
    drawFooter(pdf, entries);
  });
  return pdf;
}
