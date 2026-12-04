const SOURCE_PAGE_KEY = 'cb_inbound_source_page';

export function captureInboundSource(pathname: string, search: string): string {
  const fullPath = `${pathname}${search || ''}`.slice(0, 200);
  try {
    const existing = sessionStorage.getItem(SOURCE_PAGE_KEY);
    // Prioritize preserving initial entry landing page, or upgrade if user arrives with UTM params
    if (!existing || search.includes('utm_')) {
      sessionStorage.setItem(SOURCE_PAGE_KEY, fullPath);
      return fullPath;
    }
    return existing;
  } catch {
    return fullPath;
  }
}

export function getInboundSource(): string {
  try {
    return sessionStorage.getItem(SOURCE_PAGE_KEY) || window.location.pathname || '/';
  } catch {
    return '/';
  }
}
