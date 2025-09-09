import { marked } from 'marked';
import matter from 'gray-matter';
import { WorkshopStep, PhoneMessage } from '@/types';

interface GitHubContentConfig {
  owner: string;
  repo: string;
  path: string;
  branch?: string;
}

interface ParsedSection {
  id: string;
  title: string;
  description: string;
  content: string;
  estimatedTime?: number;
  phonePreview?: PhoneMessage[];
  codeSnippet?: string;
  prerequisites?: string[];
  resources?: Array<{ title: string; url: string; }>;
}

export class GitHubContentService {
  private static cache = new Map<string, { content: WorkshopStep[]; timestamp: number }>();
  private static CACHE_DURATION = 300000; // 5 minutes

  static async fetchWorkshopContent(config: GitHubContentConfig): Promise<WorkshopStep[]> {
    const cacheKey = `${config.owner}/${config.repo}/${config.path}`;
    const cached = this.cache.get(cacheKey);
    
    console.log('🔧 fetchWorkshopContent called with config:', JSON.stringify(config, null, 2));
    console.log('🔧 Cache key:', cacheKey);
    console.log('🔧 Cached content exists:', !!cached);
    console.log('🔧 Cache duration:', this.CACHE_DURATION);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      console.log('🔧 Using cached content');
      return cached.content;
    }
    
    console.log('🔧 Fetching fresh content from GitHub');
    
    // Clear any existing cache to ensure fresh fetch
    this.cache.clear();

    try {
      const url = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${config.path}${config.branch ? `?ref=${config.branch}` : ''}`;
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'TwilioForgeWorkshop/1.0'
        }
      });

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      
      const workshopSteps = this.parseMarkdownContent(content);
      
      this.cache.set(cacheKey, {
        content: workshopSteps,
        timestamp: Date.now()
      });

      return workshopSteps;
    } catch (error) {
      console.error('Failed to fetch GitHub content:', error);
      
      // Return cached content if available, even if expired
      if (cached) {
        console.warn('Using expired cache due to fetch error');
        return cached.content;
      }
      
      throw error;
    }
  }

  private static parseMarkdownContent(markdown: string): WorkshopStep[] {
    const { data: frontmatter, content } = matter(markdown);
    
    console.log('🎯 Starting GitHub content parsing');
    console.log('🎯 Full content length:', content.length);
    console.log('🎯 Content starts with:', content.substring(0, 200));
    
    // Create a custom mapping that matches the static workshop structure
    return this.createWorkshopStepsFromGitHub(content, frontmatter);
  }

  private static splitIntoSections(content: string): string[] {
    console.log('🔄 Starting section splitting...');
    console.log('🔄 Total content length:', content.length);
    console.log('🔄 First 200 chars:', content.substring(0, 200));
    
    const lines = content.split('\n');
    const sections: string[] = [];
    let currentSection: string[] = [];
    
    // Track if we're inside a code block to ignore # symbols there
    let inCodeBlock = false;
    let foundFirstHeading = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check if we're entering or leaving a code block
      if (line.trim().startsWith('```')) {
        inCodeBlock = !inCodeBlock;
      }
      
      // Look for level 1 or 2 headings to create sections, but only outside code blocks
      const isHeading = !inCodeBlock && line.match(/^#{1,2}\s+/);
      
      if (isHeading) {
        console.log(`🔄 Found heading at line ${i + 1}: "${line}"`);
        foundFirstHeading = true;
        
        // If we have content in current section, save it
        if (currentSection.length > 0) {
          const sectionContent = currentSection.join('\n').trim();
          if (sectionContent) {
            console.log(`🔄 Saving section with ${sectionContent.length} chars, heading: "${currentSection[0]}"`);
            sections.push(sectionContent);
          }
        }
        
        // Start new section with this heading
        currentSection = [line];
      } else if (foundFirstHeading) {
        // Add content to current section only after we've found the first heading
        currentSection.push(line);
      }
    }
    
    // Add the final section if it has content
    if (currentSection.length > 0) {
      const sectionContent = currentSection.join('\n').trim();
      if (sectionContent) {
        console.log(`🔄 Saving final section with ${sectionContent.length} chars, heading: "${currentSection[0]}"`);
        sections.push(sectionContent);
      }
    }
    
    // If no proper sections were found, create a single section from all content
    if (sections.length === 0 && content.trim()) {
      console.log('🔄 No sections found, using entire content as single section');
      sections.push(content.trim());
    }
    
    console.log(`🔄 Total sections created: ${sections.length}`);
    sections.forEach((section, index) => {
      const firstLine = section.split('\n')[0];
      console.log(`🔄 Section ${index}: "${firstLine}" (${section.length} chars)`);
    });
    
    return sections;
  }

  private static parseSectionToWorkshopStep(sectionContent: string, index: number, frontmatter: any): WorkshopStep {
    const lines = sectionContent.split('\n');
    
    // Debug first section parsing
    if (index === 0) {
      console.log('🔍 First section parsing:');
      console.log('- Section content length:', sectionContent.length);
      console.log('- First 200 chars:', sectionContent.substring(0, 200));
      console.log('- Lines count:', lines.length);
    }
    
    // Find the main heading (could be # or ##)
    const titleLine = lines.find(line => line.match(/^#{1,2}\s+/));
    const title = titleLine ? titleLine.replace(/^#{1,2}\s+/, '').trim() : `Section ${index + 1}`;
    
    if (index === 0) {
      console.log('- Title line found:', titleLine);
      console.log('- Parsed title:', title);
    }
    
    // Remove only the main title heading from content to avoid duplication
    // Keep sub-headings (h3, h4, etc.) as they provide useful structure
    const contentWithoutMainTitle = lines.filter(line => {
      // Skip the first heading line we found (which becomes our title)
      if (titleLine && line.trim() === titleLine.trim()) {
        return false;
      }
      return true;
    }).join('\n').trim();
    
    if (index === 0) {
      console.log('- Content after title removal:', contentWithoutMainTitle.length, 'chars');
      console.log('- Content preview:', contentWithoutMainTitle.substring(0, 100));
    }
    
    // Extract description from first meaningful paragraph after the heading
    // Look through all content, not just lines without headings
    let description = '';
    let foundDescription = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      // Skip the main title line
      if (titleLine && line.trim() === titleLine.trim()) {
        continue;
      }
      
      // Look for substantial content (not empty, not lists, not code blocks, not sub-headings)
      if (trimmed && 
          !trimmed.startsWith('```') && 
          !trimmed.startsWith('- ') && 
          !trimmed.startsWith('* ') && 
          !trimmed.match(/^\d+\./) &&
          !trimmed.startsWith('>') &&
          !trimmed.match(/^#{3,6}\s+/) && // Skip h3-h6 headings for description
          trimmed.length > 20) { // Longer requirement for meaningful description
        description = trimmed;
        foundDescription = true;
        break;
      }
    }
    
    // If no good description found, create one from the title
    if (!foundDescription) {
      if (title.toLowerCase().includes('overview')) {
        description = 'Get an overview of the workshop objectives and what you\'ll build';
      } else if (title.toLowerCase().includes('prerequisite')) {
        description = 'Review the requirements and setup needed before starting';
      } else {
        description = `Learn about ${title.toLowerCase()}`;
      }
    }
    
    // Extract code snippets (prioritize JavaScript/TypeScript)
    const codeBlocks = this.extractCodeBlocks(sectionContent);
    const mainCodeSnippet = codeBlocks.find(block => 
      ['javascript', 'js', 'typescript', 'ts', 'jsx', 'tsx'].includes(block.language?.toLowerCase() || '')
    ) || codeBlocks.find(block => 
      ['bash', 'shell', 'sh'].includes(block.language?.toLowerCase() || '')
    ) || codeBlocks[0]; // fallback to first code block

    // Extract time estimates from various formats
    const timeMatch = sectionContent.match(/(?:time|duration|estimate|takes?)[\s:]*(\d+)\s*(?:min|minutes?|hrs?|hours?)/i);
    let estimatedTime = timeMatch ? parseInt(timeMatch[1]) : undefined;
    
    // Convert hours to minutes if needed
    if (estimatedTime && sectionContent.match(/(?:hrs?|hours?)/i)) {
      estimatedTime = estimatedTime * 60;
    }
    
    // Default time estimate based on content length and complexity
    if (!estimatedTime) {
      const wordCount = sectionContent.split(/\s+/).length;
      const hasCode = codeBlocks.length > 0;
      const hasLists = sectionContent.includes('- ') || sectionContent.includes('* ');
      
      if (wordCount < 100) estimatedTime = 5;
      else if (wordCount < 300) estimatedTime = hasCode ? 15 : 10;
      else if (wordCount < 600) estimatedTime = hasCode ? 20 : 15;
      else estimatedTime = hasCode ? 30 : 20;
      
      if (hasLists) estimatedTime += 5;
      
      // Special cases
      if (title.toLowerCase().includes('overview')) estimatedTime = 10;
      if (title.toLowerCase().includes('prerequisite')) estimatedTime = 15;
    }

    // Extract prerequisites and requirements - look more broadly
    let prerequisites: string[] = [];
    if (title.toLowerCase().includes('prerequisite') || title.toLowerCase().includes('requirement')) {
      // For prerequisite sections, extract all numbered and bulleted lists
      prerequisites = this.extractAllListItems(sectionContent);
    } else {
      prerequisites = this.extractListItems(sectionContent, /(?:prerequisite|requirement|need|before|setup)/i);
    }

    // Extract resources/links
    const resources = this.extractLinks(sectionContent);

    // Generate phone preview based on content
    const phonePreview = this.generatePhonePreview(title, description);

    const id = this.generateSlug(title);

    return {
      id,
      title,
      description,
      content: this.processMarkdownLinks(contentWithoutMainTitle),
      estimatedTime,
      phonePreview,
      codeSnippet: mainCodeSnippet?.code,
      prerequisites: prerequisites.length > 0 ? prerequisites : undefined,
      resources: resources.length > 0 ? resources : undefined
    };
  }

  private static extractCodeBlocks(content: string): Array<{ language: string; code: string }> {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const blocks: Array<{ language: string; code: string }> = [];
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      blocks.push({
        language: match[1] || 'text',
        code: match[2].trim()
      });
    }

    return blocks;
  }

  private static extractListItems(content: string, nearKeyword?: RegExp): string[] {
    const lines = content.split('\n');
    const items: string[] = [];
    let inRelevantSection = !nearKeyword;

    for (const line of lines) {
      if (nearKeyword && nearKeyword.test(line)) {
        inRelevantSection = true;
        continue;
      }

      if (inRelevantSection && line.match(/^\s*[-*]\s+/)) {
        items.push(line.replace(/^\s*[-*]\s+/, '').trim());
      } else if (inRelevantSection && line.match(/^\s*\d+\.\s+/)) {
        items.push(line.replace(/^\s*\d+\.\s+/, '').trim());
      } else if (nearKeyword && line.match(/^#{1,6}\s+/) && items.length > 0) {
        break;
      }
    }

    return items;
  }

  private static extractAllListItems(content: string): string[] {
    const lines = content.split('\n');
    const items: string[] = [];

    for (const line of lines) {
      // Extract bullet list items
      if (line.match(/^\s*[-*]\s+/)) {
        items.push(line.replace(/^\s*[-*]\s+/, '').trim());
      }
      // Extract numbered list items
      else if (line.match(/^\s*\d+\.\s+/)) {
        items.push(line.replace(/^\s*\d+\.\s+/, '').trim());
      }
    }

    return items;
  }

  private static extractLinks(content: string): Array<{ title: string; url: string }> {
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const links: Array<{ title: string; url: string }> = [];
    let match;

    while ((match = linkRegex.exec(content)) !== null) {
      if (match[2].startsWith('http')) {
        links.push({
          title: match[1],
          url: match[2]
        });
      }
    }

    return links;
  }

  private static processMarkdownLinks(content: string): string {
    // Keep markdown links as-is for proper rendering
    return content;
  }

  private static generatePhonePreview(title: string, description: string): PhoneMessage[] {
    return [
      {
        id: '1',
        type: 'text',
        content: `Starting: ${title}`,
        timestamp: new Date(),
        sender: 'user'
      },
      {
        id: '2',
        type: 'rcs',
        content: description || `Let's work on ${title.toLowerCase()}`,
        timestamp: new Date(),
        sender: 'bot',
        metadata: {
          quickReplies: ['Continue', 'More info', 'Skip']
        }
      }
    ];
  }

  private static generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  private static createWorkshopStepsFromGitHub(content: string, frontmatter: any): WorkshopStep[] {
    console.log('🎯 Creating workshop steps from GitHub content');
    
    // Import the fallback workshop steps structure
    const { workshopSteps } = require('@/data/workshop-content');
    const updatedSteps = [...workshopSteps];
    
    console.log('🎯 Original workshop steps count:', workshopSteps.length);
    console.log('🎯 Steps with codeSnippet:', workshopSteps.filter((step: any) => step.codeSnippet).map((step: any) => step.id));
    
    // Map GitHub sections to workshop steps - only update content, preserve all other properties
    const sectionMappings = [
      {
        stepIndex: 0,
        sectionRegex: /## Workshop Overview\s*\n([\s\S]*?)(?=\n##|\n#|$)/,
        stepId: 'welcome'
      },
      {
        stepIndex: 1,
        sectionRegex: /## Pre-requisites\s*\n([\s\S]*?)(?=\n##|\n#|$)/,
        stepId: 'prerequisites'
      },
      {
        stepIndex: 2,
        sectionRegex: /## Build\s*\n([\s\S]*?)(?=### 1\. Bootstrap|$)/,
        stepId: 'project-overview'
      },
      {
        stepIndex: 3,
        sectionRegex: /### 1\. Bootstrap\s*\n([\s\S]*?)(?=### 2\.|$)/,
        stepId: 'journey-stage-1'
      },
      {
        stepIndex: 4,
        sectionRegex: /### 2\. Set Up RCS Sender and Messaging Service\s*\n([\s\S]*?)(?=### 3\.|$)/,
        stepId: 'journey-stage-2'
      },
      {
        stepIndex: 5,
        sectionRegex: /### 3\. Create Content Templates Based on Journey Scenes\s*\n([\s\S]*?)(?=### 4\.|$)/,
        stepId: 'journey-stage-3'
      },
      {
        stepIndex: 6,
        sectionRegex: /### 4\. Build the Webhook Handler\s*\n([\s\S]*?)(?=### 5\.|$)/,
        stepId: 'journey-stage-4'
      },
      {
        stepIndex: 7,
        sectionRegex: /### 5\. Implement Journey Flow Functions\s*\n([\s\S]*?)(?=### 6\.|$)/,
        stepId: 'journey-stage-5'
      },
      {
        stepIndex: 8,
        sectionRegex: /### 6\. Add Journey Progression Logic\s*\n([\s\S]*?)(?=### 7\.|$)/,
        stepId: 'journey-stage-6'
      }
    ];
    
    // Process each section mapping - Update content AND extract code snippets from GitHub
    sectionMappings.forEach(({ stepIndex, sectionRegex, stepId }) => {
      const sectionMatch = content.match(sectionRegex);
      if (sectionMatch && sectionMatch[1]) {
        const sectionContent = sectionMatch[1].trim();
        console.log(`🎯 Found ${stepId} section:`, sectionContent.length, 'chars');
        
        if (stepIndex < updatedSteps.length && updatedSteps[stepIndex].id === stepId) {
          // Extract code snippets from the GitHub content
          const codeBlocks = this.extractCodeBlocks(sectionContent);
          const mainCodeSnippet = codeBlocks.find(block => 
            ['javascript', 'js', 'typescript', 'ts', 'jsx', 'tsx'].includes(block.language?.toLowerCase() || '')
          ) || codeBlocks.find(block => 
            ['bash', 'shell', 'sh'].includes(block.language?.toLowerCase() || '')
          ) || codeBlocks[0]; // fallback to first code block

          // Update content and add code snippet if found, preserve everything else
          updatedSteps[stepIndex] = {
            ...updatedSteps[stepIndex], // Keep all original properties
            content: sectionContent,    // Update content from GitHub
            ...(mainCodeSnippet?.code && { codeSnippet: mainCodeSnippet.code }) // Add code snippet if found
          };
          console.log(`🎯 Updated step ${stepIndex} (${stepId}) with GitHub content`);
          console.log(`🎯 Code snippet ${mainCodeSnippet?.code ? 'extracted' : 'not found'} for ${stepId}`);
          console.log(`🎯 Preserved properties:`, Object.keys(updatedSteps[stepIndex]));
        }
      }
    });
    
    console.log('🎯 Returning', updatedSteps.length, 'workshop steps');
    console.log('🎯 Final steps with codeSnippet:', updatedSteps.filter((step: any) => step.codeSnippet).map((step: any) => step.id));
    return updatedSteps;
  }

  static clearCache(): void {
    console.log('🧹 Clearing GitHub content cache');
    this.cache.clear();
  }

  static async getRawContent(config: GitHubContentConfig): Promise<string> {
    const url = `https://raw.githubusercontent.com/${config.owner}/${config.repo}/${config.branch || 'main'}/${config.path}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch raw content: ${response.status} ${response.statusText}`);
    }
    
    return response.text();
  }
}