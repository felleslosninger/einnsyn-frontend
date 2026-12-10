'use client';

import { useParams } from 'next/navigation';
import { useOptimisticPathname } from '~/components/NavigationProvider/NavigationProvider';
import { HeaderTab, HeaderTabs } from '~/features/header/HeaderTabs';
import { useTranslation } from '~/hooks/useTranslation';
import { adminHref, adminRoutes } from './adminRoutes';

export default function AdminTabs() {
  const pathname = useOptimisticPathname();
  const { enhetId } = useParams<{ enhetId: string }>() ?? {};
  const t = useTranslation();

  return (
    <HeaderTabs>
      {adminRoutes.map(({ path, translationKey }) => {
        const href = adminHref(enhetId, path);
        return (
          <HeaderTab
            key={path}
            href={href}
            active={pathname === href || pathname.startsWith(`${href}/`)}
          >
            {t(translationKey)}
          </HeaderTab>
        );
      })}
    </HeaderTabs>
  );
}
