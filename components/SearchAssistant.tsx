import React, { useState } from 'react';
import { Search, Globe, Loader2, ExternalLink } from 'lucide-react';
import { searchTopic } from '../services/geminiService';
import { SearchResult } from '../types';

export const SearchAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);

    const data = await searchTopic(query);
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-slate-800">Explore Knowledge</h2>
        <p className="text-slate-600">
          Powered by Google Search & Gemini Flash. Get real-time, grounded answers for your studies.
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to learn about today? (e.g., 'Latest renewable energy trends')"
          className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
        />
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={24} />
        <button
          type="submit"
          disabled={loading}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : 'Search'}
        </button>
      </form>

      {result && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-slate-200">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <Globe className="mr-2 text-blue-500" size={20} />
              AI Overview
            </h3>
            <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
              {result.text}
            </div>
          </div>
          
          {result.sources.length > 0 && (
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200">
              <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Sources</h4>
              <div className="grid gap-2">
                {result.sources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-400 hover:shadow-sm transition-all group"
                  >
                    <span className="text-sm text-blue-700 font-medium truncate">{source.title}</span>
                    <ExternalLink size={14} className="text-slate-400 group-hover:text-blue-500" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};