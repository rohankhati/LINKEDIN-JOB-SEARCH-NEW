import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { FilterBadge } from './components/FilterBadge';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { JobBentoCard } from './components/JobBentoCard';
import { searchJobs } from './services/geminiService';
import { JobType, WorkMode, SearchFilters, SearchResult, JobSource } from './types';
import { Search, Briefcase, Filter, ChevronDown, ChevronUp, Sparkles, Clock, Globe } from 'lucide-react';

// Define initial filters
const initialFilters: SearchFilters = {
  datePosted: 'Any time',
  jobType: [],
  workMode: [],
};

const App: React.FC = () => {
  const [role, setRole] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [source, setSource] = useState<JobSource>('All');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Slider state: 1-54. 
  // 1-24 = 1h to 24h
  // 25-53 = 2 days to 30 days
  // 54 = Any time
  const [dateSliderValue, setDateSliderValue] = useState(54);

  const getSliderLabel = (value: number) => {
    if (value === 54) return "Any time";
    if (value > 24) return `Past ${value - 23} days`;
    return `Past ${value} hour${value > 1 ? 's' : ''}`;
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setDateSliderValue(val);
    setFilters(prev => ({ ...prev, datePosted: getSliderLabel(val) }));
  };

  const handleSearch = useCallback(async () => {
    if (!role.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await searchJobs(role, filters, source);
      setResult(data);
    } catch (err) {
      setError("Failed to fetch jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [role, filters, source]);

  const toggleJobType = (type: JobType) => {
    setFilters(prev => ({
      ...prev,
      jobType: prev.jobType.includes(type)
        ? prev.jobType.filter(t => t !== type)
        : [...prev.jobType, type]
    }));
  };

  const toggleWorkMode = (mode: WorkMode) => {
    setFilters(prev => ({
      ...prev,
      workMode: prev.workMode.includes(mode)
        ? prev.workMode.filter(m => m !== mode)
        : [...prev.workMode, mode]
    }));
  };

  const sourceOptions: JobSource[] = ['All', 'LinkedIn', 'Naukri', 'Indeed'];

  return (
    <Layout>
      {/* Header & Search Area */}
      <div className="sticky top-0 z-20 bg-[#06231D]/90 backdrop-blur-xl border-b border-[#E3EF26]/10 pb-4 pt-6 px-4 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-[#E3EF26] p-2 rounded-xl shadow-[0_0_15px_rgba(227,239,38,0.3)]">
              <Briefcase className="w-5 h-5 text-[#06231D]" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#FFFDEE]">LinkedScout</h1>
          </div>
          {/* Active Filter Counter if hidden */}
          {!showFilters && (
            <div className="flex gap-1">
              {(filters.jobType.length + filters.workMode.length > 0 || dateSliderValue !== 54) && (
                 <span className="text-[10px] bg-[#E3EF26] text-[#06231D] font-bold px-2 py-0.5 rounded-full shadow-lg shadow-[#E3EF26]/20">
                    Filters Active
                 </span>
              )}
            </div>
          )}
        </div>

        <div className="relative group z-30">
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search for a role..."
            className="w-full bg-[#0C342C] text-[#FFFDEE] placeholder-[#FFFDEE]/30 rounded-2xl py-3.5 pl-11 pr-44 focus:outline-none focus:ring-2 focus:ring-[#E3EF26] transition-all shadow-inner border border-transparent focus:border-[#E3EF26]/50"
          />
          <Search className="absolute left-4 top-4 w-5 h-5 text-[#FFFDEE]/40 group-focus-within:text-[#E3EF26] transition-colors" />
          
          {/* Source Dropdown in Search Bar */}
          <div className="absolute right-12 top-2 h-9">
            <button
                onClick={() => setShowSourceDropdown(!showSourceDropdown)}
                className="h-full flex items-center gap-1 px-3 bg-[#06231D] text-[#FFFDEE] text-xs font-bold rounded-lg border border-[#E3EF26]/20 hover:border-[#E3EF26] transition-colors whitespace-nowrap"
            >
                <span className="sm:hidden">{source === 'All' ? 'All' : source}</span>
                <span className="hidden sm:inline">{source === 'All' ? 'All Sources' : source}</span>
                <ChevronDown className="w-3 h-3" />
            </button>
            
            {showSourceDropdown && (
                <div className="absolute top-full right-0 mt-2 w-32 bg-[#06231D] border border-[#E3EF26]/30 rounded-xl shadow-xl overflow-hidden py-1 z-40">
                    {sourceOptions.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => {
                                setSource(opt);
                                setShowSourceDropdown(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-[#E3EF26] hover:text-[#06231D] transition-colors ${source === opt ? 'text-[#E3EF26] bg-[#E3EF26]/10' : 'text-[#FFFDEE]'}`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            )}
          </div>

          <button 
            onClick={handleSearch}
            disabled={!role.trim() || loading}
            className="absolute right-2 top-2 bg-[#E3EF26] hover:bg-[#dbe722] disabled:opacity-50 text-[#06231D] p-2 rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-[#E3EF26]/20"
          >
             {loading ? <div className="w-5 h-5 border-2 border-[#06231D] border-t-transparent rounded-full animate-spin" /> : <Search className="w-5 h-5" />}
          </button>
        </div>

        <div className="mt-2">
            <button 
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-1.5 text-xs font-medium text-[#E3EF26]/80 hover:text-[#E3EF26] transition-colors py-1 px-2 -ml-2 rounded-lg hover:bg-[#E3EF26]/10 w-fit"
            >
                <Filter className="w-3 h-3" />
                <span>Filters</span>
                {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {showFilters && (
                <div className="space-y-6 mt-3 pb-2 animate-in fade-in slide-in-from-top-2 duration-200 bg-gradient-to-br from-[#E3EF26] to-[#FFFDEE] p-4 rounded-xl border border-[#FFFDEE]/20 shadow-xl relative z-10">
                    
                    {/* Date Posted Slider */}
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-[10px] font-bold text-[#06231D] uppercase tracking-widest flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Date Posted
                            </span>
                            <span className="text-xs font-bold text-[#FFFDEE] bg-[#06231D] px-2 py-0.5 rounded shadow-sm min-w-[60px] text-center">
                               {getSliderLabel(dateSliderValue)}
                            </span>
                        </div>
                        <div className="relative w-full">
                            <input 
                                type="range" 
                                min="1" 
                                max="54" 
                                value={dateSliderValue}
                                onChange={handleSliderChange}
                                style={{
                                    background: `linear-gradient(to right, #0C342C 0%, #E3EF26 100%)`
                                }}
                                className="w-full h-2 rounded-lg appearance-none cursor-pointer border border-[#06231D]/10 block"
                            />
                            {/* Labels positioned precisely by % of values */}
                            <div className="relative w-full h-4 mt-1">
                                <span className="absolute left-0 top-0 text-[9px] text-[#06231D]/70 font-bold">1h</span>
                                
                                {/* 24h is Value 24. (24-1)/53 = 43.4% */}
                                <span className="absolute left-[43.4%] top-0 text-[9px] text-[#06231D]/70 font-bold -translate-x-1/2">24h</span>
                                
                                {/* 1 Week is Value 30. (30-1)/53 = 54.7% */}
                                <span className="absolute left-[54.7%] top-0 text-[9px] text-[#06231D]/70 font-bold -translate-x-1/2">1 Wk</span>
                                
                                <span className="absolute right-0 top-0 text-[9px] text-[#06231D]/70 font-bold">Any Time</span>
                            </div>

                            {/* Custom CSS for slider thumb handled via standard Tailwind not supporting specific pseudo-elements easily inline */}
                            <style>{`
                                input[type=range]::-webkit-slider-thumb {
                                    -webkit-appearance: none;
                                    height: 16px;
                                    width: 16px;
                                    border-radius: 50%;
                                    background: #06231D;
                                    cursor: pointer;
                                    box-shadow: 0 0 0 2px #E3EF26;
                                    margin-top: -1px; /* Align slightly if needed */
                                }
                            `}</style>
                        </div>
                    </div>

                    <div>
                        <span className="text-[10px] font-bold text-[#06231D] block mb-2 uppercase tracking-widest">Work Mode</span>
                        <div className="flex flex-wrap gap-2">
                            {Object.values(WorkMode).map((mode) => (
                                <FilterBadge 
                                    key={mode} 
                                    label={mode} 
                                    isActive={filters.workMode.includes(mode)}
                                    onClick={() => toggleWorkMode(mode)}
                                />
                            ))}
                        </div>
                    </div>

                    <div>
                        <span className="text-[10px] font-bold text-[#06231D] block mb-2 uppercase tracking-widest">Job Type</span>
                        <div className="flex flex-wrap gap-2">
                            {Object.values(JobType).map((type) => (
                                <FilterBadge 
                                    key={type} 
                                    label={type} 
                                    isActive={filters.jobType.includes(type)}
                                    onClick={() => toggleJobType(type)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full px-4 py-6">
        {loading && <LoadingSkeleton />}
        
        {error && (
            <div className="p-6 bg-red-900/40 border border-red-500/20 text-red-100 rounded-2xl text-center text-sm backdrop-blur-sm">
                {error}
            </div>
        )}

        {!loading && !result && !error && (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center opacity-60">
                <div className="bg-[#0C342C] p-6 rounded-full mb-6 animate-pulse border border-[#E3EF26]/20">
                    <Sparkles className="w-8 h-8 text-[#E3EF26]" />
                </div>
                <p className="text-xl font-bold text-[#FFFDEE] mb-2">Start your hunt</p>
                <p className="text-sm text-[#FFFDEE]/70 max-w-xs">Enter your dream role above and let our AI scout the best opportunities for you.</p>
            </div>
        )}

        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Results Grid - Bento Style */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.jobs.map((job, idx) => (
                    <JobBentoCard key={idx} job={job} />
                ))}
            </div>

            {/* If no parsed jobs but text exists, or extra grounding links */}
            {result.jobs.length === 0 && (
                <div className="text-center py-10 text-[#FFFDEE]/50">
                    No structured job data found. Check the source links below.
                </div>
            )}

            {/* Extra Source Links (Grounding) if they weren't used in cards directly */}
            {result.groundingChunks.length > 0 && (
                <div className="mt-8 border-t border-[#E3EF26]/20 pt-6">
                    <h3 className="text-xs font-bold text-[#E3EF26] uppercase tracking-widest mb-4 opacity-80">
                        Additional Sources
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {result.groundingChunks.map((chunk, idx) => (
                            <a 
                                key={idx} 
                                href={chunk.web?.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-[#E3EF26] bg-[#06231D]/40 hover:bg-[#E3EF26] hover:text-[#06231D] border border-[#E3EF26]/30 px-3 py-1.5 rounded-lg transition-all truncate max-w-[200px]"
                            >
                                {chunk.web?.title || "Source Link"}
                            </a>
                        ))}
                    </div>
                </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default App;