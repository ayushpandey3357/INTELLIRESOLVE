import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../services/api';
import { Complaint } from '../types';
import { useTheme } from '../context/ThemeContext';

const SearchPage: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Complaint[]>([]);
  const { executeSearch } = useApi();

  const handleSearch = async (query: string) => {
    setResults([]);
    if (query.length > 0) {
      try {
        const searchResults = await executeSearch('/search', { query });
        setResults(searchResults);
      } catch (error) {
        console.error('Search failed:', error);
      }
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      // Close any open search suggestions or menus
    }
  };

  const searchQuery = '';

  const renderResults = () => {
    if (results.length === 0) {
      return <div className="text-gray-600 dark:text-gray-400">No search results found.</p></div>;
    }

    return (
      <div className="space-y-2">
        {results.map((complaint: Complaint) => (
          <div
            key={complaint.id}
            className="p-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <p className="text-sm font-medium text-gray-900 dark:text-white">{complaint.title}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate line clamp-4">{complaint.title}</p>
          </div>
        )}
      </div>
    </div>
  };

  return (
    <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-500 mb-6">
          Search Complaints
        </h1>

        <div className="shadow rounded-lg bg-white dark:bg-gray-800 p-4">
          <div class="flex space-x-2">
            <input
              type="text"
              name="searchQuery"
              placeholder="Search complaints..."
              onKeyPress={(event: React.KeyboardEvent) => handleKeyPress(event)}
              className="flex-1 px-4 py-2 rounded-md border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-500 dark:bg-gray-800 focus:placeholder:text-gray-400"
              value={searchQuery}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                const value = event.target.value;
                setSearchQuery(value);
              }
            />
            <button
              type="button"
              onClick={() => handleSearch(searchQuery)}
              className="px-3 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:opacity-95">
                Search
              </button>
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {renderResults()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;