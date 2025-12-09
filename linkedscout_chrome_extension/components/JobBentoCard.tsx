import React from 'react';
import { JobListing } from '../types';
import { MapPin, Building2, ArrowUpRight, Linkedin, Globe } from 'lucide-react';

interface JobBentoCardProps {
  job: JobListing;
}

export const JobBentoCard: React.FC<JobBentoCardProps> = ({ job }) => {
  const handleCardClick = () => {
    if (job.applyUrl) {
      window.open(job.applyUrl, '_blank');
    } else {
      // Fallback: Search on specific platform based on source
      const query = encodeURIComponent(`${job.title} ${job.company}`);
      let searchUrl = `https://www.google.com/search?q=${query}+job`; // Default

      if (job.source === 'LinkedIn') {
        searchUrl = `https://www.linkedin.com/jobs/search/?keywords=${query}`;
      } else if (job.source === 'Naukri') {
        searchUrl = `https://www.naukri.com/${job.title.replace(/\s+/g, '-')}-jobs-in-${job.company.replace(/\s+/g, '-')}`; 
        // Naukri URL structure is tricky, safer to fallback to a google search restricted to site
        searchUrl = `https://www.google.com/search?q=site:naukri.com+${query}`;
      } else if (job.source === 'Indeed') {
         searchUrl = `https://in.indeed.com/jobs?q=${query}`;
      }
      
      window.open(searchUrl, '_blank');
    }
  };

  const getSourceIcon = () => {
    const src = job.source?.toLowerCase() || '';
    if (src.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
    // Simple text/globe fallback for others as we don't have specific Lucide icons for Naukri/Indeed
    return <Globe className="w-4 h-4" />;
  };

  const getSourceColor = () => {
    const src = job.source?.toLowerCase() || '';
    if (src.includes('linkedin')) return 'bg-[#0077b5] text-white border-[#0077b5]';
    if (src.includes('naukri')) return 'bg-[#FF7555] text-white border-[#FF7555]'; // Naukri Orange
    if (src.includes('indeed')) return 'bg-[#2164f3] text-white border-[#2164f3]'; // Indeed Blue
    return 'bg-[#0C342C] text-[#E3EF26] border-[#E3EF26]/30'; // Default theme
  };

  return (
    <div 
      onClick={handleCardClick}
      className="
        group relative flex flex-col justify-between
        bg-[#0C342C]/60 backdrop-blur-md p-5 rounded-2xl 
        border border-[#E3EF26]/10 hover:border-[#E3EF26]/50
        transition-all duration-300 ease-out
        hover:shadow-[0_8px_30px_rgba(227,239,38,0.1)]
        hover:-translate-y-1
        cursor-pointer
        h-full min-h-[200px]
        overflow-hidden
      "
    >
      {/* Hover Background Gradient Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#E3EF26]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div>
        <div className="flex justify-between items-start gap-2 mb-3">
          <div className="flex gap-2">
             <div className="bg-[#06231D] p-2 rounded-lg group-hover:bg-[#E3EF26] group-hover:text-[#06231D] transition-colors duration-300 border border-[#E3EF26]/10">
                <Building2 className="w-5 h-5 text-[#E3EF26] group-hover:text-[#06231D] transition-colors" />
             </div>
             {job.postedDate && (
                <span className="h-fit self-center text-[10px] uppercase font-bold tracking-wider text-[#E3EF26] bg-[#06231D]/50 px-2 py-1 rounded-md border border-[#E3EF26]/10">
                {job.postedDate}
                </span>
             )}
          </div>
          
          {/* Source Badge Top Right */}
          {job.source && (
            <span className={`text-[10px] font-bold px-2 py-1 rounded shadow-sm border flex items-center gap-1 ${getSourceColor()}`}>
                {getSourceIcon()}
                {job.source}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-[#FFFDEE] mb-1 leading-tight group-hover:text-[#E3EF26] transition-colors">
          {job.title}
        </h3>
        
        <p className="text-sm font-medium text-[#FFFDEE]/80 mb-3 flex items-center gap-1.5">
          {job.company}
          <span className="w-1 h-1 rounded-full bg-[#E3EF26]/50"></span>
          <span className="flex items-center gap-1 text-xs text-[#FFFDEE]/60 font-normal">
            <MapPin className="w-3 h-3 text-[#E3EF26]/70" />
            {job.location}
          </span>
        </p>

        <p className="text-xs text-[#FFFDEE]/70 line-clamp-3 mb-4 leading-relaxed">
          {job.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mt-auto relative z-10">
        <span className="text-[10px] font-bold px-2 py-1 rounded bg-[#E3EF26] text-[#06231D] shadow-sm">
          {job.type}
        </span>
        {job.tags?.slice(0, 2).map((tag, idx) => (
          <span key={idx} className="text-[10px] font-medium px-2 py-1 rounded bg-[#06231D]/60 text-[#FFFDEE]/70 border border-[#FFFDEE]/10">
            {tag}
          </span>
        ))}
      </div>

      {/* External Link Icon appearing on hover */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0 hidden md:block">
        <ArrowUpRight className="w-5 h-5 text-[#E3EF26]" />
      </div>
    </div>
  );
};