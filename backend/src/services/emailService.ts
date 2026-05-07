import nodemailer, { Transporter } from 'nodemailer';
import { Attachment } from 'nodemailer/lib/mailer';

class EmailService {
  private transporter: Transporter | null = null;
  private fromEmail: string = '';

  async init(config: {
    service: string;
    host?: string;
    port?: number;
    secure?: boolean;
    auth: {
      user: string;
      pass: string;
    };
  }) {
    this.fromEmail = config.auth.user;
    this.transporter = nodemailer.createTransport({
      service: config.service,
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.auth
    });
  }

  async sendResume(
    toEmail: string,
    subject: string,
    body: string,
    resumeAttachment: { filename: string; content: Buffer }
  ): Promise<boolean> {
    if (!this.transporter) {
      throw new Error('邮件服务未初始化');
    }

    try {
      const attachments: Attachment[] = [
        {
          filename: resumeAttachment.filename,
          content: resumeAttachment.content,
          contentType: 'application/pdf'
        }
      ];

      const info = await this.transporter.sendMail({
        from: `"求职者" <${this.fromEmail}>`,
        to: toEmail,
        subject: subject,
        text: body,
        html: `<p>${body}</p>`,
        attachments: attachments
      });

      console.log('邮件发送成功:', info.messageId);
      return true;
    } catch (error) {
      console.error('邮件发送失败:', error);
      return false;
    }
  }

  async verifyConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      return true;
    } catch {
      return false;
    }
  }
}

export const emailService = new EmailService();
