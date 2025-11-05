import React, { forwardRef } from 'react';
import type { GlossaryTerm } from '../types';

interface GlossaryCardProps {
  term: GlossaryTerm;
  onClick: () => void;
  isHighlighted: boolean;
}

export const GlossaryCard = forwardRef<HTMLDivElement, GlossaryCardProps>(
  ({ term, onClick, isHighlighted }, ref) => {
    const highlightClasses = isHighlighted 
      ? 'ring-4 ring-indigo-500 ring-offset-2 dark:ring-offset-gray-900' 
      : 'shadow-lg';

    return (
      <div 
        ref={ref}
        className={`bg-white dark:bg-gray-800 rounded-lg overflow-hidden transform hover:scale-105 transition-all duration-300 ease-in-out flex flex-col h-full cursor-pointer ${highlightClasses}`}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
        aria-label={`Learn more about ${term.term}`}
      >
        <div className="p-6 flex-grow">
          <h2 className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">
            {term.term}
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
            {term.explanation}
          </p>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700/50 p-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500 dark:text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2a1 1 0 011 1v1.018a7.002 7.002 0 016.32 6.321A1 1 0 0116.018 11H15a1 1 0 110-2h.018a5.002 5.002 0 00-4.33-4.33V4a1 1 0 01-2 0v.688a5.002 5.002 0 00-4.33 4.33H4a1 1 0 110 2h.982a7.002 7.002 0 016.32-6.321V3a1 1 0 011-1zM4 12a1 1 0 00-1 1v2a1 1 0 001 1h12a1 1 0 001-1v-2a1 1 0 00-1-1H4z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wide">
                Example
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm italic mt-1">
                "{term.example}"
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
