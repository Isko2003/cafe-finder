import { TestBed } from '@angular/core/testing';
import { Contact } from './contact';

describe('Contact', () => {
  async function render(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('links to the project issue tracker', async () => {
    const link = (await render()).querySelector('a');

    expect(link?.getAttribute('href')).toBe('https://github.com/Isko2003/cafe-finder/issues');
  });

  it('has no form or email link', async () => {
    const element = await render();

    expect(element.querySelector('form')).toBeNull();
    expect(element.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});
