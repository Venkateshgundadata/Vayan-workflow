import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { sendReminderEmail } from "@/lib/emailService";

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    try {
        // Basic security: require a secret token.
        const authHeader = req.headers.get('authorization');
        if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // Find all projects that are 'New' or 'Pending Approval' created > 24 hours ago.
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const pendingProjects = await prisma.project.findMany({
            where: {
                status: { in: ['New', 'Pending Approval'] },
                createdAt: { lt: yesterday }
            }
        });

        if (pendingProjects.length === 0) {
            return NextResponse.json({ success: true, message: "No pending projects found needing reminders." });
        }

        const reminderUrls = [];

        for (const project of pendingProjects) {
            // Send reminder
            const url = await sendReminderEmail(project);
            reminderUrls.push({ projectId: project.id, url });
        }

        return NextResponse.json({ success: true, reminderUrls });

    } catch (error: any) {
        console.error("Cron Reminder Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
