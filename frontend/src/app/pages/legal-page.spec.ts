import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LegalPage } from './legal-page';

describe('legal pages', () => {
  it('marks the privacy draft and names the actual processors', async () => {
    TestBed.configureTestingModule({
      imports: [LegalPage],
      providers: [provideRouter([{ path: 'privacy', component: LegalPage, data: { page: 'privacy' } }])],
    });
    const fixture = TestBed.createComponent(LegalPage);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('DRAFT');
    expect(text).toContain('[ABN]');
    expect(text).toContain('[contact email]');
    expect(text).toContain('Supabase');
    expect(text).toContain('Cloudflare R2');
    expect(text).toContain('Groq');
    expect(text).toContain('OpenAI');
  });
});
