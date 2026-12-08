import { validateSave } from "./model.js";
import {validateDraft} from "./destiny.js";
const PREFIX = "wos-r001:";
export function writeSave(slot, state) {
  const s = validateSave(state);
  localStorage.setItem(PREFIX + slot, JSON.stringify(s));
  return s;
}
export function readSave(slot) {
  const text = localStorage.getItem(PREFIX + slot);
  if (!text) throw Error("This slot is empty.");
  return validateSave(JSON.parse(text));
}
export function describe(slot) {
  try {
    const s = readSave(slot);
    return `${s.name} · ${s.house} · ${s.scene} · ${Math.floor(s.playTime / 60)}m`;
  } catch (e) {
    return localStorage.getItem(PREFIX + slot)
      ? "Unreadable save — import a backup"
      : "Empty";
  }
}
export function downloadSave(state) {
  const data = JSON.stringify(validateSave(state), null, 2);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  a.download = "WOS-R007-save.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export async function importSave(file) {
  if (!file || file.size > 100000)
    throw Error("Choose a WOS-R007 or parent JSON save smaller than 100 KB.");
  return validateSave(JSON.parse(await file.text()));
}

export function writeDraft(draft){localStorage.setItem(PREFIX+'creation',JSON.stringify(validateDraft(draft)));}
export function readDraft(){const text=localStorage.getItem(PREFIX+'creation');return text?validateDraft(JSON.parse(text)):null;}
export function clearDraft(){localStorage.removeItem(PREFIX+'creation');}
