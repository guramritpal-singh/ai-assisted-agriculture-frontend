import { HELP_LANGS, loadGuide, type HelpLang } from '@/features/help/server/loadGuide';

// The farmer guide as data, for the "?" marks beside fields. Built once with the app; it is not under /api, which
// goes to the backend.
export const dynamic = 'force-static';

export function generateStaticParams() {
  return HELP_LANGS.map((lang) => ({ lang }));
}

export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!HELP_LANGS.includes(lang as HelpLang)) return new Response('Not found', { status: 404 });
  return Response.json(await loadGuide('farmer', lang as HelpLang));
}
