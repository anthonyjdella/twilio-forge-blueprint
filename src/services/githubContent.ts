import { marked } from 'marked';
import matter from 'gray-matter';
import { WorkshopStep, PhoneMessage } from '@/types';
import { getTemplateCodeByStepId } from '@/config/templateCodes';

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
  private static CACHE_DURATION = 0; // 0 seconds - disable cache for debugging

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
    const resources = this.extractLinks(sectionContent).map(link => ({
      ...link,
      type: 'external' as const
    }));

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
    // Convert relative image paths to GitHub raw URLs
    const { GITHUB_CONFIG } = require('@/config/github');
    
    let processedContent = content;
    
    // Pattern 1: ./path/to/image.png
    processedContent = processedContent.replace(
      /!\[([^\]]*)\]\(\.\/([^)]+)\)/g,
      (match, altText, relativePath) => {
        const githubRawUrl = `https://raw.githubusercontent.com/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/${GITHUB_CONFIG.branch}/${relativePath}`;
        console.log(`🖼️ Converting image: ./${relativePath} -> ${githubRawUrl}`);
        return `![${altText}](${githubRawUrl})`;
      }
    );
    
    // Pattern 2: path/to/image.png (no leading ./)
    processedContent = processedContent.replace(
      /!\[([^\]]*)\]\((?!https?:\/\/)([^./][^)]+\.(png|jpg|jpeg|gif|svg|webp))\)/gi,
      (match, altText, relativePath) => {
        const githubRawUrl = `https://raw.githubusercontent.com/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/${GITHUB_CONFIG.branch}/${relativePath}`;
        console.log(`🖼️ Converting image: ${relativePath} -> ${githubRawUrl}`);
        return `![${altText}](${githubRawUrl})`;
      }
    );
    
    return processedContent;
  }

  private static generatePhonePreview(title: string, description: string): PhoneMessage[] {
    const titleLower = title.toLowerCase();
    
    console.log(`🎯 generatePhonePreview called with title: "${title}"`);
    console.log(`🎯 Title lower: "${titleLower}"`);
    console.log(`🎯 Contains 'content template': ${titleLower.includes('content template')}`);
    console.log(`🎯 Contains 'build step 3': ${titleLower.includes('build step 3')}`);
    console.log(`🎯 Contains 'build step 4': ${titleLower.includes('build step 4')}`);
    console.log(`🎯 Contains 'webhook': ${titleLower.includes('webhook')}`);
    console.log(`🎯 Contains 'step 4': ${titleLower.includes('step 4')}`);
    console.log(`🎯 Contains 'overview': ${titleLower.includes('overview')}`);
    
    // Custom phone preview messages based on content type
    if (titleLower.includes('content template') || titleLower.includes('content templates')) {
      return [
        {
          id: '1',
          type: 'text',
          content: 'Test the content template',
          timestamp: new Date(),
          sender: 'user'
        },
        {
          id: '2',
          type: 'carousel',
          content: 'Hi John! Welcome to TwiliTransit! 🚎\n\nLet\'s get you to Downtown Station.',
          timestamp: new Date(),
          sender: 'bot',
          metadata: {
            cards: [
              {
                title: 'Trip start',
                description: 'Your trip starts from Union Square.',
                imageUrl: '/Map location.png',
                actions: [
                  { label: 'Remind me 5 mins before', action: 'scene_1_reminder_bus' }
                ]
              },
              {
                title: 'Trip end',
                description: 'Your trip ends at Downtown Station.',
                imageUrl: '/Map location.png',
                actions: [
                  { label: 'Email me journey plan', action: 'scene_1_email_journey' }
                ]
              }
            ]
          }
        }
      ];
    }
    
    if (titleLower.includes('prerequisite') || titleLower.includes('requirement') || titleLower.includes('pre-requisite')) {
      return [
        {
          id: '1', 
          type: 'text',
          content: 'I need help setting up.',
          timestamp: new Date(),
          sender: 'user'
        },
        {
          id: '2',
          type: 'rcs',
          content: 'Follow these steps in the prerequisites, reach out if you need help! 📋',
          timestamp: new Date(),
          sender: 'bot'
        }
      ];
    }
    
    if (titleLower.includes('overview')) {
      return [
        {
          id: '1',
          type: 'text', 
          content: 'What are we building?',
          timestamp: new Date(),
          sender: 'user'
        },
        {
          id: '2',
          type: 'rcs',
          content: 'Welcome to TwiliTransit! 🚌 We\'ll build a smart transit messaging system together.',
          timestamp: new Date(),
          sender: 'bot'
        }
      ];
    }
    
    if (titleLower.includes('useful links') || titleLower.includes('useful link')) {
      return [
        {
          id: '1',
          type: 'text',
          content: 'Show me helpful resources',
          timestamp: new Date(),
          sender: 'user'
        },
        {
          id: '2',
          type: 'carousel',
          content: 'Here are the key resources for this workshop! 📚',
          timestamp: new Date(),
          sender: 'bot',
          metadata: {
            cards: [
              {
                title: 'RCS Documentation',
                description: 'Rich messaging guide',
                actions: [{ 
                  label: 'View Docs', 
                  action: 'open_url',
                  url: 'https://www.twilio.com/docs/messaging/channels/rcs'
                }]
              },
              {
                title: 'RCS Onboarding',
                description: 'Setup guide',
                actions: [{ 
                  label: 'Get Started', 
                  action: 'open_url',
                  url: 'https://www.twilio.com/docs/rcs/onboarding'
                }]
              },
              {
                title: 'Messaging Services',
                description: 'Service configuration',
                actions: [{ 
                  label: 'Learn More', 
                  action: 'open_url',
                  url: 'https://www.twilio.com/docs/messaging/services'
                }]
              },
              {
                title: 'Demo Assets',
                description: 'Workshop resources',
                actions: [{ 
                  label: 'Access Assets', 
                  action: 'open_url',
                  url: 'https://forge-assets-5378.twil.io/index.html'
                }]
              }
            ]
          }
        }
      ];
    }
    
    if (titleLower.includes('build step')) {
      const stepNumber = title.match(/(\d+)/)?.[1] || '';
      
      // Special handling for Build Step 1 - show RCS business contact view for RCS sender setup
      if (stepNumber === '1' && (titleLower.includes('rcs sender') || titleLower.includes('messaging service'))) {
        return [
          {
            id: '1',
            type: 'text',
            content: 'What does RCS business messaging look like?',
            timestamp: new Date(),
            sender: 'user'
          },
          {
            id: '2',
            type: 'business_contact',
            content: 'This is your first RCS message! 🎉 Tap to view the business profile and see how RCS branding works.',
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              businessInfo: {
                name: 'TwiliTransit',
                description: 'Your trusted transit companion for seamless city navigation. Get real-time updates, route planning, and smart transit solutions.',
                logo: 'https://forge-assets-5378.twil.io/twilitransit/logo-224x224.png',
                banner: 'https://forge-assets-5378.twil.io/twilitransit/banner-1440x448.jpg',
                verified: true,
                phone: '+1 (415) 555-1234',
                website: 'https://twilitransit.com',
                address: 'San Francisco, CA',
                businessId: 'twilitransit_rcs_001',
                capabilities: ['Rich messaging', 'Verified business', 'Read receipts', 'Delivery confirmations']
              }
            }
          }
        ];
      }
      
      // Special handling for Build Step 3 - show Content Templates with carousel
      if ((stepNumber === '3' && titleLower.includes('content template')) || titleLower.includes('content templates overview')) {
        return [
          {
            id: '1',
            type: 'text',
            content: 'Ready to learn about content templates!',
            timestamp: new Date(),
            sender: 'user'
          },
          {
            id: '2',
            type: 'text',
            content: '📋 Press the "Load Code Template" button in the editor above, then hit "Run Code". You\'ll see the template creation in the logs and examples here in the virtual phone!',
            timestamp: new Date(),
            sender: 'bot'
          },
          {
            id: '3',
            type: 'carousel',
            content: 'Here are your TwiliTransit content templates! 🚌✨',
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              cards: [
                {
                  title: 'Trip Planning',
                  description: 'Smart route recommendations and scheduling',
                  imageUrl: '/Calendar.png',
                  actions: [
                    { label: 'Plan Route', action: 'plan_route' },
                    { label: 'Set Reminder', action: 'set_reminder' }
                  ]
                },
                {
                  title: 'Live Updates',
                  description: 'Real-time delays and arrival notifications',
                  imageUrl: '/Holding phone.png',
                  actions: [
                    { label: 'Track Bus', action: 'track_bus' },
                    { label: 'Get Updates', action: 'get_updates' }
                  ]
                },
                {
                  title: 'Boarding Pass',
                  description: 'Digital tickets and boarding information',
                  imageUrl: '/Tetris.png',
                  actions: [
                    { label: 'Show Ticket', action: 'show_ticket' },
                    { label: 'Transfer Info', action: 'transfer_info' }
                  ]
                }
              ]
            }
          }
        ];
      }
      
      // Step 3.1: Trip Planning Template
      if (titleLower.includes('step 3.1') || titleLower.includes('step 31') || titleLower.includes('trip planning template') || titleLower.includes('build step 3-1')) {
        return [
          {
            id: '1',
            type: 'text',
            content: 'Ready to create trip planning template!',
            timestamp: new Date(),
            sender: 'user'
          },
          {
            id: '2',
            type: 'text',
            content: '📋 Press the "Load Code Template" button in the editor above, then hit "Run Code". You\'ll see the template creation in the logs and the result here in the virtual phone!',
            timestamp: new Date(),
            sender: 'bot'
          }
        ];
      }
      
      // Step 3.2: Bus Boarding Template  
      if (titleLower.includes('step 3.2') || titleLower.includes('step 32') || titleLower.includes('bus boarding template') || titleLower.includes('build step 3-2')) {
        return [
          {
            id: '1',
            type: 'text',
            content: 'Ready to create bus boarding template!',
            timestamp: new Date(),
            sender: 'user'
          },
          {
            id: '2',
            type: 'text',
            content: '🚌 Press the "Load Code Template" button in the editor above, then hit "Run Code". You\'ll see the template creation in the logs and the result here in the virtual phone!',
            timestamp: new Date(),
            sender: 'bot'
          }
        ];
      }
      
      // Fix any page with incomplete "Congratulations" message
      if (description?.includes('Congratulations! You\'ve built a comprehensive omnichannel messaging experience that demonstrates:') || 
          description?.includes('comprehensive omnichannel messaging experience that demonstrates:') ||
          titleLower.includes('wrap') ||
          description?.includes('Congratulations')) {
        console.log('🎯 INCOMPLETE MESSAGE DETECTED! Fixing virtual phone. Title:', title);
        return [
          {
            id: '1',
            type: 'text',
            content: 'Workshop complete! 🎉',
            timestamp: new Date(),
            sender: 'user'
          },
          {
            id: '2',
            type: 'text',
            content: '🎉 Congratulations! You\'ve built a comprehensive omnichannel messaging experience that demonstrates:\n\n✅ Rich content templates with carousels and quick replies\n✅ Dynamic webhook handlers for conversational flows\n✅ Multi-step user journeys with state management\n✅ Interactive RCS messaging capabilities\n\nYou\'re now ready to build production-ready messaging experiences with Twilio!',
            timestamp: new Date(),
            sender: 'bot'
          }
        ];
      }
      
      // Extension Ideas & Discussion Points - Try multiple patterns
      if (titleLower.includes('extension') || titleLower.includes('discussion') || titleLower.includes('ideas') || title.includes('Extension') || title.includes('Discussion')) {
        console.log('🎯 EXTENSION IDEAS CONDITION MATCHED! Title:', title);
        return [
          {
            id: '1',
            type: 'text',
            content: 'What could we build next?',
            timestamp: new Date(),
            sender: 'user'
          },
          {
            id: '2',
            type: 'rcs',
            content: '🚀 Great question! You could extend TwiliTransit with features like real-time GPS tracking, payment integration, multi-language support, or AI-powered route optimization!',
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              quickReplies: ['GPS Tracking', 'Payments', 'Multi-language', 'AI Routes', 'API Integrations']
            }
          }
        ];
      }
      
      // Step 4: Webhook Handler - Check BEFORE default case
      if (title === 'Build Step 4: Build the Webhook Handler' || titleLower.includes('webhook') || titleLower.includes('step 4') || titleLower.includes('build step 4') || titleLower.includes('build the webhook')) {
        console.log('🎯 STEP 4 WEBHOOK CONDITION MATCHED! Title:', title);
        return [
          {
            id: '1',
            type: 'text',
            content: 'Ready to test webhooks!',
            timestamp: new Date(),
            sender: 'user'
          },
          {
            id: '2',
            type: 'text',  
            content: '🚀 First, run the webhook handler code in the editor above. Then type any message here to see how incoming messages are processed!',
            timestamp: new Date(),
            sender: 'bot'
          }
        ];
      }
      
      return [
        {
          id: '1',
          type: 'text',
          content: `Ready for step ${stepNumber}`,
          timestamp: new Date(), 
          sender: 'user'
        },
        {
          id: '2',
          type: 'text',
          content: `Ready to code! 🚀 Click "Load Template Code" in the editor above, then hit "Run Code" to execute. You'll see the results appear right here in this virtual phone!`,
          timestamp: new Date(),
          sender: 'bot'
        }
      ];
    }
    
    if (titleLower.includes('content template')) {
      return [
        {
          id: '1',
          type: 'text',
          content: 'Testing message templates',
          timestamp: new Date(),
          sender: 'user'
        },
        {
          id: '2',
          type: 'carousel',
          content: 'Let\'s create rich message templates! 🎨',
          timestamp: new Date(),
          sender: 'bot',
          metadata: {
            cards: [
              {
                title: 'Trip Planning',
                description: 'Route selection templates',
                actions: [{ label: 'Create', action: 'create_trip' }]
              },
              {
                title: 'Boarding Info', 
                description: 'Arrival notifications',
                actions: [{ label: 'Create', action: 'create_boarding' }]
              }
            ]
          }
        }
      ];
    }

    // Special handling for "What you'll learn" section
    if (titleLower.includes('what you\'ll learn') || titleLower.includes('what youll learn')) {
      return [
        {
          id: '1',
          type: 'text',
          content: 'What will I learn?',
          timestamp: new Date(),
          sender: 'user'
        },
        {
          id: '2',
          type: 'text',
          content: 'Great question! 📚 This workshop will teach you to build rich messaging experiences with Twilio RCS, content templates, and interactive conversations!',
          timestamp: new Date(),
          sender: 'bot'
        }
      ];
    }

    // Special handling for "The journey we'll build" section
    if (titleLower.includes('journey we\'ll build') || titleLower.includes('journey well build') || titleLower.includes('journey we will build')) {
      return [
        {
          id: '1',
          type: 'text',
          content: 'What will we build?',
          timestamp: new Date(),
          sender: 'user'
        },
        {
          id: '2',
          type: 'text',
          content: '🚌🚢🚊 We\'ll build TwiliTransit! In fictional Owl Harbour, Alex travels from TwiliTown to Signal City Market using an integrated multi-modal transit system. Our app guides Alex through Bus → Ferry → Metro with rich, contextual messaging at each step.',
          timestamp: new Date(),
          sender: 'bot'
        }
      ];
    }

    // Default phone preview for other content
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
        type: 'text',
        content: description || `Let's work on ${title.toLowerCase()}`,
        timestamp: new Date(),
        sender: 'bot'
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
    console.log('🎯 Creating dynamic workshop steps from GitHub content');
    
    // Parse ALL level-2 sections dynamically from GitHub content
    return this.parseDynamicSections(content, frontmatter);
  }
  
  private static parseDynamicSections(content: string, frontmatter: any): WorkshopStep[] {
    console.log('🔄 Parsing dynamic sections from GitHub content');

    // Find all headings (## and ###) to understand the full structure
    const allHeadings: Array<{ level: number; title: string; index: number }> = [];

    // Find ## headings
    const h2Regex = /^## (.+)$/gm;
    let match;
    while ((match = h2Regex.exec(content)) !== null) {
      allHeadings.push({
        level: 2,
        title: match[1].trim(),
        index: match.index
      });
    }

    // Find ### headings
    const h3Regex = /^### (.+)$/gm;
    while ((match = h3Regex.exec(content)) !== null) {
      allHeadings.push({
        level: 3,
        title: match[1].trim(),
        index: match.index
      });
    }

    // Sort by index to maintain document order
    allHeadings.sort((a, b) => a.index - b.index);

    console.log('🔄 Found headings:', allHeadings.map(h => `${'#'.repeat(h.level)} ${h.title}`));

    const workshopSteps: WorkshopStep[] = [];

    // Process headings to create logical sections
    for (let i = 0; i < allHeadings.length; i++) {
      const heading = allHeadings[i];
      const nextHeading = allHeadings[i + 1];

      // Extract content from current heading to next heading (or end of document)
      const startIndex = heading.index;
      const endIndex = nextHeading ? nextHeading.index : content.length;
      const fullSectionContent = content.substring(startIndex, endIndex);

      // Remove the heading from content (everything after the first line)
      const sectionLines = fullSectionContent.split('\n');
      const sectionContent = sectionLines.slice(1).join('\n').trim();

      // Determine if this should be a workshop step
      let shouldCreateStep = true;

      // For level 2 headings, check if they have level 3 subsections
      if (heading.level === 2) {
        // Check if the next heading is a level 3 under this level 2
        const hasSubsections = nextHeading && nextHeading.level === 3;

        if (hasSubsections) {
          // For sections with subsections, check if they need special handling
          if (heading.title === 'Build') {
            // For Build section, we need to get the entire content including all subsections
            // Find the next level 2 heading to get the full Build section content
            let buildEndIndex = content.length;
            for (let j = i + 1; j < allHeadings.length; j++) {
              if (allHeadings[j].level === 2) {
                buildEndIndex = allHeadings[j].index;
                break;
              }
            }

            // Extract the full Build section content (from ## Build to next ## section)
            const fullBuildContent = content.substring(heading.index, buildEndIndex);
            const buildLines = fullBuildContent.split('\n');
            const buildSectionContent = buildLines.slice(1).join('\n').trim();

            // Handle Build section with numbered subsections
            const buildSteps = this.parseBuildSubsections(buildSectionContent);
            workshopSteps.push(...buildSteps);
            console.log(`🔄 Split Build section into ${buildSteps.length} subsections`);

            // Skip to after all the build subsections
            let skipCount = 0;
            for (let j = i + 1; j < allHeadings.length && allHeadings[j].level === 3; j++) {
              skipCount++;
            }
            i += skipCount;
            shouldCreateStep = false;
          } else {
            // For other sections with subsections (like Workshop overview),
            // don't create a step for the parent, let the subsections become steps
            shouldCreateStep = false;
          }
        }
      }

      if (shouldCreateStep) {
        // Create workshop step from this heading
        const step = this.createStepFromSection(heading.title, sectionContent, workshopSteps.length);
        workshopSteps.push(step);
        console.log(`🔄 Created step ${workshopSteps.length}: "${step.title}" (${sectionContent.length} chars)`);
      }
    }

    console.log('🔄 Dynamic parsing complete:', workshopSteps.length, 'steps created');
    return workshopSteps;
  }
  
  private static createStepFromSection(title: string, sectionContent: string, index: number): WorkshopStep {
    // Generate a clean ID from the title
    const id = this.generateSlug(title);
    
    // Extract description and process content consistently for all sections
    const rawDescription = this.extractRawDescription(sectionContent, title);
    const finalContent = this.removeDescriptionFromContent(sectionContent, rawDescription);
    const description = this.processDescriptionMarkdown(rawDescription);
    
    // Extract code snippets
    const codeBlocks = this.extractCodeBlocks(sectionContent);
    let mainCodeSnippet = codeBlocks.find(block =>
      ['javascript', 'js', 'typescript', 'ts', 'jsx', 'tsx'].includes(block.language?.toLowerCase() || '')
    ) || codeBlocks.find(block =>
      ['bash', 'shell', 'sh'].includes(block.language?.toLowerCase() || '')
    ) || codeBlocks[0]; // fallback to first code block

    // Check for template code from configuration first
    const templateConfig = getTemplateCodeByStepId(id);
    if (templateConfig) {
      // Skip Build Step 1 RCS setup since it requires manual console configuration
      if (id !== 'build-step-1-set-up-rcs-sender-and-messaging-service') {
        mainCodeSnippet = {
          language: templateConfig.language,
          code: templateConfig.code
        };
      }
    }
    // Fallback: Ensure all build steps have code editors, even if no template or code block is found
    else if (title.toLowerCase().includes('build step') || title.toLowerCase().includes('scene')) {
      // Skip Build Step 1 RCS setup since it requires manual console configuration
      if (id !== 'build-step-1-set-up-rcs-sender-and-messaging-service') {
        // Provide a default code snippet for build steps without explicit code
        mainCodeSnippet = {
          language: 'javascript',
          code: `// ${title}
// Add your code here and click "Run Code" to test it

console.log('Starting ${title}...');

// Example: Basic Twilio setup
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = require('twilio')(accountSid, authToken);

// Add your implementation here
console.log('Implementation complete!');`
        };
      }
    }
    
    // Extract prerequisites if this is a prerequisites section
    let prerequisites: string[] | undefined = undefined;
    if (title.toLowerCase().includes('prerequisite') || title.toLowerCase().includes('requirement')) {
      prerequisites = this.extractAllListItems(sectionContent);
    }
    
    // Extract resources/links
    const resources = this.extractLinks(sectionContent).map(link => ({
      ...link,
      type: 'external' as const
    }));
    
    // Estimate time based on content
    const estimatedTime = this.estimateTime(sectionContent, title);
    
    // Generate phone preview
    const phonePreview = this.generatePhonePreview(title, description);
    
    return {
      id,
      title,
      description,
      content: this.processMarkdownLinks(finalContent),
      estimatedTime,
      phonePreview,
      ...(mainCodeSnippet?.code && { codeSnippet: mainCodeSnippet.code }),
      ...(prerequisites && prerequisites.length > 0 && { prerequisites }),
      ...(resources.length > 0 && { resources })
    };
  }
  
  private static extractRawDescription(content: string, title: string): string {
    const lines = content.split('\n');
    
    // Look for first substantial paragraph
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Skip empty lines, headings, lists, code blocks, and short lines
      if (trimmed && 
          !trimmed.startsWith('#') && 
          !trimmed.startsWith('- ') && 
          !trimmed.startsWith('* ') && 
          !trimmed.match(/^\d+\./) &&
          !trimmed.startsWith('>') &&
          !trimmed.startsWith('```') &&
          trimmed.length > 30) {
        // Return raw description (no markdown processing yet)
        return trimmed;
      }
    }
    
    // Fallback description based on title
    return `Learn about ${title.toLowerCase()}`;
  }
  
  private static processDescriptionMarkdown(text: string): string {
    // Process basic markdown formatting for descriptions
    return text
      // Bold: **text** -> <strong>text</strong>
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Italic: *text* -> <em>text</em>
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Inline code: `code` -> <code>code</code>
      .replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-red-600 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
      // Basic links: [text](url) -> <a href="url">text</a>
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline">$1</a>');
  }
  
  private static estimateTime(content: string, title: string): number {
    // Check for explicit time mentions
    const timeMatch = content.match(/(?:time|duration|estimate|takes?)[:\s]*([\d]+)\s*(?:min|minutes?|hrs?|hours?)/i);
    if (timeMatch) {
      let time = parseInt(timeMatch[1]);
      if (content.match(/(?:hrs?|hours?)/i)) {
        time = time * 60;
      }
      return time;
    }
    
    // Estimate based on content characteristics
    const wordCount = content.split(/\s+/).length;
    const hasCode = content.includes('```');
    const hasLists = content.includes('- ') || content.includes('* ');
    
    let estimatedTime = 5; // base time
    
    if (wordCount > 100) estimatedTime += 5;
    if (wordCount > 300) estimatedTime += 5;
    if (wordCount > 600) estimatedTime += 10;
    if (hasCode) estimatedTime += 10;
    if (hasLists) estimatedTime += 5;
    
    // Special cases based on title
    if (title.toLowerCase().includes('overview')) estimatedTime = Math.max(estimatedTime, 10);
    if (title.toLowerCase().includes('prerequisite')) estimatedTime = Math.max(estimatedTime, 15);
    if (title.toLowerCase().includes('build')) estimatedTime = Math.max(estimatedTime, 20);
    if (title.toLowerCase().includes('testing')) estimatedTime = Math.max(estimatedTime, 15);
    
    return estimatedTime;
  }
  
  private static parseBuildSubsections(buildContent: string): WorkshopStep[] {
    console.log('🏗️ Parsing Build subsections');
    
    // Find all ### subsections - both numbered (### 2.) and Step format (### Step 4:)
    const numberedRegex = /^### (\d+)\.\s*(.+?)$/gm;
    const stepRegex = /^### Step (\d+):\s*(.+?)$/gm;
    const subsections: Array<{ number: number; title: string; index: number }> = [];
    
    // Find numbered format (### 2., ### 3., etc.)
    let match;
    while ((match = numberedRegex.exec(buildContent)) !== null) {
      subsections.push({
        number: parseInt(match[1]),
        title: match[2].trim(),
        index: match.index
      });
    }
    
    // Find Step format (### Step 4:, ### Step 5:, etc.)
    while ((match = stepRegex.exec(buildContent)) !== null) {
      subsections.push({
        number: parseInt(match[1]),
        title: match[2].trim(),
        index: match.index
      });
    }
    
    // Sort by index to maintain document order
    subsections.sort((a, b) => a.index - b.index);
    
    console.log('🏗️ Found Build subsections:', subsections.map(s => `${s.number}. ${s.title}`));
    
    if (subsections.length === 0) {
      // If no numbered subsections found, return the whole Build as one step
      return [this.createStepFromSection('Build', buildContent, 0)];
    }
    
    const buildSteps: WorkshopStep[] = [];
    
    // Process each subsection
    for (let i = 0; i < subsections.length; i++) {
      const subsection = subsections[i];
      const nextSubsection = subsections[i + 1];
      
      // Extract content from current subsection to next subsection (or end of build content)
      const startIndex = subsection.index;
      const endIndex = nextSubsection ? nextSubsection.index : buildContent.length;
      const fullSubsectionContent = buildContent.substring(startIndex, endIndex);
      
      // Remove the subsection heading from content (everything after the first line)
      const subsectionLines = fullSubsectionContent.split('\n');
      const subsectionContent = subsectionLines.slice(1).join('\n').trim();
      
      // Create title with step number
      const stepTitle = `Build Step ${subsection.number}: ${subsection.title}`;
      
      // Special handling for Build Step 3 - split by scenes
      if (subsection.number === 3 && subsection.title.includes('Content Templates')) {
        const sceneSteps = this.parseContentTemplateScenes(subsectionContent, subsection.number);
        buildSteps.push(...sceneSteps);
        console.log(`🏗️ Split Build Step 3 into ${sceneSteps.length} scene steps`);
      } else {
        // Create workshop step from this subsection normally
        const step = this.createStepFromSection(stepTitle, subsectionContent, buildSteps.length);
        buildSteps.push(step);
        console.log(`🏗️ Created Build step ${subsection.number}: "${stepTitle}" (${subsectionContent.length} chars)`);
      }
    }
    
    return buildSteps;
  }
  
  private static parseContentTemplateScenes(contentTemplateContent: string, stepNumber: number): WorkshopStep[] {
    console.log('🎬 Parsing Content Template scenes');
    
    // Find all #### Scene subsections (#### Scene 1: Trip Planning Template, etc.)
    const sceneRegex = /^#### Scene (\d+):\s*(.+?)$/gm;
    const scenes: Array<{ 
      sceneNumber: number; 
      title: string; 
      index: number 
    }> = [];
    let match;
    
    while ((match = sceneRegex.exec(contentTemplateContent)) !== null) {
      scenes.push({
        sceneNumber: parseInt(match[1]),
        title: match[2].trim(),
        index: match.index
      });
    }
    
    console.log('🎬 Found scenes:', scenes.map(s => `Scene ${s.sceneNumber}: ${s.title}`));
    
    if (scenes.length === 0) {
      // If no scenes found, return the whole content as one step
      return [this.createStepFromSection(`Build Step ${stepNumber}: Create Content Templates`, contentTemplateContent, 0)];
    }
    
    const sceneSteps: WorkshopStep[] = [];
    
    // Add intro content before first scene as overview step
    const firstSceneIndex = scenes[0].index;
    const introContent = contentTemplateContent.substring(0, firstSceneIndex).trim();
    
    if (introContent.length > 50) {
      const overviewStep = this.createStepFromSection(
        `Build Step ${stepNumber}: Content Templates Overview`, 
        introContent, 
        0
      );
      sceneSteps.push(overviewStep);
      console.log(`🎬 Created overview step: "Content Templates Overview" (${introContent.length} chars)`);
    }
    
    // Process each scene
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const nextScene = scenes[i + 1];
      
      // Extract content from current scene to next scene (or end of content)
      const startIndex = scene.index;
      const endIndex = nextScene ? nextScene.index : contentTemplateContent.length;
      const fullSceneContent = contentTemplateContent.substring(startIndex, endIndex);
      
      // Remove the scene heading from content (everything after the first line)
      const sceneLines = fullSceneContent.split('\n');
      const sceneContent = sceneLines.slice(1).join('\n').trim();
      
      // Create title with scene number
      const sceneTitle = `Build Step ${stepNumber}.${scene.sceneNumber}: ${scene.title}`;
      
      // Create workshop step from this scene
      const step = this.createStepFromSection(sceneTitle, sceneContent, sceneSteps.length);
      sceneSteps.push(step);
      
      console.log(`🎬 Created scene ${scene.sceneNumber}: "${sceneTitle}" (${sceneContent.length} chars)`);
    }
    
    return sceneSteps;
  }
  
  private static removeDescriptionFromContent(content: string, description: string): string {
    if (!description || description.length < 30) {
      return content;
    }
    
    // Find the description line in the content and remove it
    const lines = content.split('\n');
    const filteredLines: string[] = [];
    let descriptionRemoved = false;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // If this line matches our description and we haven't removed it yet
      if (!descriptionRemoved && trimmed === description) {
        descriptionRemoved = true;
        continue; // Skip this line
      }
      
      filteredLines.push(line);
    }
    
    return filteredLines.join('\n').trim();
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