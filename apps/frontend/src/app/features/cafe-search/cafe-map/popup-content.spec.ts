import { buildPopupContent, safeHttpUrl } from './popup-content';

const cafe = {
  id: '1',
  name: '<img src=x onerror=alert(1)>',
  lat: 0,
  lng: 0,
  address: 'Baku',
  phone: null,
  website: null,
  openingHours: null,
};

describe('popup content', () => {
  it('renders external text as text, not markup', () => {
    const node = buildPopupContent(cafe);
    expect(node.querySelector('img')).toBeNull();
    expect(node.textContent).toContain(cafe.name);
  });

  it('rejects non-http URLs', () => {
    expect(safeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(safeHttpUrl('data:text/html,x')).toBeNull();
    expect(safeHttpUrl('not a url')).toBeNull();
  });

  it('does not let a quoted URL create attributes', () => {
    const website = 'https://a.example" onmouseover="alert(1)';
    const link = buildPopupContent({ ...cafe, website }).querySelector('a');
    expect(link?.getAttribute('onmouseover') ?? null).toBeNull();
  });
});
