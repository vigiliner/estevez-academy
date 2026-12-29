import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CopyLink } from './copy-link';

describe('CopyLink', () => {
  let fixture: ComponentFixture<CopyLink>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(CopyLink);
    fixture.componentRef.setInput('fragment', 'guia-renovar');
    fixture.componentRef.setInput('label', 'Renovar un contrato');
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'execCommand');
  });

  async function clickAndWait(): Promise<void> {
    fixture.nativeElement.querySelector('button').click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('[aria-live]').textContent).toBe('Enlace copiado');
    });
  }

  it('copies the address of the section', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await clickAndWait();
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/#guia-renovar$/));
  });

  it('still copies without the Clipboard API (old browser or http)', async () => {
    vi.stubGlobal('navigator', {});
    let copiedText: string | undefined;
    const execCommand = vi.fn(() => {
      copiedText = document.querySelector('textarea')?.value;
      return true;
    });
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
    await clickAndWait();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(copiedText).toMatch(/#guia-renovar$/);
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('leaves out the role of whoever copies it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const before = window.location.href;
    window.history.replaceState(null, '', '?rol=monitor');
    await clickAndWait();
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/^[^?]*#guia-renovar$/));
    window.history.replaceState(null, '', before);
  });
});
