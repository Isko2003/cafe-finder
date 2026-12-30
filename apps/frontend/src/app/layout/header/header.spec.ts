import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return { fixture, button: element.querySelector('button')!, element };
  }

  it('names the menu button after its action', async () => {
    const { fixture, button } = await render();

    button.click();
    await fixture.whenStable();

    expect(button.getAttribute('aria-label')).toBe('Menyunu bağla');
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('closes the menu on Escape', async () => {
    const { fixture, button, element } = await render();
    button.click();
    await fixture.whenStable();

    element.querySelector('header')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});
