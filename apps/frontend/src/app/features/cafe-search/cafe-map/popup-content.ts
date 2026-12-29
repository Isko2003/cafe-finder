import { Cafe } from '../../../core/cafes/cafe.model';

export function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function element(tag: string, text: string, style: string): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = text;
  node.style.cssText = style;
  return node;
}

export function buildPopupContent(cafe: Cafe): HTMLElement {
  const root = element('div', '', 'min-width:180px;font-family:Manrope,sans-serif');
  root.append(
    element('strong', cafe.name, 'font-family:Petrona,serif;font-size:15px'),
    element('div', cafe.address, 'font-size:12px;color:#4a4136;margin:4px 0'),
  );
  if (cafe.phone) root.append(element('div', cafe.phone, 'margin-top:2px'));

  const website = safeHttpUrl(cafe.website);
  if (website) {
    const link = element('a', 'Vebsayt', 'color:#c17817;font-weight:600') as HTMLAnchorElement;
    link.href = website;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    root.append(link);
  }
  return root;
}
