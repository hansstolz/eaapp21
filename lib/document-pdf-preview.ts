type PdfDocument = {
  filename: string;
  content: string;
  contentType: string;
  encoding: string;
};

export function openPdfPreview(title: string) {
  const preview = window.open("", "_blank", "popup,width=1000,height=800");
  if (!preview) return null;
  preview.opener = null;
  preview.document.title = title;
  preview.document.body.textContent = "PDF wird erstellt…";
  return preview;
}

export function showPdfDocuments(preview: Window, documents: PdfDocument[]) {
  if (!Array.isArray(documents) || !documents.length) {
    throw new Error("Keine PDF-Dokumente erhalten.");
  }
  if (preview.closed) return;

  const urls: string[] = [];
  preview.document.body.replaceChildren();
  preview.document.body.style.margin = "0";
  try {
    for (const document of documents) {
      if (document.contentType !== "application/pdf" || document.encoding !== "base64") {
        throw new Error("Ungültige PDF-Antwort.");
      }
      const bytes = Uint8Array.from(atob(document.content), (char) => char.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      urls.push(url);
      const frame = preview.document.createElement("iframe");
      frame.src = url;
      frame.title = document.filename;
      frame.style.cssText = "width:100%;height:95vh;border:0;display:block";
      preview.document.body.append(frame);
    }
  } catch (error) {
    urls.forEach((url) => URL.revokeObjectURL(url));
    throw error;
  }
  const cleanup = window.setInterval(() => {
    if (preview.closed) {
      urls.forEach((url) => URL.revokeObjectURL(url));
      window.clearInterval(cleanup);
    }
  }, 1000);
}
