import { saveAs } from 'file-saver';

export function downloadBlob(blob, filename) {
  saveAs(blob, filename);
}

export function downloadText(text, filename, type = 'application/json') {
  downloadBlob(new Blob([text], { type }), filename);
}

export function downloadJson(data, filename) {
  downloadText(`${JSON.stringify(data, null, 2)}\n`, filename);
}
