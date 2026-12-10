import { convertDocToDocx } from '@quirekit/lit-doc';
self.onmessage = async event => {
  try {
    const result = await convertDocToDocx(new Uint8Array(event.data));
    if (result.report?.recovery?.level === 'text') throw new Error('This legacy DOC cannot preserve its formatting, tables and images. Save it as DOCX or PDF in Word or LibreOffice, then retry.');
    self.postMessage({ bytes: result.docx, lossy: Boolean(result.report?.lossy) }, [result.docx.buffer]);
  } catch (error) {
    self.postMessage({ error: error?.message || 'Unsupported or damaged legacy DOC document.' });
  }
};
