import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '../core/i18n';

type LegalKind = 'privacy' | 'terms' | 'contact';

/** Public draft legal pages. Content describes what the running code actually does. */
@Component({
  selector: 'app-legal-page',
  imports: [TranslatePipe, RouterLink],
  template: `
    <article class="page legal">
      <p class="draft" role="status">{{ 'DRAFT — for owner review. Not legal advice. Placeholders such as [ABN] and [contact email] must be filled in before this is published as a final policy.' | t }}</p>
      @switch (kind) {
        @case ('privacy') {
          <span class="eyebrow">{{ 'Privacy' | t }}</span>
          <h1>{{ 'Privacy Policy' | t }}</h1>
          <p>{{ 'This draft describes how KuTax handles personal information in the current application. It is not a completed privacy policy.' | t }}</p>
          <h2>{{ 'Who runs KuTax' | t }}</h2>
          <p>{{ 'KuTax is operated by [legal name], ABN [ABN]. Contact: [contact email].' | t }}</p>
          <h2>{{ 'What KuTax stores' | t }}</h2>
          <ul>
            <li>{{ 'Account details: email address, display name, password hash, optional mobile number, occupation and profile photo.' | t }}</li>
            <li>{{ 'Tax records you add: receipt and supporting files, extracted or typed merchant, date and amount, expense splits, claim decisions, yearly tax packs and audit history.' | t }}</li>
            <li>{{ 'Sign-in cookies, anti-forgery tokens and data-protection keys used to keep the session cookie safe.' | t }}</li>
            <li>{{ 'Sharing records: invitations, who you share with, and who made each change while acting for someone else.' | t }}</li>
            <li>{{ 'If an administrator enables AI reading: the provider name, models, region, retention notice, an encrypted API key, and each person’s consent choice.' | t }}</li>
          </ul>
          <h2>{{ 'Where it is stored' | t }}</h2>
          <ul>
            <li>{{ 'Account and tax-record data live in PostgreSQL. Production uses Supabase in Sydney (ap-southeast-2). Local development uses a private PostgreSQL container.' | t }}</li>
            <li>{{ 'Receipt originals and generated tax-pack files live in private object storage. Production uses a private Cloudflare R2 bucket. Local development uses private RustFS. Files are served only through signed-in KuTax endpoints, not by a public bucket URL.' | t }}</li>
            <li>{{ 'Uploads are scanned for malware by a private ClamAV service before they can be previewed, read or exported.' | t }}</li>
          </ul>
          <h2>{{ 'AI receipt reading' | t }}</h2>
          <p>{{ 'AI reading is off until an administrator configures a provider and you agree. The supported providers in the code are Groq and OpenAI. With consent, KuTax may send a receipt photo, PDF text or scanned page images so the provider can suggest merchant, date and amount. Category suggestions for older receipts send merchant names only. You can withdraw consent. Manual entry still works without AI. KuTax does not lodge anything with the ATO.' | t }}</p>
          <h2>{{ 'Other processors' | t }}</h2>
          <ul>
            <li>{{ 'Cloudflare sits in front of the public site and may process request metadata such as IP address.' | t }}</li>
            <li>{{ 'Google Cloud Run hosts the application in australia-southeast1 when the managed deployment is used.' | t }}</li>
            <li>{{ 'If SMTP is configured, invitation emails are sent through that provider. Without SMTP, KuTax shows a link for you to send yourself.' | t }}</li>
            <li>{{ 'Foreign-currency estimates download the public Reserve Bank of Australia daily exchange-rate table. That request does not include your receipts.' | t }}</li>
          </ul>
          <h2>{{ 'Who can see records' | t }}</h2>
          <p>{{ 'Your receipts are scoped to your account. A person you invite can work on your records after they accept. Administrators manage accounts; they do not open another person’s receipts in the app. There is no self-service account deletion for an account that already holds receipts or tax packs; an administrator can disable such an account, which keeps the records.' | t }}</p>
          <h2>{{ 'Registration and cookies' | t }}</h2>
          <p>{{ 'Public registration is closed unless an operator turns it on. Sign-in uses strictly same-site cookies. KuTax does not use advertising cookies.' | t }}</p>
          <h2>{{ 'Contact' | t }}</h2>
          <p>{{ 'Privacy questions: [contact email].' | t }} <a routerLink="/contact">{{ 'Contact' | t }}</a></p>
        }
        @case ('terms') {
          <span class="eyebrow">{{ 'Terms' | t }}</span>
          <h1>{{ 'Terms of Use' | t }}</h1>
          <p>{{ 'This draft describes the current personal-use service. It is not a completed set of terms.' | t }}</p>
          <h2>{{ 'The service' | t }}</h2>
          <p>{{ 'KuTax helps you store receipts, review extracted details, apply a limited set of administrator-checked tax rules, and prepare a tax pack of figures and evidence. You stay responsible for every claim and for lodging with the ATO or a registered tax agent.' | t }}</p>
          <h2>{{ 'Not tax advice, and no lodgment' | t }}</h2>
          <p>{{ 'KuTax prepares figures from receipts you confirmed and rules an administrator checked against ATO sources. It doesn’t lodge your return or give tax advice. Check anything you’re unsure about with the ATO or a registered tax agent.' | t }}</p>
          <h2>{{ 'Access' | t }}</h2>
          <p>{{ 'KuTax is currently for personal use. Public registration is closed unless an operator enables it. Accounts are created by an administrator, or by invitation when someone shares their tax records. You must keep your password private.' | t }}</p>
          <h2>{{ 'Your records' | t }}</h2>
          <p>{{ 'You are responsible for the files you upload and for checking AI suggestions before you confirm them. Unsupported expenses stay out of approved totals. Keep records for as long as the ATO requires.' | t }}</p>
          <h2>{{ 'Acceptable use' | t }}</h2>
          <p>{{ 'Do not upload malware, attempt to access another person’s records, or use KuTax to lodge a return. Sharing is only for people you invite.' | t }}</p>
          <h2>{{ 'Availability' | t }}</h2>
          <p>{{ 'The service may be unavailable during deploys, malware-scanner start-up or provider outages. Background reading and tax-pack jobs resume from the database.' | t }}</p>
          <h2>{{ 'Draft status' | t }}</h2>
          <p>{{ 'These terms are a draft for [legal name], ABN [ABN]. Questions: [contact email].' | t }}</p>
        }
        @default {
          <span class="eyebrow">{{ 'Contact' | t }}</span>
          <h1>{{ 'Contact' | t }}</h1>
          <p>{{ 'This draft contact page is for owner review. Replace the placeholders before relying on it.' | t }}</p>
          <dl class="facts">
            <div><dt>{{ 'Operator' | t }}</dt><dd>[legal name]</dd></div>
            <div><dt>ABN</dt><dd>[ABN]</dd></div>
            <div><dt>{{ 'Email' | t }}</dt><dd>[contact email]</dd></div>
            <div><dt>{{ 'Website' | t }}</dt><dd>https://kutax.com.au</dd></div>
          </dl>
          <p>{{ 'KuTax does not give tax advice and does not lodge returns with the ATO. For tax questions, use the ATO or a registered tax agent.' | t }}</p>
          <p><a routerLink="/privacy">{{ 'Privacy Policy' | t }}</a> · <a routerLink="/terms">{{ 'Terms of Use' | t }}</a></p>
        }
      }
      <p class="small muted"><a routerLink="/">{{ 'Back to KuTax' | t }}</a></p>
    </article>
  `,
  styles: `
    .legal { max-width: 760px; }
    .draft { background: var(--yellow-soft); border: 1px solid var(--ink); border-radius: 14px; font-weight: 700; padding: 12px 14px; }
    h2 { font-size: 18px; margin: 22px 0 8px; }
    ul { padding-left: 1.2em; }
    li, p, dd { line-height: 1.55; }
    .facts { display: grid; gap: 12px; }
    .facts dt { font-weight: 800; }
    .facts dd { margin: 2px 0 0; }
  `,
})
export class LegalPage {
  readonly kind = (inject(ActivatedRoute).snapshot.data['page'] as LegalKind) ?? 'privacy';
}
