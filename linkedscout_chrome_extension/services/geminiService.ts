import { GoogleGenAI } from "@google/genai";
import { SearchFilters, SearchResult, JobListing, JobSource } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchJobs = async (role: string, filters: SearchFilters, source: JobSource): Promise<SearchResult> => {
  const jobTypes = filters.jobType.length > 0 ? filters.jobType.join(", ") : "any type";
  const workModes = filters.workMode.length > 0 ? filters.workMode.join(", ") : "any mode";
  
  let sourceInstruction = "Primary Sources: LinkedIn Jobs, Naukri.com, Indeed.com";
  if (source === 'LinkedIn') sourceInstruction = "Source: ONLY LinkedIn Jobs.";
  if (source === 'Naukri') sourceInstruction = "Source: ONLY Naukri.com.";
  if (source === 'Indeed') sourceInstruction = "Source: ONLY Indeed.com (India or Global).";

  // We ask for JSON text output because we cannot use `responseSchema` simultaneously with `googleSearch` tool.
  const prompt = `
    Find 6-10 recent job postings for the role of "${role}".
    
    Filters:
    - Date Posted: ${filters.datePosted}
    - Job Type: ${jobTypes}
    - Work Mode: ${workModes}
    
    ${sourceInstruction}
    
    CRITICAL: You must return the result as a strictly formatted JSON array of objects. Do not wrap it in markdown code blocks. Just return the raw JSON string.
    
    Each object in the array must follow this structure:
    {
      "title": "Job Title",
      "company": "Company Name",
      "location": "City, Country or Remote",
      "type": "Full-time/Contract/Internship",
      "postedDate": "e.g., 2 days ago",
      "description": "A very punchy, short summary of the role (max 15-20 words).",
      "applyUrl": "The direct job posting URL if found, otherwise null",
      "tags": ["Tag1", "Tag2"],
      "source": "LinkedIn" or "Naukri" or "Indeed" or "Other"
    }

    Ensure "tags" includes things like "Remote", "Hybrid", "Senior", "Junior", or specific tech stacks mentioned.
    If the source is ambiguous, try to infer it from the domain of the applyUrl.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "[]";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    // Clean up the text response to ensure it's valid JSON
    let cleanedText = text.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace('```json', '').replace('```', '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace('```', '').replace('```', '');
    }

    let jobs: JobListing[] = [];
    try {
      jobs = JSON.parse(cleanedText);
    } catch (e) {
      console.warn("Failed to parse AI response as JSON, fallback to empty list", e);
    }

    // Map grounding chunks
    const formattedChunks = groundingChunks.map((chunk: any) => ({
      web: chunk.web ? {
        uri: chunk.web.uri,
        title: chunk.web.title
      } : undefined
    })).filter((chunk: any) => chunk.web !== undefined);

    // Attempt to enrich jobs with grounding URLs if the model didn't provide them
    jobs = jobs.map(job => {
      // If applyUrl is missing or generic, try to find a better one from grounding chunks
      
      const potentialMatches = formattedChunks.filter(chunk => 
        (chunk.web?.title.toLowerCase().includes(job.company.toLowerCase()) ||
         chunk.web?.title.toLowerCase().includes(job.title.toLowerCase()))
      );

      // Prioritize link based on selected source or job source
      let targetDomain = '';
      if (source === 'LinkedIn' || job.source === 'LinkedIn') targetDomain = 'linkedin.com';
      else if (source === 'Naukri' || job.source === 'Naukri') targetDomain = 'naukri.com';
      else if (source === 'Indeed' || job.source === 'Indeed') targetDomain = 'indeed.com';

      const specificMatch = targetDomain ? potentialMatches.find(chunk => chunk.web?.uri.includes(targetDomain)) : null;

      if (specificMatch) {
        job.applyUrl = specificMatch.web?.uri;
      } else if (!job.applyUrl && potentialMatches.length > 0) {
        // Fallback to any matching link
        job.applyUrl = potentialMatches[0].web?.uri;
      }

      // Normalizing source field if empty or generic
      if (!job.source || job.source === 'Other') {
         if (job.applyUrl?.includes('linkedin.com')) job.source = 'LinkedIn';
         else if (job.applyUrl?.includes('naukri.com')) job.source = 'Naukri';
         else if (job.applyUrl?.includes('indeed.com')) job.source = 'Indeed';
         else job.source = 'Web';
      }

      return job;
    });

    return {
      jobs,
      groundingChunks: formattedChunks,
    };

  } catch (error) {
    console.error("Error searching jobs:", error);
    throw new Error("Failed to fetch job listings. Please try again.");
  }
};