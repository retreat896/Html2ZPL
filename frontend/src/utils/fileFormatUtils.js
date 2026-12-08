import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export const getFileKind = (file) => {
    const name = String(file?.name || '').toLowerCase();
    const type = String(file?.type || '').toLowerCase();

    if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp)$/i.test(name)) return 'image';
    return 'zpl';
};

export const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(file);
});

export const renderPdfFirstPage = async (file) => {
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjs.getDocument({ data }).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d');

    await page.render({ canvasContext: context, viewport }).promise;
    return {
        dataUrl: canvas.toDataURL('image/png'),
        pageCount: pdf.numPages,
        width: viewport.width,
        height: viewport.height,
    };
};

export const downloadPng = (dataUrl, fileName) => {
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = `${fileName || 'label'}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
};

export const downloadPdf = async (dataUrl, widthMm, heightMm, fileName) => {
    const { jsPDF } = await import('jspdf');
    const orientation = widthMm > heightMm ? 'landscape' : 'portrait';
    const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [widthMm, heightMm],
    });
    pdf.addImage(dataUrl, 'PNG', 0, 0, widthMm, heightMm);
    pdf.save(`${fileName || 'label'}.pdf`);
};
