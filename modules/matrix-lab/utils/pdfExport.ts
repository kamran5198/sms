import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";

export const exportToPDF = async (
  elementId: string,
  filename: string,
  title: string
) => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error("Element not found");
  }

  // Create canvas from the element
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Calculate dimensions
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pdfWidth - 20; // 10mm margin on each side
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  // Add title
  pdf.setFontSize(18);
  pdf.text(title, pdfWidth / 2, 15, { align: "center" });

  // Add date
  pdf.setFontSize(10);
  pdf.text(
    `Generated: ${new Date().toLocaleDateString()}`,
    pdfWidth / 2,
    22,
    { align: "center" }
  );

  // Add image
  let position = 30;
  let remainingHeight = imgHeight;

  while (remainingHeight > 0) {
    const pageHeight = pdfHeight - position - 10; // 10mm bottom margin
    const sliceHeight = Math.min(pageHeight, remainingHeight);
    const sliceCanvas = document.createElement("canvas");
    const sliceContext = sliceCanvas.getContext("2d");

    if (sliceContext) {
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = (sliceHeight * canvas.width) / imgWidth;

      sliceContext.drawImage(
        canvas,
        0,
        ((imgHeight - remainingHeight) * canvas.width) / imgWidth,
        canvas.width,
        sliceCanvas.height,
        0,
        0,
        canvas.width,
        sliceCanvas.height
      );

      const sliceImgData = sliceCanvas.toDataURL("image/png");
      pdf.addImage(sliceImgData, "PNG", 10, position, imgWidth, sliceHeight);

      remainingHeight -= sliceHeight;

      if (remainingHeight > 0) {
        pdf.addPage();
        position = 10;
      }
    }
  }

  pdf.save(filename);
};
