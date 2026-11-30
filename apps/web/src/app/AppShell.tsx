import { AppLayout } from '@/components/layout/AppLayout';
import { QuickAddButton } from '@/features/workspace/QuickAddButton';
import { WorkspaceProvider } from '@/features/workspace/WorkspaceProvider';

export function AppShell() {
  return (
    <WorkspaceProvider>
      <AppLayout action={<QuickAddButton />} />
    </WorkspaceProvider>
  );
}
