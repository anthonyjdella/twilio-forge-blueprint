import { useState, useEffect, useCallback } from 'react';
import { WorkshopStep } from '@/types';
import { GitHubContentService } from '@/services/githubContent';

interface UseGitHubContentOptions {
  owner: string;
  repo: string;
  path: string;
  branch?: string;
  fallbackContent?: WorkshopStep[];
  autoRefresh?: boolean;
  refreshInterval?: number;
}

interface UseGitHubContentReturn {
  content: WorkshopStep[];
  isLoading: boolean;
  error: string | null;
  isUsingFallback: boolean;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
}

export function useGitHubContent(options: UseGitHubContentOptions): UseGitHubContentReturn {
  const {
    owner,
    repo,
    path,
    branch = 'main',
    fallbackContent = [],
    autoRefresh = false,
    refreshInterval = 5 * 60 * 1000 // 5 minutes
  } = options;

  const [content, setContent] = useState<WorkshopStep[]>(fallbackContent);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUsingFallback, setIsUsingFallback] = useState(true); // Start with true since we start with fallback
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const fetchContent = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔗 useGitHubContent fetchContent called');
      const githubContent = await GitHubContentService.fetchWorkshopContent({
        owner,
        repo,
        path,
        branch
      });
      
      console.log('🔗 GitHub content fetched:', githubContent.length, 'steps');
      if (githubContent.length > 0) {
        console.log('🔗 First GitHub step:');
        console.log('  - ID:', githubContent[0].id);
        console.log('  - Title:', githubContent[0].title);
        console.log('  - Content length:', githubContent[0].content?.length || 0);
        console.log('  - Content preview:', githubContent[0].content?.substring(0, 100) || 'NO CONTENT');
      }
      
      setContent(githubContent);
      setIsUsingFallback(false);
      setLastUpdated(new Date());
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('🔗 Error in fetchContent:', err);
      console.error('🔗 Error message:', errorMessage);
      setError(errorMessage);
      
      // Use fallback content if available
      if (fallbackContent.length > 0) {
        console.log('🔗 Using fallback content due to error');
        setContent(fallbackContent);
        setIsUsingFallback(true);
      }
    } finally {
      console.log('🔗 fetchContent finished, setting isLoading to false');
      setIsLoading(false);
    }
  }, [owner, repo, path, branch]);

  const refresh = async () => {
    // Clear cache to force fresh fetch
    GitHubContentService.clearCache();
    await fetchContent();
  };

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchContent();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  return {
    content,
    isLoading,
    error,
    isUsingFallback,
    lastUpdated,
    refresh
  };
}

// Utility hook for specifically loading Twilio Forge content
export function useTwilioForgeContent() {
  return useGitHubContent({
    owner: 'kaustavdm', // Replace with your GitHub username
    repo: 'forge-messaging-reimagined', // Replace with your repo name
    path: 'RUNBOOK.md',
    branch: 'main'
  });
}