import HeaderBar from '~/features/header/HeaderBar';
import SearchTabs from '~/features/search/searchheader/SearchTabs';

// The search header's row without its search actions: moving between the
// search and the calendar leaves the tabs where they are.
export default function CalendarHeader() {
  return (
    <HeaderBar>
      <SearchTabs />
    </HeaderBar>
  );
}
