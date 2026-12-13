import React, { useState, useEffect } from 'react';
import { X, Search, BookOpen, ShieldCheck, Tag } from 'lucide-react';
import { api } from '../services/api';
import { useLab } from '../context/LabContext';

export default function GlossaryModal() {
  const { isGlossaryOpen, setIsGlossaryOpen } = useLab();
  const [glossary, setGlossary] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    if (isGlossaryOpen && glossary.length === 0) {
      api.getGlossary().then(res => {
        if (res.success) setGlossary(res.glossary);
      }).catch(console.error);
    }
  }, [isGlossaryOpen, glossary.length]);

  if (!isGlossaryOpen) return null;

  const categories = ['ALL', ...new Set(glossary.map(item => item.category))];

  const filtered = glossary.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch = item.term.toLowerCase().includes(search.toLowerCase()) ||
                          item.definition.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Blue Team & SOC Terminology Glossary</h2>
              <p className="text-xs text-slate-400">Essential cybersecurity terminology and definitions</p>
            </div>
          </div>
          <button
            onClick={() => setIsGlossaryOpen(false)}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search terms, concepts, acronyms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-750 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Term List */}
        <div className="p-6 overflow-y-auto space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No matching terminology found.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-lg p-4 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{item.term}</span>
                  </h3>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.definition}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>{filtered.length} terms displayed</span>
          <span>APEX DEFENDER DEFENSIVE CTF LAB</span>
        </div>

      </div>
    </div>
  );
}
