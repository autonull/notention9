import React, { Suspense, useEffect } from 'react';
import { HelpSystemWrapper } from '../help/HelpSystemWrapper';
import { LoadingSpinner } from '../ui/icons';

export function HelpView() {
    return (
        <Suspense fallback={
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner className="h-12 w-12" />
            </div>
        }>
            <HelpSystemWrapper />
        </Suspense>
    );
}