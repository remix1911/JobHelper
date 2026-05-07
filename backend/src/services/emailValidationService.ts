import dns from 'dns';

export class EmailValidationService {
  private validDomains = ['.com', '.cn', '.net', '.org', '.io', '.co', '.tech', '.info', '.edu', '.gov'];
  private invalidKeywords = ['example', 'test', 'demo', 'sample', '@example', '@test', '@localhost'];

  async validateEmail(email: string): Promise<{ valid: boolean; reason?: string; score: number }> {
    if (!email || typeof email !== 'string') {
      return { valid: false, reason: '邮箱为空或格式不正确', score: 0 };
    }

    email = email.trim().toLowerCase();

    if (!this.isValidFormat(email)) {
      return { valid: false, reason: '邮箱格式不正确', score: 0 };
    }

    if (this.containsInvalidKeywords(email)) {
      return { valid: false, reason: '邮箱包含无效关键词', score: 0 };
    }

    const domain = email.split('@')[1];
    
    if (!this.hasValidDomain(domain)) {
      return { valid: false, reason: '域名后缀无效', score: 20 };
    }

    const mxRecords = await this.resolveMX(domain);
    if (!mxRecords || mxRecords.length === 0) {
      return { valid: false, reason: '域名不存在MX记录', score: 30 };
    }

    const isCommonDomain = this.isCommonEmailDomain(domain);
    const score = isCommonDomain ? 90 : 70;

    return { 
      valid: true, 
      reason: '邮箱验证通过', 
      score 
    };
  }

  private isValidFormat(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }

  private containsInvalidKeywords(email: string): boolean {
    return this.invalidKeywords.some(keyword => email.includes(keyword));
  }

  private hasValidDomain(domain: string): boolean {
    return this.validDomains.some(domainSuffix => domain.endsWith(domainSuffix));
  }

  private async resolveMX(domain: string): Promise<dns.MxRecord[]> {
    return new Promise((resolve) => {
      dns.resolveMx(domain, (err, records) => {
        if (err || !records) {
          resolve([]);
        } else {
          resolve(records);
        }
      });
    });
  }

  private isCommonEmailDomain(domain: string): boolean {
    const commonDomains = [
      'gmail.com', 'qq.com', '163.com', '126.com', 'sina.com', 
      'sohu.com', 'hotmail.com', 'outlook.com', 'yahoo.com',
      'aliyun.com', 'dingtalk.com', 'weixin.qq.com'
    ];
    return commonDomains.includes(domain);
  }

  async batchValidate(emails: string[]): Promise<{ email: string; valid: boolean; reason?: string; score: number }[]> {
    const results = await Promise.all(
      emails.map(email => this.validateEmail(email))
    );
    return results.map((result, index) => ({
      email: emails[index],
      ...result
    }));
  }
}

export const emailValidationService = new EmailValidationService();