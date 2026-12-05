import { useSearchParams } from 'react-router-dom';
import { PracticeScreen } from '../features/S04/PracticeScreen';
import { MatchScreen } from '../features/S05/MatchScreen';

export function PracticeRoute() {
  const [searchParams] = useSearchParams();
  if (searchParams.get('type') === 'match') {
    return <MatchScreen />;
  }
  return <PracticeScreen />;
}
