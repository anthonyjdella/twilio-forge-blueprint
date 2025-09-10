import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

// Only initialize Twilio client if all environment variables are present
export const twilioClient = (accountSid && authToken) ? twilio(accountSid, authToken) : null;

// Check if Twilio is configured
export const isTwilioConfigured = !!(accountSid && authToken && verifyServiceSid);

export interface VerificationResult {
  success: boolean;
  message: string;
  status?: string;
}

export class TwilioAuthService {
  static async sendVerificationSMS(phoneNumber: string): Promise<VerificationResult> {
    if (!isTwilioConfigured || !twilioClient) {
      return {
        success: false,
        message: 'Twilio is not configured. Please add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_VERIFY_SERVICE_SID environment variables.'
      };
    }

    try {
      const verification = await twilioClient.verify.v2
        .services(verifyServiceSid!)
        .verifications
        .create({
          to: phoneNumber,
          channel: 'sms'
        });

      return {
        success: true,
        message: 'Verification SMS sent successfully',
        status: verification.status
      };
    } catch (error: any) {
      console.error('Twilio SMS verification error:', error);
      return {
        success: false,
        message: error.message || 'Failed to send verification SMS'
      };
    }
  }

  static async verifySMSCode(phoneNumber: string, code: string): Promise<VerificationResult> {
    if (!isTwilioConfigured || !twilioClient) {
      return {
        success: false,
        message: 'Twilio is not configured. Please add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_VERIFY_SERVICE_SID environment variables.'
      };
    }

    try {
      const verificationCheck = await twilioClient.verify.v2
        .services(verifyServiceSid!)
        .verificationChecks
        .create({
          to: phoneNumber,
          code: code
        });

      if (verificationCheck.status === 'approved') {
        return {
          success: true,
          message: 'Phone number verified successfully',
          status: verificationCheck.status
        };
      } else {
        return {
          success: false,
          message: 'Invalid verification code',
          status: verificationCheck.status
        };
      }
    } catch (error: any) {
      console.error('Twilio verification check error:', error);
      return {
        success: false,
        message: error.message || 'Failed to verify code'
      };
    }
  }
}