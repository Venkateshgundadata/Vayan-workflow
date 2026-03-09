import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { generateServiceAgreement, generateWorkInstruction, generateTimeStudySheet } from "@/lib/documentGenerator";
import { sendInitialEmails } from "@/lib/emailService";
import { extractSppsData } from "@/lib/sppsProcessor";

// Use the legacy build of pdfjs-dist for Node.js compatibility (avoids DOMMatrix error)
const pdfjs = require('pdfjs-dist/legacy/build/pdf.js');

export async function POST(req: Request) {
    try {
        console.log("--- SPPS Project Upload (pdfjs-dist legacy) ---");
        const formData = await req.formData();
        const file = formData.get('file');

        if (!file || !(file instanceof File)) {
            console.error("No file found in formData");
            return NextResponse.json({ success: false, error: "No file uploaded" }, { status: 400 });
        }

        console.log(`Processing file: ${file.name} (${file.size} bytes)`);

        const bytes = await file.arrayBuffer();
        const uint8Array = new Uint8Array(bytes);

        // 1. Extract text from PDF using pdfjs-dist
        let text = "";
        try {
            const loadingTask = pdfjs.getDocument({
                data: uint8Array,
                disableFontFace: true,
                nativeImageDecoderSupport: 'none'
            });
            const pdfDoc = await loadingTask.promise;

            let fullText = "";
            for (let i = 1; i <= pdfDoc.numPages; i++) {
                const page = await pdfDoc.getPage(i);
                const content = await page.getTextContent();
                const strings = content.items.map((item: any) => item.str);
                fullText += strings.join(" ") + "\n";
            }
            text = fullText;
        } catch (pdfError: any) {
            console.error("PDF Parsing Error (pdfjs-dist):", pdfError);
            return NextResponse.json({ success: false, error: "Failed to parse PDF content: " + pdfError.message }, { status: 500 });
        }

        // 2. Parse SPPS Data
        const sppsData = extractSppsData(text);
        console.log("Extracted SPPS Data:", sppsData.supplierName, sppsData.partNumbers);

        // 3. Create Project in DB
        const project = await prisma.project.create({
            data: {
                ...sppsData,
                status: "New"
            }
        });

        console.log("Project created:", project.id);

        // 4. Generate Documents & Send Emails
        try {
            const workInstPdf = await generateWorkInstruction(project);
            const timeStudyPdf = await generateTimeStudySheet(project);
            const serviceAgmtPdf = await generateServiceAgreement(project);
            const previewUrls = await sendInitialEmails(project, workInstPdf, serviceAgmtPdf, timeStudyPdf);

            return NextResponse.json({
                success: true,
                project,
                previewUrls,
                message: "Project created and documents generated successfully!"
            }, { status: 201 });
        } catch (genError) {
            console.error("Document generation/email error:", genError);
            return NextResponse.json({
                success: true,
                project,
                warning: "Project was created, but document generation or internal email failed."
            }, { status: 201 });
        }

    } catch (error: any) {
        console.error("API Error (upload):", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
