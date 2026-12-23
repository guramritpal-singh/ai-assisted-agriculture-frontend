'use client';

import { AdminGate } from '../components/AdminGate';
import { KnowledgeBrowser } from '@/features/booklet-library/components/KnowledgeBrowser';

/** Admin: the knowledge base, as experts see it under /knowledge. */
export default function KnowledgeAdminPage() {
  return <AdminGate title="Knowledge base" wide><KnowledgeBrowser basePath="/admin/knowledge" /></AdminGate>;
}
