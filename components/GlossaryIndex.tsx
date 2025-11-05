import React from 'react';

interface GlossaryIndexProps {
  terms: string[];
  onTermClick: (term: string) => void;
}

export const GlossaryIndex: React.FC<GlossaryIndexProps> = ({ terms, onTermClick }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 border-b pb-2 dark:border-gray-700">
        Glossary Index
      </h2>
      <ul className="space-y-2 max-h-[70vh] overflow-y-auto">
        {terms.sort().map(term => (
          <li key={term}>
            <a
              href={`#${term.replace(/\s+/g, '-')}`}
              onClick={(e) => {
                e.preventDefault();
                onTermClick(term);
              }}
              className="text-indigo-600 dark:text-indigo-400 hover:underline hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors text-sm"
            >
              {term}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};
