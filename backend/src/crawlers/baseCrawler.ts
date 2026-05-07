import { Browser, Page } from 'playwright';

export abstract class BaseCrawler {
  protected browser: Browser;
  protected page: Page | null = null;
  protected cookies: string[] = [];
  protected userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  protected isRunning = false;
  protected progressCallback?: (progress: number, message: string) => void;

  constructor(browser: Browser) {
    this.browser = browser;
  }

  setProgressCallback(callback: (progress: number, message: string) => void) {
    this.progressCallback = callback;
  }

  protected async delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected async randomDelay(min: number, max: number) {
    const delay = Math.random() * (max - min) + min;
    await this.delay(delay);
  }

  protected notifyProgress(progress: number, message: string) {
    if (this.progressCallback) {
      this.progressCallback(progress, message);
    }
  }

  protected async simulateHumanBehavior() {
    await this.randomDelay(2000, 5000);
    
    if (this.page) {
      await this.page.mouse.move(
        Math.random() * 800 + 100,
        Math.random() * 600 + 100
      );
      
      if (Math.random() > 0.5) {
        await this.page.mouse.wheel(0, Math.random() * 200 - 100);
      }
      
      if (Math.random() > 0.7) {
        await this.page.keyboard.press('PageDown');
      }
    }
  }

  async initPage() {
    this.page = await this.browser.newPage({
      userAgent: this.userAgent,
      viewport: { width: 1920, height: 1080 },
      locale: 'zh-CN',
      timezoneId: 'Asia/Shanghai'
    });

    await this.page.setExtraHTTPHeaders({
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Cache-Control': 'max-age=0',
      'Connection': 'keep-alive',
      'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
      'Sec-Ch-Ua-Mobile': '?0',
      'Sec-Ch-Ua-Platform': '"Windows"',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      'Upgrade-Insecure-Requests': '1'
    });

    await this.page.evaluate(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
      Object.defineProperty(navigator, 'plugins', {
        get: () => [1, 2, 3, 4, 5],
      });
      Object.defineProperty(navigator, 'languages', {
        get: () => ['zh-CN', 'zh', 'en'],
      });
    });

    if (this.cookies.length > 0) {
      for (const cookie of this.cookies) {
        const [name, value] = cookie.split('=');
        await this.page.context().addCookies([{
          name: name.trim(),
          value: value.trim(),
          domain: this.getDomain(),
          path: '/'
        }]);
      }
    }

    return this.page;
  }

  abstract getDomain(): string;
  abstract login(): Promise<void>;
  abstract search(keyword: string, city: string, options?: { [key: string]: any }): Promise<{ [key: string]: any }[]>;
  abstract getJobDetail(url: string): Promise<{ [key: string]: any }>;
  abstract sendMessage(jobUrl: string, resumeId: number, greeting: string): Promise<boolean>;

  async close() {
    if (this.page) {
      await this.page.close();
    }
    this.isRunning = false;
  }

  setCookies(cookies: string[]) {
    this.cookies = cookies;
  }

  stop() {
    this.isRunning = false;
  }

  isActive() {
    return this.isRunning;
  }
}