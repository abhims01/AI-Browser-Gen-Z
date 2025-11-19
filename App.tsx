import React, { useState, useEffect, useRef } from 'react';
import { nanoid } from 'nanoid';
import Sidebar from './components/Sidebar';
import { ContentRenderer } from './components/ContentRenderer';
import { navigateToUrl } from './services/geminiService';
import { Tab, PageContent } from './types';
import { 
  Plus, 
  X, 
  ArrowLeft, 
  ArrowRight, 
  RotateCcw, 
  Search, 
  Lock, 
  ShieldCheck,
  LayoutGrid
} from 'lucide-react';

// Initial Welcome Page Content
const WELCOME_PAGE: PageContent = {
  title: "New Tab",
  markdown: `
# Welcome to Nebula
### The Advanced AI Browser

Nebula is not just a browser; it's an intelligent agent that browses for you.

**Key Features:**
*   **Smart Search:** Ask questions, get comprehensive syntheses rooted in real-time data.
*   **Data Visibility:** Ask for stats (e.g. "GDP of G7 countries") to see automatic visualizations.
*   **Safe & Private:** No cookies, no trackers. Just pure information processing.

Try searching for:
*   *"Latest advancements in fusion energy"*
*   *"Comparison of iPhone 15 Pro vs Pixel 8 Pro"*
*   *"World population growth last 50 years"*
  `,
  sources: [],
  loading: false
};

function App() {
  const [tabs, setTabs] = useState<Tab[]>([
    {
      id: nanoid(),
      title: 'New Tab',
      history: ['nebula://newtab'],
      currentIndex: 0,
      content: WELCOME_PAGE
    }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id);
  const [addressBarInput, setAddressBarInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Sync address bar with active tab's current URL
    const currentUrl = activeTab.history[activeTab.currentIndex];
    setAddressBarInput(currentUrl === 'nebula://newtab' ? '' : currentUrl);
  }, [activeTabId, activeTab.history, activeTab.currentIndex]);

  const handleNewTab = () => {
    const newTab: Tab = {
      id: nanoid(),
      title: 'New Tab',
      history: ['nebula://newtab'],
      currentIndex: 0,
      content: WELCOME_PAGE
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newTab.id);
  };

  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    if (tabs.length === 1) return; // Don't close last tab
    
    const newTabs = tabs.filter(t => t.id !== tabId);
    setTabs(newTabs);
    if (activeTabId === tabId) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
  };

  const updateTabContent = (tabId: string, content: PageContent, url: string) => {
    setTabs(prev => prev.map(tab => {
      if (tab.id !== tabId) return tab;
      
      const newHistory = tab.history.slice(0, tab.currentIndex + 1);
      newHistory.push(url);
      
      return {
        ...tab,
        history: newHistory,
        currentIndex: newHistory.length - 1,
        title: content.title,
        content: content
      };
    }));
  };

  const performNavigation = async (query: string) => {
    if (!query.trim()) return;
    
    // Set loading state for active tab
    setTabs(prev => prev.map(t => t.id === activeTabId ? { 
      ...t, 
      content: { ...t.content, loading: true, title: query } 
    } : t));

    // Execute Gemini Search
    const result = await navigateToUrl(query);

    setTabs(prev => prev.map(tab => {
        if (tab.id !== activeTabId) return tab;

        // If it was a new search, append to history
        // (For simplicity, we treat every search as a new navigation)
        const currentUrl = tab.history[tab.currentIndex];
        let newHistory = [...tab.history];
        let newIndex = tab.currentIndex;

        if (currentUrl !== query) {
            newHistory = tab.history.slice(0, tab.currentIndex + 1);
            newHistory.push(query);
            newIndex = newHistory.length - 1;
        }

        return {
            ...tab,
            history: newHistory,
            currentIndex: newIndex,
            title: result.title,
            content: result
        };
    }));
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performNavigation(addressBarInput);
  };

  const handleBack = () => {
    if (activeTab.currentIndex > 0) {
       const newIndex = activeTab.currentIndex - 1;
       const previousUrl = activeTab.history[newIndex];
       // Ideally we cache content, but here we might re-fetch or just handle logic
       // For simplicity in this demo, we just move the pointer. 
       // A real app would need to cache the `content` object in the history stack.
       // Let's re-fetch for now to ensure consistency or just show "Navigating..."
       
       setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, currentIndex: newIndex } : t));
       setAddressBarInput(previousUrl);
       if (previousUrl !== 'nebula://newtab') {
           performNavigation(previousUrl);
       }
    }
  };

  return (
    <div className="flex h-screen bg-browser-bg text-browser-text font-sans selection:bg-blue-500/30">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chrome / Top Bar */}
        <div className="bg-browser-bg pt-2 px-2 pb-0 select-none">
          {/* Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar">
            {tabs.map(tab => (
              <div 
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`
                  group relative flex items-center min-w-[160px] max-w-[240px] h-10 px-4 rounded-t-lg cursor-pointer transition-all duration-200 border-t border-x 
                  ${activeTabId === tab.id 
                    ? 'bg-browser-surface border-slate-700 text-blue-400 z-10' 
                    : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-800/50 hover:text-slate-300'
                  }
                `}
              >
                <span className="text-sm font-medium truncate flex-1 mr-2">{tab.title}</span>
                <button 
                  onClick={(e) => handleCloseTab(e, tab.id)}
                  className={`p-0.5 rounded-md hover:bg-slate-700 opacity-0 group-hover:opacity-100 transition-opacity ${tabs.length === 1 ? 'hidden' : ''}`}
                >
                  <X size={14} />
                </button>
                {/* Active Tab Indicator Line */}
                {activeTabId === tab.id && (
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500"></div>
                )}
              </div>
            ))}
            <button 
              onClick={handleNewTab}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="h-14 bg-browser-surface border-b border-slate-700 flex items-center px-4 space-x-4 z-20 shadow-sm">
          <div className="flex items-center space-x-2 text-slate-400">
            <button 
                onClick={handleBack}
                disabled={activeTab.currentIndex === 0}
                className="p-2 hover:bg-slate-700 rounded-full disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <button className="p-2 hover:bg-slate-700 rounded-full disabled:opacity-30 transition-colors" disabled>
              <ArrowRight size={18} />
            </button>
            <button 
                onClick={() => performNavigation(addressBarInput)}
                className="p-2 hover:bg-slate-700 rounded-full transition-colors"
            >
              <RotateCcw size={18} />
            </button>
          </div>

          {/* Omnibox */}
          <form onSubmit={handleAddressSubmit} className="flex-1 max-w-3xl">
            <div className="relative group">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors">
                {addressBarInput.startsWith('http') ? <Lock size={14} /> : <Search size={14} />}
              </div>
              <input
                type="text"
                value={addressBarInput}
                onChange={(e) => setAddressBarInput(e.target.value)}
                placeholder="Search the web or enter URL..."
                className="w-full bg-slate-950 border border-slate-700 rounded-full py-2 pl-10 pr-12 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-inner"
              />
              {/* Right side icons in Omnibox */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-2 text-slate-500">
                 <ShieldCheck size={14} className="hover:text-green-400 cursor-pointer transition-colors" />
              </div>
            </div>
          </form>

          <div className="flex items-center space-x-2 text-slate-400">
             <button className="p-2 hover:bg-slate-700 rounded-md transition-colors" title="Visual View">
                 <LayoutGrid size={18} />
             </button>
          </div>
        </div>

        {/* Web Content Area */}
        <div ref={scrollContainerRef} className="flex-1 bg-browser-bg overflow-y-auto scroll-smooth relative">
             {activeTab.content.historyUrl === 'nebula://newtab' && !activeTab.content.loading ? (
                 <div className="h-full flex flex-col items-center justify-center p-8 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
                     <div className="text-6xl font-bold mb-8 bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">Nebula</div>
                     <form onSubmit={handleAddressSubmit} className="w-full max-w-xl">
                        <div className="relative">
                            <input 
                                type="text" 
                                value={addressBarInput}
                                onChange={(e) => setAddressBarInput(e.target.value)}
                                placeholder="What do you want to discover?"
                                className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 pl-12 text-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-slate-800 transition-all shadow-2xl"
                            />
                             <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                <Search size={20} />
                            </div>
                        </div>
                     </form>
                     <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
                        {['Crypto Market', 'SpaceX News', 'React Tutorials', 'Climate Stats'].map(tag => (
                            <button 
                                key={tag}
                                onClick={() => {
                                    setAddressBarInput(tag);
                                    performNavigation(tag);
                                }}
                                className="p-3 bg-slate-800/50 rounded-xl hover:bg-slate-700 text-sm text-slate-300 transition-all hover:scale-105 border border-transparent hover:border-slate-600"
                            >
                                {tag}
                            </button>
                        ))}
                     </div>
                 </div>
             ) : (
                <ContentRenderer content={activeTab.content} />
             )}
        </div>
      </div>
    </div>
  );
}

export default App;