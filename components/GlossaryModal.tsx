import React from 'react';
import type { GlossaryTerm, DetailedContent } from '../types';
import { Spinner } from './Spinner';

interface GlossaryModalProps {
  term: GlossaryTerm | null;
  data: { content: DetailedContent; diagramUrl: string | null } | null;
  isLoading: boolean;
  isDiagramLoading: boolean;
  error: string | null;
  onClose: () => void;
}

const MarkdownRenderer: React.FC<{ content: string; className?: string }> = ({ content, className = '' }) => {
  const renderContent = () => {
    // FIX: Changed JSX.Element to React.ReactElement to resolve namespace error.
    const elements: React.ReactElement[] = [];
    const lines = content.split('\n').filter(line => line.trim() !== '');
    // FIX: Changed JSX.Element to React.ReactElement to resolve namespace error.
    let listItems: React.ReactElement[] = [];

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(<ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1 pl-2">{listItems}</ul>);
        listItems = [];
      }
    };
    
    const renderLine = (line: string, key: number | string) => {
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return parts.map((part, i) =>
            i % 2 === 1 ? <strong key={`${key}-strong-${i}`}>{part}</strong> : part
        );
    };

    lines.forEach((line, index) => {
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const itemContent = line.trim().substring(2);
        listItems.push(
          <li key={index}>
            {renderLine(itemContent, index)}
          </li>
        );
      } else {
        flushList();
        elements.push(
          <p key={index}>
            {renderLine(line, index)}
          </p>
        );
      }
    });

    flushList(); // Add any remaining list at the end

    return elements;
  };
  
  return <div className={`space-y-4 ${className}`}>{renderContent()}</div>;
};


export const GlossaryModal: React.FC<GlossaryModalProps> = ({ term, data, isLoading, isDiagramLoading, error, onClose }) => {
  if (!term) return null;

  const { content, diagramUrl } = data || {};

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-modal-title"
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all duration-300 ease-in-out scale-95 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 id="glossary-modal-title" className="text-2xl font-bold text-gray-900 dark:text-white">
            {term.term}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="p-4 sm:p-6 overflow-y-auto text-sm sm:text-base text-gray-600 dark:text-gray-300">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Spinner />
              <p className="mt-4 text-gray-500 dark:text-gray-400">Diving deeper...</p>
            </div>
          )}
          {error && (
             <div className="bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-200 p-4 rounded-md" role="alert">
                <p className="font-semibold">Error</p>
                <p>{error}</p>
            </div>
          )}
          {content && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mb-2">🧠 Deep Dive</h3>
                <MarkdownRenderer content={content.deepDive} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mb-2">💡 Analogy</h3>
                <MarkdownRenderer content={content.analogy} className="italic" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mb-2">✏️ Diagram</h3>
                <MarkdownRenderer content={content.diagramDescription} className="text-gray-500 dark:text-gray-400 text-sm mb-4" />
                <div className="mt-2 p-4 border border-gray-200 dark:border-gray-700 rounded-lg min-h-[200px] flex items-center justify-center bg-gray-50 dark:bg-gray-900/50">
                  {isDiagramLoading && <Spinner />}
                  {!isDiagramLoading && diagramUrl && <img src={diagramUrl} alt={`Diagram for ${term.term}`} className="max-w-full h-auto rounded-md" />}
                  {!isDiagramLoading && !diagramUrl && !error && <p>Diagram will appear here.</p>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
       <style>{`
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
