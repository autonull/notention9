import React, { Suspense, useEffect } from 'react';
import { HelpSystem } from '../help';
import { initializeHelp } from '../../lib/helpConfig';
import { LoadingSpinner } from '../ui/icons';

const HelpSystemLazy = React.lazy(() => 
  import('../help/HelpSystem').then(m => ({ default: m.HelpSystem }))
);

export function HelpView() {
  const [initialized, setInitialized] = React.useState(false);

  useEffect(() => {
    initializeHelp().then(() => setInitialized(true));
  }, []);

  if (!initialized) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner className="h-12 w-12" />
      </div>
    );
  }

  return (
    <Suspense fallback={
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner className="h-12 w-12" />
      </div>
    }>
      <HelpSystemLazy />
    </Suspense>
  );
}