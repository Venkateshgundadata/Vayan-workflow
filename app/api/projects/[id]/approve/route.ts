import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: projectId } = await params;

    const project = await prisma.project.update({
      where: { id: projectId },
      data: {
        status: "Sorting Started"
      }
    });

    // In a real application, you might redirect them to the dashboard or a success page.
    return new NextResponse(`
      <html>
        <head><title>Project Approved</title></head>
        <body style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h1 style="color: #4CAF50;">Project Approved Successfully!</h1>
          <p>The project <b>${project.supplierName}</b> (ID: ${project.id}) has been updated to <i>Sorting Started</i>.</p>
          <a href="/" style="display: inline-block; margin-top: 20px; padding: 10px 20px; background: #007bff; color: #fff; text-decoration: none; border-radius: 5px;">Go to Dashboard</a>
        </body>
      </html>
    `, {
      headers: { 'Content-Type': 'text/html' }
    });

  } catch (error: any) {
    console.error("Error approving project:", error);
    return new NextResponse(`
      <html>
        <head><title>Error</title></head>
        <body style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h1 style="color: #f44336;">Error Approving Project</h1>
          <p>Please contact support or try again.</p>
        </body>
      </html>
    `, {
      status: 500,
      headers: { 'Content-Type': 'text/html' }
    });
  }
}
