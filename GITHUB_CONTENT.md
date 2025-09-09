# GitHub Content Integration

Your Twilio Forge website now automatically syncs workshop content from a GitHub RUNBOOK.md file. This allows you to update content without manual website changes.

## How It Works

The website fetches content from your GitHub repository and parses the markdown into interactive workshop steps. It includes:

- ✅ **Automatic Content Fetching** from GitHub API
- ✅ **Markdown Parsing** with full link support 
- ✅ **Content Caching** (5-minute cache for performance)
- ✅ **Fallback System** (uses static content if GitHub is unavailable)
- ✅ **Real-time Status** (shows GitHub sync vs static content)
- ✅ **Admin Refresh** (authenticated users can refresh content)

## Configuration

Update the GitHub repository settings in `/src/config/github.ts`:

```typescript
export const GITHUB_CONFIG = {
  owner: 'your-username',           // Your GitHub username
  repo: 'your-repo-name',          // Repository containing RUNBOOK.md
  path: 'RUNBOOK.md',              // Path to your markdown file
  branch: 'main',                  // Branch name (main/master)
  cacheDuration: 5 * 60 * 1000,    // Cache duration (5 minutes)
};
```

## RUNBOOK.md Format

Your RUNBOOK.md file should be structured with:

### Headers
```markdown
# Main Section Title
## Subsection
### Sub-subsection
```

### Links
```markdown
[Link Text](https://example.com) - will open in new tab
```

### Code Blocks
```markdown
\`\`\`javascript
function example() {
  return 'This will be syntax highlighted';
}
\`\`\`
```

### Lists
```markdown
- Bullet point
- Another point

1. Numbered item
2. Another numbered item
```

## Content Status Indicators

In the header, you'll see status badges:

- 🔵 **Loading content...** - Fetching from GitHub
- 🟢 **GitHub sync** - Successfully loaded from GitHub
- 🟡 **Static content** - Using fallback content (GitHub unavailable)
- 🔴 **Content error** - GitHub fetch failed

## Manual Refresh

Authenticated users can click the refresh button (↻) in the header to force refresh content from GitHub.

## Content Processing

The system automatically:

1. **Fetches** RUNBOOK.md from your GitHub repo
2. **Parses** markdown into structured workshop steps
3. **Extracts** code snippets, links, and resources
4. **Generates** phone preview content for each step
5. **Caches** content for 5 minutes
6. **Falls back** to static content if GitHub is unavailable

## Security

- Uses GitHub's public API (no authentication required)
- Content is cached client-side only
- Links open in new tabs with security attributes
- Markdown is safely rendered with XSS protection

## Troubleshooting

### Content Not Updating?
1. Check GitHub repository is public
2. Verify RUNBOOK.md exists at the specified path
3. Click the refresh button (↻) if you're authenticated
4. Check browser console for error messages

### Links Not Working?
- Ensure links use full URLs (https://...)
- Check markdown syntax: `[text](url)`

### Formatting Issues?
- Use standard markdown syntax
- Check headers use # ## ### format
- Ensure proper spacing around elements

## Environment Variables (Optional)

Instead of hardcoding in config, you can use environment variables:

```bash
# In .env.local
NEXT_PUBLIC_GITHUB_OWNER=your-username
NEXT_PUBLIC_GITHUB_REPO=your-repo
NEXT_PUBLIC_GITHUB_PATH=RUNBOOK.md
NEXT_PUBLIC_GITHUB_BRANCH=main
```

This integration ensures your workshop content stays in sync with your documentation without manual website updates!