import React, { useState, useEffect, useRef } from 'react';
import { generateGlossary, generateDetailedExplanation, generateDiagramImage } from './services/geminiService';
import { DOCUMENT_TEXT } from './constants';
import type { GlossaryTerm, DetailedContent } from './types';
import { GlossaryCard } from './components/GlossaryCard';
import { GlossaryModal } from './components/GlossaryModal';
import { Spinner } from './components/Spinner';
import { GlossaryIndex } from './components/GlossaryIndex';

type ModalData = {
  content: DetailedContent;
  diagramUrl: string | null;
};

const CACHE_KEY = 'aiGlossaryCache';

const App: React.FC = () => {
  const [glossary, setGlossary] = useState<GlossaryTerm[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedTerm, setSelectedTerm] = useState<GlossaryTerm | null>(null);
  const [modalData, setModalData] = useState<ModalData | null>(null);
  const [isModalLoading, setIsModalLoading] = useState<boolean>(false);
  const [isDiagramLoading, setIsDiagramLoading] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalCache, setModalCache] = useState<Record<string, ModalData>>({});
  
  const [highlightedTerm, setHighlightedTerm] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    try {
      const cachedData = localStorage.getItem(CACHE_KEY);
      if (cachedData) {
        setModalCache(JSON.parse(cachedData));
      }
    } catch (error) {
      console.error("Failed to load cache from localStorage:", error);
    }

    const fetchGlossary = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const terms = await generateGlossary(DOCUMENT_TEXT);
        setGlossary(terms);
      } catch (err) {
        setError('Failed to generate glossary. Please check your API key and try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGlossary();
  }, []);

  const handleIndexClick = (term: string) => {
    const cardElement = cardRefs.current[term];
    if (cardElement) {
        cardElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedTerm(term);
        setTimeout(() => {
            setHighlightedTerm(null);
        }, 2500); // Highlight for 2.5 seconds
    }
  };

  const handleCardClick = async (term: GlossaryTerm) => {
    setSelectedTerm(term);
    
    if (modalCache[term.term]) {
      setModalData(modalCache[term.term]);
      return;
    }

    setModalData(null);
    setModalError(null);
    setIsModalLoading(true);
    setIsDiagramLoading(true);

    try {
      // Fetch text content first
      const detailedContent = await generateDetailedExplanation(term.term, term.explanation);
      setModalData({ content: detailedContent, diagramUrl: null });
      setIsModalLoading(false);

      // Then fetch the diagram
      const imageUrl = await generateDiagramImage(detailedContent.diagramDescription);
      
      const finalData = { content: detailedContent, diagramUrl: imageUrl };
      setModalData(finalData);

      // Update cache in state and localStorage
      setModalCache(prev => {
        const newCache = { ...prev, [term.term]: finalData };
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(newCache));
        } catch (error) {
            console.error("Failed to save cache to localStorage:", error);
        }
        return newCache;
      });

    } catch (err) {
      setModalError('Could not load detailed explanation. Please try again later.');
      console.error(err);
      setIsModalLoading(false);
    } finally {
      setIsDiagramLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedTerm(null);
    setModalData(null);
    setModalError(null);
  };


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2H4zm1.5 2.5a.5.5 0 000 1h5a.5.5 0 000-1h-5zM5 8a.5.5 0 01.5-.5h9a.5.5 0 010 1h-9A.5.5 0 015 8zm0 3a.5.5 0 01.5-.5h9a.5.5 0 010 1h-9A.5.5 0 015 11zm0 3a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5z" clipRule="evenodd" />
            </svg>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              AI Glossary Generator
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Key terms from 'Foundational Large Language Models & Text Generation'
          </p>
        </div>
      </header>
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="md:grid md:grid-cols-4 md:gap-8">
        <aside className="md:col-span-1 md:sticky md:top-28 self-start mb-8 md:mb-0">
          {!isLoading && !error && glossary.length > 0 && (
            <GlossaryIndex
              terms={glossary.map(g => g.term)}
              onTermClick={handleIndexClick}
            />
          )}
        </aside>

        <main className="md:col-span-3">
          {isLoading && (
            <div className="flex justify-center items-center py-20">
              <div className="text-center">
                <Spinner />
                <p className="mt-4 text-lg font-semibold text-gray-600 dark:text-gray-300">Generating your glossary...</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">This might take a moment.</p>
              </div>
            </div>
          )}
          {error && (
            <div className="bg-red-100 dark:bg-red-900 border-l-4 border-red-500 text-red-700 dark:text-red-200 p-4 rounded-md shadow-lg" role="alert">
              <p className="font-bold">An Error Occurred</p>
              <p>{error}</p>
            </div>
          )}
          {!isLoading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {glossary.map((item) => (
                <GlossaryCard
                  key={item.term}
                  term={item}
                  onClick={() => handleCardClick(item)}
                  isHighlighted={highlightedTerm === item.term}
                  ref={el => (cardRefs.current[item.term] = el)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
      <footer className="text-center py-6 text-xs text-gray-500 dark:text-gray-400">
        <p>Generated by a world-class senior frontend React engineer.</p>
      </footer>

      <GlossaryModal 
        term={selectedTerm}
        data={modalData}
        isLoading={isModalLoading}
        isDiagramLoading={isDiagramLoading}
        error={modalError}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default App;