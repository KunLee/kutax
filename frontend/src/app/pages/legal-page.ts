import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { I18n } from '../core/i18n';

type LegalPageId = 'privacy' | 'terms' | 'contact';

const copy = {
  privacy: {
    en: {
      kicker: 'Privacy',
      title: 'Privacy Policy',
      lead: 'This draft describes how KuTax handles personal information, based on what the application currently does. It is not legal advice.',
      sections: [
        { h: 'Who is responsible', p: 'KuTax is operated by [legal name], ABN [ABN]. Contact: [contact email]. These placeholders must be filled in by the owner before this page is published as a final policy.' },
        { h: 'What KuTax is', p: 'KuTax is a private workspace for Australian tax records. It stores receipts, helps prepare figures for myTax, and does not lodge a return with the ATO or give tax advice.' },
        { h: 'Information held', p: 'Account details include email address, password hash, display name, and optional phone number, occupation and profile photo. Tax records include uploaded receipts and supporting files, extracted or typed merchant, date, amount and currency, expense splits, claim decisions, annual tax packs, sharing invitations, AI-consent choices, and audit history of changes. Sign-in uses cookies. Data-protection keys are stored with the application data.' },
        { h: 'Where it is stored', p: 'In production, records are stored in PostgreSQL hosted by Supabase in Sydney (ap-southeast-2), and receipt originals and generated tax-pack files are stored in a private Cloudflare R2 bucket with an Oceania location hint. The application runs on Google Cloud Run in australia-southeast1 (Sydney), behind a Cloudflare Worker on kutax.com.au. Files are served only through a signed-in account. Local and self-hosted installs can use PostgreSQL and private S3-compatible storage instead.' },
        { h: 'Malware scanning', p: 'Uploaded files are scanned with ClamAV in the same deployment before they can be previewed, read, claimed or exported. Scanning stays inside the deployment.' },
        { h: 'AI receipt reading', p: 'AI reading is off until an administrator configures a provider and the signed-in person consents. Supported providers in the code are Groq and OpenAI. With consent, receipt photos or PDF text are sent to the configured provider to suggest merchant, date and amount. Category suggestions may send merchant names only. Supporting documents are not sent to AI. Consent can be withdrawn; a request already sent may finish. Provider region and retention terms are recorded by the administrator and shown before consent. KuTax does not log raw prompts or provider responses.' },
        { h: 'Other processors', p: 'If email is configured, invitation messages are sent through the configured SMTP provider. Exchange-rate estimates download the Reserve Bank of Australia’s public F11.1 table; that download does not include personal records. Cloudflare and Google process traffic and hosting metadata needed to deliver the site.' },
        { h: 'Sharing', p: 'A person can invite someone else to work on their tax records. The invitee sees those records while sharing is active. Either side can end sharing. Invitation emails contain a single-use link.' },
        { h: 'Retention and deletion', p: 'Tax records are kept so they can be used at tax time. A mistaken upload can be deleted unless it is in a tax pack or behind a recorded claim. Administrators can delete an empty account; an account that still holds records can be disabled. There is no self-service account deletion, email verification, password-reset email or MFA in the current application. The ATO generally expects records to be kept for five years after lodgment.' },
        { h: 'Access and security', p: 'Each request is checked for a signed-in account and ownership. Cookie-authenticated writes require a CSRF token. Production traffic is HTTPS. This draft does not replace a full privacy impact assessment.' },
        { h: 'Your choices', p: 'You can review and correct receipt details, skip items, withdraw AI consent, end sharing, and ask the operator at [contact email] about access or deletion. Registration is closed unless the operator turns it on.' },
      ],
    },
    zh: {
      kicker: '隐私',
      title: '隐私政策',
      lead: '本页为草稿，按 KuTax 当前程序的实际做法说明个人信息如何处理，不构成法律意见。',
      sections: [
        { h: '负责人', p: 'KuTax 由 [legal name] 运营，ABN [ABN]。联系方式：[contact email]。正式发布前须由所有者填写这些占位内容。' },
        { h: 'KuTax 是什么', p: 'KuTax 是私人的澳洲税务记录工作区。它保存收据，协助准备填入 myTax 的数字，不向 ATO 提交报税表，也不提供税务建议。' },
        { h: '保存哪些信息', p: '账户信息包括电子邮箱、密码哈希、显示名称，以及可选的手机号、职业和头像。税务记录包括上传的收据和证明文件、读取或填写的商家、日期、金额和币种、费用拆分、申报决定、年度资料包、共享邀请、AI 同意选项，以及变更审计记录。登录使用 Cookie。数据保护密钥与应用数据一起保存。' },
        { h: '存放位置', p: '生产环境中，记录存放在悉尼（ap-southeast-2）的 Supabase PostgreSQL；收据原件和生成的资料包存放在私有的 Cloudflare R2 存储桶（Oceania 位置提示）。应用运行在悉尼 australia-southeast1 的 Google Cloud Run，并通过 kutax.com.au 上的 Cloudflare Worker 对外提供。文件只通过已登录账户提供。本地或自行托管时可改用 PostgreSQL 和私有的 S3 兼容存储。' },
        { h: '恶意软件扫描', p: '上传文件会在同一部署中用 ClamAV 扫描，通过后才能预览、读取、申报或导出。扫描不出该部署。' },
        { h: 'AI 读取收据', p: '管理员配置服务商且登录用户同意之前，AI 读取保持关闭。程序支持的服务商为 Groq 和 OpenAI。同意后，收据照片或 PDF 文本会发给所配置的服务商，用于建议商家、日期和金额。类别建议可能只发送商家名称。证明文件不会发给 AI。可以撤回同意；已经发出的请求可能仍会完成。服务商地区和保留条款由管理员记录，并在同意前展示。KuTax 不记录原始提示词或服务商回复。' },
        { h: '其他处理方', p: '如已配置邮件，邀请信通过所配置的 SMTP 服务商发送。汇率估算会下载澳洲储备银行公开的 F11.1 表格，该下载不含个人记录。Cloudflare 和 Google 会处理传送网站所需的流量和托管元数据。' },
        { h: '共享', p: '用户可以邀请他人协助处理自己的税务记录。共享有效期间，被邀请人可以看到这些记录。任何一方都可以结束共享。邀请邮件含一次性链接。' },
        { h: '保存与删除', p: '税务记录会保留以便报税时使用。传错的文件可以删除，除非它已进入资料包或已有申报记录。管理员可以删除空账户；仍有记录的账户只能停用。当前程序没有自助删除账户、邮箱验证、邮件重置密码或多重验证。ATO 通常要求在提交报税表后保存记录五年。' },
        { h: '访问与安全', p: '每次请求都会检查登录账户和所有权。使用 Cookie 的写入需要 CSRF 令牌。生产流量使用 HTTPS。本草稿不能替代完整的隐私影响评估。' },
        { h: '你可以做什么', p: '你可以核对和更正收据内容、跳过项目、撤回 AI 同意、结束共享，并通过 [contact email] 向运营者询问查阅或删除。除非运营者开启，注册保持关闭。' },
      ],
    },
  },
  terms: {
    en: {
      kicker: 'Terms',
      title: 'Terms of Use',
      lead: 'This draft sets out the current rules for using KuTax. It is not legal advice.',
      sections: [
        { h: 'Operator', p: 'KuTax is provided by [legal name], ABN [ABN], contact [contact email].' },
        { h: 'The service', p: 'KuTax helps you store receipts and prepare figures and a tax pack for myTax. It does not lodge your return, does not give tax advice, and does not replace the ATO or a registered tax agent. You remain responsible for what you lodge.' },
        { h: 'Accounts', p: 'Production registration is closed unless the operator enables it. An administrator creates accounts. You must keep your password confidential. There is currently no MFA, email verification or self-service password reset.' },
        { h: 'Acceptable use', p: 'Use KuTax only for records you are allowed to hold. Do not upload malware, attempt to access another person’s records, or interfere with the service. Shared access is only for people you invite.' },
        { h: 'AI suggestions', p: 'If you consent, an AI provider may suggest receipt details. Those suggestions can be wrong. Nothing is claimed until you confirm and approve it. Unsupported situations stay out of confirmed claims.' },
        { h: 'Availability', p: 'The hosted service may scale to zero when unused and can be unavailable during deploys or provider outages. Features that need the database, file storage or malware scanner fail closed when those services are unavailable.' },
        { h: 'No warranty for tax outcomes', p: 'Figures depend on the details you confirm and on rules an administrator has reviewed for a financial year. Years without reviewed rules, including later years until they are reviewed, are not calculated. Check anything you are unsure about with the ATO or a registered tax agent.' },
        { h: 'Ending use', p: 'You can stop using KuTax at any time. The operator may disable an account. Ask [contact email] about closing an account and handling stored records.' },
        { h: 'Changes', p: 'These draft terms may be updated after owner and legal review. Continued use after a published update means you accept the updated terms.' },
      ],
    },
    zh: {
      kicker: '条款',
      title: '使用条款',
      lead: '本页为草稿，说明当前使用 KuTax 的规则，不构成法律意见。',
      sections: [
        { h: '运营者', p: 'KuTax 由 [legal name] 提供，ABN [ABN]，联系方式 [contact email]。' },
        { h: '服务内容', p: 'KuTax 帮助你保存收据，并为 myTax 准备数字和资料包。它不代你提交报税表，不提供税务建议，也不能替代 ATO 或注册税务代理。你仍对自己提交的内容负责。' },
        { h: '账户', p: '除非运营者开启，生产环境注册保持关闭，账户由管理员创建。请妥善保管密码。目前没有多重验证、邮箱验证或自助重置密码。' },
        { h: '合理使用', p: '只能用 KuTax 保存你有权持有的记录。不要上传恶意软件、试图访问他人记录或干扰服务。共享仅限于你邀请的人。' },
        { h: 'AI 建议', p: '如你同意，AI 服务商可能建议收据内容。这些建议可能出错。未经你确认和批准，任何项目都不会计入申报。程序无法处理的情形不会进入已确认的申报。' },
        { h: '可用性', p: '托管服务在无人使用时可能缩容到零，部署或服务商故障期间也可能不可用。依赖数据库、文件存储或恶意软件扫描的功能在这些服务不可用时会拒绝继续，而不会跳过检查。' },
        { h: '不对税务结果作保证', p: '数字取决于你确认的内容和该财年已经管理员审核的规则。尚未审核规则的年份（包括之后尚未审核的年份）不会计算。如有疑问，请向 ATO 或注册税务代理确认。' },
        { h: '停止使用', p: '你可以随时停止使用 KuTax。运营者可以停用账户。关闭账户和处理已存记录，请联系 [contact email]。' },
        { h: '变更', p: '本草稿条款在所有者与法律审核后可能更新。正式更新发布后继续使用，即表示接受更新后的条款。' },
      ],
    },
  },
  contact: {
    en: {
      kicker: 'Contact',
      title: 'Contact',
      lead: 'This draft lists how to reach the KuTax operator. Placeholder values must be replaced before publication.',
      sections: [
        { h: 'Operator', p: '[legal name], ABN [ABN].' },
        { h: 'Email', p: '[contact email]. Use this address for privacy requests, account questions and reports of security issues.' },
        { h: 'Postal address', p: '[postal address].' },
        { h: 'What KuTax will not do', p: 'KuTax does not lodge returns with the ATO and does not give tax advice. For lodgment questions, use myTax, the ATO, or a registered tax agent.' },
        { h: 'Security reports', p: 'If you believe you have found a security issue, email [contact email] with enough detail to reproduce it. Do not include real tax records in the first message.' },
      ],
    },
    zh: {
      kicker: '联系',
      title: '联系我们',
      lead: '本页为草稿，列出联系 KuTax 运营者的方式。发布前须替换占位内容。',
      sections: [
        { h: '运营者', p: '[legal name]，ABN [ABN]。' },
        { h: '电子邮箱', p: '[contact email]。隐私请求、账户问题和安全问题请发至此邮箱。' },
        { h: '邮寄地址', p: '[postal address]。' },
        { h: 'KuTax 不会做的事', p: 'KuTax 不向 ATO 提交报税表，也不提供税务建议。报税问题请使用 myTax、询问 ATO 或注册税务代理。' },
        { h: '安全报告', p: '如发现安全问题，请发邮件至 [contact email]，并提供足以复现的细节。第一封邮件请勿附上真实税务记录。' },
      ],
    },
  },
} as const;

@Component({
  selector: 'app-legal-page',
  imports: [RouterLink],
  template: `
    <article class="page legal">
      <p class="draft" role="status">{{ draftLabel() }}</p>
      <span class="eyebrow">{{ text().kicker }}</span>
      <h1>{{ text().title }}</h1>
      <p class="muted">{{ text().lead }}</p>
      @for (section of text().sections; track section.h) {
        <section>
          <h2>{{ section.h }}</h2>
          <p>{{ section.p }}</p>
        </section>
      }
      <nav class="legal-nav" aria-label="Legal">
        <a routerLink="/privacy">{{ i18n.language() === 'zh' ? '隐私政策' : 'Privacy Policy' }}</a>
        <a routerLink="/terms">{{ i18n.language() === 'zh' ? '使用条款' : 'Terms of Use' }}</a>
        <a routerLink="/contact">{{ i18n.language() === 'zh' ? '联系我们' : 'Contact' }}</a>
        <a routerLink="/">{{ i18n.language() === 'zh' ? '返回 KuTax' : 'Back to KuTax' }}</a>
      </nav>
    </article>
  `,
  styles: `
    .legal { max-width: 760px; }
    .draft { background: var(--yellow-soft); border: 1px solid var(--ink); border-radius: 12px; font-weight: 800; padding: 10px 14px; }
    section { margin-top: 22px; }
    h2 { font-size: 18px; margin: 0 0 6px; }
    p { line-height: 1.55; }
    .legal-nav { display: flex; flex-wrap: wrap; gap: 12px 18px; margin-top: 28px; }
  `,
})
export class LegalPage {
  readonly i18n = inject(I18n);
  private readonly router = inject(Router);
  readonly page = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => legalPageId(this.router.url)),
    ),
    { initialValue: legalPageId(this.router.url) },
  );
  readonly text = computed(() => copy[this.page()][this.i18n.language()]);
  readonly draftLabel = computed(() =>
    this.i18n.language() === 'zh'
      ? '草稿：待所有者审核。方括号中的内容为占位符，不是真实登记信息。'
      : 'DRAFT: for owner review. Bracketed values are placeholders, not real registration details.',
  );
}

function legalPageId(url: string): LegalPageId {
  const path = url.split('?')[0];
  if (path.startsWith('/terms')) return 'terms';
  if (path.startsWith('/contact')) return 'contact';
  return 'privacy';
}
