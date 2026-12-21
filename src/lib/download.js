import { saveAs } from 'file-saver';

export function downloadText(text, filename, type = 'application/json') {
  saveAs(new Blob([text], { type }), filename);
}

export function downloadJson(data, filename) {
  downloadText(`${JSON.stringify(data, null, 2)}\n`, filename);
}
