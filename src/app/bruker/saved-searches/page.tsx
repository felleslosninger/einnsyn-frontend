import ListPage from '~/features/bruker/ListPage';
import LagretSoekList, {
  LagretSoekListSkeleton,
} from '~/features/bruker/saved-searches/LagretSoekList';
import { translatedTitleMetadata } from '~/lib/utils/translatedTitleMetadata.server';

export const generateMetadata = translatedTitleMetadata('bruker.savedSearches');

export default function SavedSearchesPage() {
  return (
    <ListPage
      type="savedSearches"
      skeleton={<LagretSoekListSkeleton />}
      load={(api, brukerId, query) =>
        api.bruker.listLagretSoek(brukerId, query)
      }
    >
      {(page) => <LagretSoekList initialPage={page} />}
    </ListPage>
  );
}
