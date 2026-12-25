// The pavement's day. Rows are the things that use it, 4 in the morning to 4 in the morning; a bar turns the book to its hour.
// Icons: Vadivam by Praveen Juge, MIT.
const ICON = {"soup": "<path d=\"M8.013 11.98L14 3m-.987 8.98L19 3M2 12h20c0 4.4-4 8.5-10 8.5S2 16.4 2 12\"/>", "shirt": "<g><path d=\"M15 3h1q1 0 2.061 1.061l3.232 3.232q.707.707 0 1.414l-1.086 1.086q-.707.707-1.414 0l-.369-.369Q18 9 18 9.6V19q0 2-2 2H8q-2 0-2-2V9.6q0-.6-.424-.176l-.369.369q-.707.707-1.414 0L2.707 8.707Q2 8 2.707 7.293l3.232-3.232Q6.999 3.001 8 3h1\"/><path d=\"M9 3a3 3 0 1 0 6 0m-3 3v4\"/></g>", "mic": "<path d=\"M16 5.692v5.616c0 4.923-8 4.923-8 0V5.692c0-4.923 8-4.923 8 0m-4 12.975V22m7-8c-1.186 2.863-3.89 4.667-7 4.667S6.186 16.863 5 14m10 8H9\"/>", "cat": "<g><path d=\"M4 11.2c-1.3 1.3-2 2.8-2 4.3c0 3.9 4.5 6 10 6s10-2.1 10-6c0-1.5-.7-3-2-4.3V4.6c0-1.3-1.5-2-2.5-1.2l-2.9 2.3c-.8-.1-1.7-.2-2.6-.2s-1.8.1-2.6.2L6.5 3.4C5.5 2.6 4 3.3 4 4.6zm4.5 2.3h.01m6.99 0h.01\"/><path d=\"M10.5 17c.5.8 1.5.8 1.5 0c0 .8 1 .8 1.5 0\"/></g>", "cloud-rain": "<path d=\"M20.51 14.724c3.724-3.211-.217-7.518-4.31-7.518C13.317-4.077-3.596 5.256 3.899 13.76q.307.327.601.61M8 13v5m4-2v6m4-9v5\"/>", "bed": "<path d=\"M2 4v16m20-10v10M2 16h20M2 12h20M6 12c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C7.602 9 8.068 9 9 9s1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C12 10.602 12 11.068 12 12\"/>", "armchair": "<g><path d=\"M10 16h4c2.916 0 2.995-4 5.387-4c3.417 0 .443 4.525-.2 5.789A4.08 4.08 0 0 1 15.547 20H8.372a4.08 4.08 0 0 1-3.64-2.211C4.041 16.43 1.208 12 4.731 12c2.41 0 2.236 4 5.269 4\"/><path d=\"M18 12.381C18 8.996 19.232 2 14 2h-4C4.768 2 6 8.996 6 12.381M20 22l-2.467-2.467M4 22l2.438-2.438\"/></g>"};
const T = (h) => `${Math.floor(h) % 24}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
export const DAY = [
  ['Phở cart', 'soup', [[4, 9.5, 1]]], ['Stools', 'armchair', [[5, 9.5, 1], [17.5, 23.25, 4]]], ['Tailor and barber', 'shirt', [[8, 11.5, 2], [14, 19, 3]]],
  ['Hammock', 'bed', [[11.5, 13.75, 2]]], ['Rain', 'cloud-rain', [[16.25, 16.75, 3]]], ['Singing', 'mic', [[19, 22, 4]]], ['Cat', 'cat', [[23.25, 28, 5]]],
];
export function timetable(colours, go) {
  const ticks = document.querySelector('.ticks'), rows = document.getElementById('rows'), pc = (h) => ((h - 4) / 24) * 100 + '%';
  for (const h of [4, 8, 12, 16, 20, 24, 28]) { const s = document.createElement('span'); s.textContent = T(h); s.style.left = pc(h); ticks.append(s); }
  for (const [name, icon, spans] of DAY) {
    const li = document.createElement('li'); li.innerHTML = `<div class="who"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>${name}</div><div class="track"></div>`; const t = li.lastChild;
    for (const [a, b, page] of spans) { const e = document.createElement('button'), text = `${T(a)} to ${T(b)}`; e.type = 'button'; e.className = 'bar' + (b - a < 3 ? ' slim' : ''); e.innerHTML = `<span>${text}</span>`; e.setAttribute('aria-label', `${name}, ${text}. Turn to that page`); e.style.left = pc(a); e.style.width = (b - a) / 24 * 100 + '%'; e.style.setProperty('--b', colours[page - 1][0]); e.style.setProperty('--c', colours[page - 1][1]); e.onclick = () => go(page); t.append(e); }
    rows.append(li);
  }
}
