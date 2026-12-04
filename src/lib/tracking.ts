import type { ProductCategory } from '../types';

const SOURCE_PAGE_KEY = 'cb_inbound_source_page';
const CAMPAIGN_CTX_KEY = 'cb_campaign_context';

export interface CampaignContext {
  source: string;
  interest: string;
  campaign: string;
  sourcePage: string;
}

export function resolveInterestToCategory(
  rawInterest: string
): ProductCategory | null {
  const norm = rawInterest.trim().toLowerCase();
  if (!norm) return null;
  if (norm.includes('skincare') || norm.includes('piel')) return 'skincare';
  if (norm.includes('perfume') || norm.includes('arabe') || norm.includes('árabe'))
    return 'perfumes';
  if (norm.includes('maquillaje') || norm.includes('makeup')) return 'maquillaje';
  if (
    norm.includes('curso') ||
    norm.includes('taller') ||
    norm.includes('masterclass') ||
    norm.includes('academia')
  ) {
    return 'cursos';
  }
  if (norm.includes('kit')) return 'kits';
  return null;
}

export function captureInboundSource(pathname: string, search: string): string {
  const fullPath = `${pathname}${search || ''}`.slice(0, 200);
  const params = new URLSearchParams(search || '');
  const source = (
    params.get('source') ||
    params.get('utm_source') ||
    ''
  ).trim();
  const interest = (
    params.get('interest') ||
    params.get('categoria') ||
    params.get('utm_content') ||
    ''
  ).trim();
  const campaign = (params.get('utm_campaign') || '').trim();

  try {
    const existing = sessionStorage.getItem(SOURCE_PAGE_KEY);
    if (!existing || search.includes('utm_') || search.includes('source=') || search.includes('interest=')) {
      sessionStorage.setItem(SOURCE_PAGE_KEY, fullPath);
    }

    if (source || interest || campaign) {
      const ctx: CampaignContext = {
        source: source || 'direct',
        interest,
        campaign,
        sourcePage: fullPath,
      };
      sessionStorage.setItem(CAMPAIGN_CTX_KEY, JSON.stringify(ctx));
    }

    return sessionStorage.getItem(SOURCE_PAGE_KEY) || fullPath;
  } catch {
    return fullPath;
  }
}

export function getInboundSource(): string {
  try {
    return (
      sessionStorage.getItem(SOURCE_PAGE_KEY) ||
      `${window.location.pathname}${window.location.search}` ||
      '/'
    );
  } catch {
    return '/';
  }
}

export function getCampaignContext(): CampaignContext | null {
  try {
    const raw = sessionStorage.getItem(CAMPAIGN_CTX_KEY);
    return raw ? (JSON.parse(raw) as CampaignContext) : null;
  } catch {
    return null;
  }
}

export function clearCampaignContext(): void {
  try {
    sessionStorage.removeItem(CAMPAIGN_CTX_KEY);
  } catch {
    // ignore storage restriction
  }
}
