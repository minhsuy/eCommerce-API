import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { envConfig } from '../config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class EmailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(envConfig.RESEND_API_KEY);
  }

  async sendOtp(payload: { email: string; subject: string; code: string }) {
    const templatePath = path.join(
      process.cwd(),
      'src/shared/email-templates/sendOtp.html',
    );

    const template = fs.readFileSync(templatePath, 'utf-8');

    const html = template
      .replace('{{OTP_CODE}}', payload.code)
      .replace('{{SUBJECT}}', payload.subject);

    return await this.resend.emails.send({
      from: 'Acme <onboarding@resend.dev>',
      to: [payload.email],
      subject: payload.subject,
      html,
    });
  }
}
