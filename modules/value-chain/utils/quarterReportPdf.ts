import jsPDF from 'jspdf';
import { KPIMetrics, Activities } from '@/modules/value-chain/types/game';

export interface QuarterEventInfo {
  eventChoice?: string;
  eventTitle?: string;
  eventDescription?: string;
  eventChoiceDescription?: string;
  eventChoiceOutcome?: string;
}

export function generateQuarterReport(
  quarter: number,
  companyName: string,
  kpis: KPIMetrics,
  activities: Activities,
  eventInfo?: QuarterEventInfo | string,
  playerName?: string
) {
  // Backwards-compat: legacy signature passed eventChoice as a string
  const info: QuarterEventInfo =
    typeof eventInfo === 'string' ? { eventChoice: eventInfo } : (eventInfo ?? {});

  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let yPosition = 20;

  const ensureSpace = (needed: number) => {
    if (yPosition + needed > pageHeight - 20) {
      pdf.addPage();
      yPosition = 20;
    }
  };

  const writeParagraph = (text: string, x: number, opts: { fontSize?: number; bold?: boolean; italic?: boolean; lineHeight?: number } = {}) => {
    const { fontSize = 11, bold = false, italic = false, lineHeight = 6 } = opts;
    pdf.setFontSize(fontSize);
    pdf.setFont('helvetica', bold ? 'bold' : italic ? 'italic' : 'normal');
    const lines = pdf.splitTextToSize(text, pageWidth - x - margin);
    lines.forEach((line: string) => {
      ensureSpace(lineHeight);
      pdf.text(line, x, yPosition);
      yPosition += lineHeight;
    });
  };

  // Header
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`${companyName}`, pageWidth / 2, yPosition, { align: 'center' });

  yPosition += 10;
  pdf.setFontSize(18);
  pdf.text(`Quarter ${quarter} Report`, pageWidth / 2, yPosition, { align: 'center' });

  yPosition += 10;
  if (playerName) {
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'italic');
    pdf.text(`Prepared by: ${playerName}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 8;
  }

  yPosition += 7;

  // KPIs Section
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Key Performance Indicators', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');

  const kpiData = [
    { label: 'Profit Margin', value: `${kpis.profitMargin.toFixed(1)}%` },
    { label: 'Efficiency', value: `${kpis.efficiency.toFixed(0)}%` },
    { label: 'Customer Satisfaction', value: `${kpis.customerSatisfaction.toFixed(0)}%` },
    { label: 'Innovation Index', value: `${kpis.innovationIndex.toFixed(0)}%` },
    { label: 'Employee Morale', value: `${kpis.employeeMorale.toFixed(0)}%` },
    { label: 'Cash Reserves', value: `$${kpis.cashReserves.toFixed(0)}k` },
  ];

  kpiData.forEach(kpi => {
    ensureSpace(7);
    pdf.text(`${kpi.label}: ${kpi.value}`, margin + 10, yPosition);
    yPosition += 7;
  });

  yPosition += 8;

  // Quarter Event Section
  const hasEvent = !!(info.eventTitle || info.eventDescription || info.eventChoice);
  if (hasEvent) {
    ensureSpace(16);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Quarter Event', margin, yPosition);
    yPosition += 9;

    if (info.eventTitle) {
      writeParagraph(info.eventTitle, margin + 10, { fontSize: 12, bold: true, lineHeight: 6 });
      yPosition += 1;
    }
    if (info.eventDescription) {
      writeParagraph(info.eventDescription, margin + 10, { fontSize: 11, lineHeight: 6 });
      yPosition += 3;
    }

    if (info.eventChoice) {
      ensureSpace(10);
      pdf.setFontSize(13);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Decision Taken', margin, yPosition);
      yPosition += 8;

      writeParagraph(`Choice: ${info.eventChoice}`, margin + 10, { fontSize: 11, bold: true });
      if (info.eventChoiceDescription) {
        writeParagraph(info.eventChoiceDescription, margin + 10, { fontSize: 11, italic: true });
      }
      if (info.eventChoiceOutcome) {
        yPosition += 1;
        writeParagraph(`Outcome: ${info.eventChoiceOutcome}`, margin + 10, { fontSize: 11 });
      }
    } else {
      writeParagraph('No decision recorded for this event.', margin + 10, { fontSize: 11, italic: true });
    }

    yPosition += 8;
  }

  // Activities Section
  ensureSpace(16);
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Value Chain Activities', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');

  const activityData = [
    { label: 'Inbound Logistics', data: activities.inboundLogistics },
    { label: 'Operations', data: activities.operations },
    { label: 'Outbound Logistics', data: activities.outboundLogistics },
    { label: 'Marketing & Sales', data: activities.marketingSales },
    { label: 'Services', data: activities.services },
    { label: 'Procurement', data: activities.procurement },
    { label: 'Technology Development', data: activities.technology },
    { label: 'Human Resources', data: activities.humanResources },
    { label: 'Administration', data: activities.administration },
  ];

  activityData.forEach(activity => {
    ensureSpace(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(activity.label, margin + 10, yPosition);
    yPosition += 7;

    pdf.setFont('helvetica', 'normal');
    pdf.text(`Efficiency: ${activity.data.efficiency}%`, margin + 15, yPosition);
    yPosition += 6;

    const strategyText = pdf.splitTextToSize(
      `Strategy: ${activity.data.lastDecision}`,
      contentWidth - 15
    );
    strategyText.forEach((line: string) => {
      ensureSpace(6);
      pdf.text(line, margin + 15, yPosition);
      yPosition += 6;
    });
    yPosition += 2;
  });

  // Footer
  const date = new Date().toLocaleDateString();
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'italic');
  pdf.text(`Generated on ${date}`, pageWidth / 2, pageHeight - 10, { align: 'center' });

  pdf.save(`${companyName}-Quarter-${quarter}-Report.pdf`);
}
