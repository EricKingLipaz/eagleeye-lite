import emailjs from '@emailjs/browser';

// EmailJS Configuration
// User needs to set these up at https://www.emailjs.com/
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID'; // Replace with actual service ID
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID'; // Replace with actual template ID
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY'; // Replace with actual public key

export interface EmailParams {
    to_email: string;
    subject: string;
    message: string;
    attachment_name?: string;
    attachment_data?: string; // Base64 encoded PDF
}

export const sendReportEmail = async (params: EmailParams): Promise<boolean> => {
    try {
        // Initialize EmailJS
        emailjs.init(EMAILJS_PUBLIC_KEY);

        const templateParams = {
            to_email: params.to_email,
            subject: params.subject,
            message: params.message,
            report_date: new Date().toLocaleDateString(),
            // Note: EmailJS has limitations with attachments.
            // For large PDFs, consider uploading to a temporary storage first.
        };

        const response = await emailjs.send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            templateParams
        );

        console.log('Email sent successfully:', response);
        return response.status === 200;
    } catch (error) {
        console.error('Failed to send email:', error);
        return false;
    }
};

// Alternative: Open default email client with pre-filled content
export const openEmailClient = (recipient: string, subject: string, body: string) => {
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl, '_blank');
};
