import { Browser, Page } from 'playwright';

export interface CompanyJob {
  title: string;
  company: string;
  location: string;
  email: string;
  url: string;
  description: string;
  requirements: string;
  jd: string;
}

export class CompanyCrawler {
  private browser: Browser;
  private page: Page | null = null;
  private userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

  constructor(browser: Browser) {
    this.browser = browser;
  }

  async initPage() {
    this.page = await this.browser.newPage({
      userAgent: this.userAgent,
      viewport: { width: 1920, height: 1080 }
    });

    await this.page.setExtraHTTPHeaders({
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9',
      'Connection': 'keep-alive'
    });

    return this.page;
  }

  async crawlCompanyJobs(companyUrls: string[]): Promise<CompanyJob[]> {
    if (!this.page) {
      await this.initPage();
    }

    if (!this.page) return [];

    const allJobs: CompanyJob[] = [];

    for (const url of companyUrls) {
      try {
        await this.page.goto(url);
        await this.delay(2000);

        const pageEmail = await this.extractEmailFromPage();
        const jobs = await this.extractJobsFromPage(url, pageEmail);
        allJobs.push(...jobs);

        await this.randomDelay(1000, 3000);
      } catch (error) {
        console.error(`爬取 ${url} 失败:`, error);
      }
    }

    return allJobs;
  }

  private async extractJobsFromPage(url: string, pageEmail: string): Promise<CompanyJob[]> {
    if (!this.page) return [];

    return await this.page.evaluate(({ url: currentUrl, pageEmail }) => {
      const jobs: CompanyJob[] = [];
      
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
      const validDomains = ['.com', '.cn', '.net', '.org', '.io', '.co'];
      const invalidKeywords = ['example', 'test', 'demo', 'sample'];

      const extractEmailFromText = (text: string | null): string => {
        if (!text) return '';
        const matches = text.match(emailRegex);
        if (matches) {
          for (const match of matches) {
            const lowerMatch = match.toLowerCase();
            if (validDomains.some(d => lowerMatch.includes(d))) {
              if (!invalidKeywords.some(k => lowerMatch.includes(k))) {
                return match.trim();
              }
            }
          }
        }
        return '';
      };

      const jobSelectors = [
        '.job-item', '.job-listing', '.career-item', '.recruitment-item',
        '.job-post', '.vacancy', '.position', '.opening',
        '.job-list li', '.careers-list li', '.recruitment-list li',
        '[data-job-id]', '.list-item', '.posting'
      ];

      for (const selector of jobSelectors) {
        const items = document.querySelectorAll(selector);
        if (items.length > 0) {
          items.forEach((item: any) => {
            const title = item.querySelector('h3, h2, .job-title, .title, [data-title]')?.textContent || 
                         item.querySelector('h3, h2, .job-title, .title, [data-title]')?.getAttribute('data-title') || '';
            const company = document.querySelector('title')?.textContent?.split('-')[0] || 
                           document.querySelector('.company-name')?.textContent || '';
            const location = item.querySelector('.location, .city, .job-location, .work-location')?.textContent || '';
            
            const itemEmail = extractEmailFromText(item.textContent);
            const email = itemEmail || pageEmail || extractEmailFromText(document.body.textContent);
            
            let jobUrl = item.querySelector('a')?.getAttribute('href') || currentUrl;
            if (!jobUrl.startsWith('http')) {
              jobUrl = new URL(jobUrl, currentUrl).href;
            }

            const description = item.querySelector('.description, .desc, .job-desc, .job-description')?.textContent || 
                               item.querySelector('p')?.textContent || '';
            const requirements = item.querySelector('.requirements, .req, .qualifications, .qualification')?.textContent || '';
            
            const jdElement = item.querySelector('.jd-content, .job-detail, .full-description');
            const fullJD = jdElement?.textContent || `${description}\n\n${requirements}`;

            if (title.trim()) {
              jobs.push({
                title: title.trim(),
                company: company.trim(),
                location: location.trim(),
                email: email,
                url: jobUrl,
                description: description.trim(),
                requirements: requirements.trim(),
                jd: fullJD.trim()
              });
            }
          });
          break;
        }
      }

      return jobs;
    }, { url, pageEmail });
  }

  private extractEmail(text: string | null): string {
    if (!text) return '';
    
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
    const matches = text.match(emailRegex);
    
    if (matches) {
      const validDomains = ['.com', '.cn', '.net', '.org', '.io', '.co', '.tech', '.info'];
      const invalidKeywords = ['example', 'test', 'demo', 'sample', '@example', '@test', '@localhost'];
      
      for (const match of matches) {
        const lowerMatch = match.toLowerCase();
        
        if (validDomains.some(domain => lowerMatch.includes(domain))) {
          if (!invalidKeywords.some(keyword => lowerMatch.includes(keyword))) {
            return match.trim();
          }
        }
      }
    }
    
    return '';
  }

  private async extractEmailFromPage(): Promise<string> {
    if (!this.page) return '';
    
    return await this.page.evaluate(() => {
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
      const validDomains = ['.com', '.cn', '.net', '.org', '.io', '.co'];
      const invalidKeywords = ['example', 'test', 'demo', 'sample', '@example', '@test'];
      
      const contactLinks = document.querySelectorAll('a[href^="mailto:"]');
      for (const link of contactLinks) {
        const href = link.getAttribute('href') || '';
        const email = href.replace('mailto:', '').trim();
        if (email && validDomains.some(d => email.toLowerCase().includes(d))) {
          if (!invalidKeywords.some(k => email.toLowerCase().includes(k))) {
            return email;
          }
        }
      }
      
      const textContent = document.body.textContent || '';
      const matches = textContent.match(emailRegex);
      if (matches) {
        for (const match of matches) {
          const lowerMatch = match.toLowerCase();
          if (validDomains.some(d => lowerMatch.includes(d))) {
            if (!invalidKeywords.some(k => lowerMatch.includes(k))) {
              return match.trim();
            }
          }
        }
      }
      
      return '';
    });
  }

  async close() {
    if (this.page) {
      await this.page.close();
      this.page = null;
    }
  }

  private async delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async randomDelay(min: number, max: number) {
    const delay = Math.random() * (max - min) + min;
    await this.delay(delay);
  }
}
