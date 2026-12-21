import { loadGuide } from '@/features/help/server/loadGuide';
import HelpPage from '@/features/help/pages/HelpPage';

export const metadata = { title: 'Help · Khet Saathi' };

export default async function Page() {
  const [en, pa] = await Promise.all([loadGuide('farmer', 'en'), loadGuide('farmer', 'pa')]);
  return <HelpPage guides={{ en, pa }} />;
}
