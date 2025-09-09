// GitHub Content Configuration
// Update these values to point to your RUNBOOK.md file

export const GITHUB_CONFIG = {
  // Your GitHub username or organization
  owner: 'kaustavdm',
  
  // Repository name containing the RUNBOOK.md file
  repo: 'forge-messaging-reimagined',
  
  // Path to the RUNBOOK.md file (usually just 'RUNBOOK.md' if it's in the root)
  path: 'RUNBOOK.md',
  
  // Branch name (usually 'main' or 'master')
  branch: 'main',
  
  // Cache duration in milliseconds (5 minutes = 5 * 60 * 1000)
  cacheDuration: 5 * 60 * 1000,
  
  // Auto-refresh content every X minutes (0 = disabled)
  autoRefreshMinutes: 0,
};

// Alternative: Environment-based configuration (if you want to use .env.local)
export const getGitHubConfigFromEnv = () => ({
  owner: process.env.NEXT_PUBLIC_GITHUB_OWNER || GITHUB_CONFIG.owner,
  repo: process.env.NEXT_PUBLIC_GITHUB_REPO || GITHUB_CONFIG.repo,
  path: process.env.NEXT_PUBLIC_GITHUB_PATH || GITHUB_CONFIG.path,
  branch: process.env.NEXT_PUBLIC_GITHUB_BRANCH || GITHUB_CONFIG.branch,
});