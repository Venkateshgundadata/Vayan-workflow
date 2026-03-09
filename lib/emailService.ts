import nodemailer from 'nodemailer';
import { Project } from '@prisma/client';

let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
    if (transporter) return transporter;

    // Generate test SMTP service account from ethereal.email
    // Only needed if you don't have a real mail account for testing
    const testAccount = await nodemailer.createTestAccount();

    transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: testAccount.user, // generated ethereal user
            pass: testAccount.pass, // generated ethereal password
        },
    });

    return transporter;
}

export async function sendInitialEmails(
    project: Project,
    workInstructionPdf: Uint8Array,
    serviceAgreementPdf: Uint8Array,
    timeStudyPdf: Uint8Array
) {
    const mailer = await getTransporter();

    // 1. Send Service Agreement to Supplier
    const supplierMailOptions = {
        from: '"Vayan Group Automation" <noreply@vayangroup.com>',
        to: project.contactEmail || 'supplier@example.com',
        subject: `Service Agreement for Project ${project.id.substring(0, 8)}`,
        text: `Hello ${project.contactPerson},\n\nPlease find attached the Service Agreement for your latest sorting project.\n\nBest,\nVayan Group`,
        attachments: [
            {
                filename: 'Service_Agreement.pdf',
                content: Buffer.from(serviceAgreementPdf),
            }
        ]
    };

    const supplierInfo = await mailer.sendMail(supplierMailOptions);
    console.log("Supplier Email sent! Preview URL: %s", nodemailer.getTestMessageUrl(supplierInfo));

    // 2. Send Work Instruction to GM QE
    // Usually, there's a link to approve the project.
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const approvalLink = `${appUrl}/api/projects/${project.id}/approve`;

    const qeMailOptions = {
        from: '"Vayan Group Automation" <noreply@vayangroup.com>',
        to: project.qaEngineerEmail || 'qe@gm.com',
        subject: `Approval Required: Work Instruction for ${project.supplierName}`,
        text: `Hello ${project.qaEngineerName},\n\nA new sorting project has been created for ${project.supplierName}. Please review the attached Work Instruction and Time Study Sheet.\n\nTo approve this project, click here: ${approvalLink}\n\nBest,\nVayan Group`,
        attachments: [
            {
                filename: 'Work_Instruction.pdf',
                content: Buffer.from(workInstructionPdf),
            },
            {
                filename: 'Time_Study_Sheet.pdf',
                content: Buffer.from(timeStudyPdf),
            }
        ]
    };

    const qeInfo = await mailer.sendMail(qeMailOptions);
    console.log("QE Email sent! Preview URL: %s", nodemailer.getTestMessageUrl(qeInfo));

    return {
        supplierPreviewUrl: nodemailer.getTestMessageUrl(supplierInfo),
        qePreviewUrl: nodemailer.getTestMessageUrl(qeInfo)
    }
}

export async function sendReminderEmail(project: Project) {
    const mailer = await getTransporter();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const reminderOptions = {
        from: '"Vayan System" <noreply@vayangroup.com>',
        to: [project.qaEngineerEmail || 'qe@gm.com', 'internal@vayangroup.com'].join(','),
        subject: `URGENT: Project ${project.id.substring(0, 8)} Pending Approval > 24 Hours`,
        text: `Hello,\n\nThis is an automated reminder that the project for ${project.supplierName} is still pending approval.\nPlease review and approve at your earliest convenience: ${appUrl}/api/projects/${project.id}/approve\n\nBest,\nVayan System`,
    };

    const info = await mailer.sendMail(reminderOptions);
    console.log("Reminder Email sent! Preview URL: %s", nodemailer.getTestMessageUrl(info));
    return nodemailer.getTestMessageUrl(info);
}
