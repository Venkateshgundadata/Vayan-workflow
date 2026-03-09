import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { generateServiceAgreement, generateWorkInstruction, generateTimeStudySheet } from "@/lib/documentGenerator";

export async function GET(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const { id: projectId } = await props.params;
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type");

        console.log(`Fetching document for project ${projectId} (type: ${type})`);

        const project = await prisma.project.findUnique({
            where: { id: projectId },
        });

        if (!project) {
            return new NextResponse("Project not found", { status: 404 });
        }

        let pdfBytes: Uint8Array;
        let filename: string;

        switch (type) {
            case "work-instruction":
                pdfBytes = await generateWorkInstruction(project);
                filename = `Work_Instruction_${projectId.substring(0, 8)}.pdf`;
                break;
            case "service-agreement":
                pdfBytes = await generateServiceAgreement(project);
                filename = `Service_Agreement_${projectId.substring(0, 8)}.pdf`;
                break;
            case "time-study":
                pdfBytes = await generateTimeStudySheet(project);
                filename = `Time_Study_${projectId.substring(0, 8)}.pdf`;
                break;
            default:
                return new NextResponse("Invalid document type", { status: 400 });
        }

        return new NextResponse(Buffer.from(pdfBytes), {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `inline; filename="${filename}"`,
            },
        });
    } catch (error: any) {
        console.error("Error generating document:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
