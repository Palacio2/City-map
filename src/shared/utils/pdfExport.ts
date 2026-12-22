const PAGE_WIDTH_PX = 794; // A4 at 96 dpi

/** Saves `.pdf-page` blocks as separate pages, or slices one long element into pages. */
export const exportToPDF = async (elementId: string, fileName = 'report.pdf'): Promise<boolean> => {
  const element = document.getElementById(elementId);
  if (!element) return false;

  try {
    // Over 600 KB of code that only an export needs.
    const [{ default: html2canvas }, { default: JsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
    const pdf = new JsPDF('p', 'mm', 'a4');
    const width = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const pages = Array.from(element.querySelectorAll<HTMLElement>('.pdf-page'));
    const sources = pages.length ? pages : [element];
    for (const [index, source] of sources.entries()) {
      const canvas = await html2canvas(source, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: PAGE_WIDTH_PX,
        ...(pages.length ? {} : { windowHeight: element.scrollHeight }),
      });
      const image = canvas.toDataURL('image/jpeg', 0.85);
      const height = (canvas.height * width) / canvas.width;

      if (index > 0) pdf.addPage();
      pdf.addImage(image, 'JPEG', 0, 0, width, height);
      for (let top = pageHeight; !pages.length && top < height; top += pageHeight) {
        pdf.addPage();
        pdf.addImage(image, 'JPEG', 0, -top, width, height);
      }
    }

    pdf.save(fileName);
    return true;
  } catch (error) {
    console.error('PDF Export Error:', error);
    return false;
  }
};
