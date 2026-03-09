import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Project } from '@prisma/client';

/**
 * Generates a simplistic Work Instruction PDF byte array.
 * In a production scenario, you would typically load an existing PDF template
 * and fill out AcroForm fields, or draw text at specific coordinates.
 */
export async function generateWorkInstruction(project: Project): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 800]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const { width, height } = page.getSize();
    let y = height - 50;

    const drawText = (text: string, isBold = false, size = 12, x = 50) => {
        page.drawText(text, {
            x,
            y,
            size,
            font: isBold ? boldFont : font,
            color: rgb(0, 0, 0),
        });
        y -= (size + 10);
    };

    drawText(`WORK INSTRUCTION - ${project.id.substring(0, 8)}`, true, 20);
    y -= 10;

    drawText(`Project Name: Sort for ${project.supplierName}`, true, 14);
    drawText(`Supplier Name: ${project.supplierName}`);
    drawText(`Part Number(s): ${project.partNumbers}`);
    drawText(`Sorting Location: ${project.location}`);
    drawText(`Sorting Method: ${project.sortingInstructions || 'As per QE directions'}`);
    drawText(`Witness Mark: ${project.witnessMark || 'N/A'}`);
    drawText(`Certification Mark: ${project.certificationMark || 'N/A'}`);
    drawText(`Rejection Tag Instructions: ${project.rejectionTagInst || 'Standard'}`);
    drawText(`Dunnage Label Instructions: ${project.dunnageLabelInst || 'Standard'}`);
    drawText(`Sort Open Date: ${new Date().toLocaleDateString()}`);

    return await pdfDoc.save();
}

/**
 * Generates a simplistic Time Study Sheet PDF
 */
export async function generateTimeStudySheet(project: Project): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 800]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let y = page.getSize().height - 50;

    const drawText = (text: string, isBold = false, size = 12) => {
        page.drawText(text, { x: 50, y, size, font: isBold ? boldFont : font, color: rgb(0, 0, 0) });
        y -= (size + 10);
    };

    drawText('TIME STUDY SHEET', true, 20);
    y -= 10;

    drawText(`Supplier: ${project.supplierName}`, true, 14);
    drawText(`Part Numbers: ${project.partNumbers}`);
    drawText(`Location: ${project.location}`);
    y -= 20;

    drawText('Inspector Name: _____________________');
    drawText('Start Time: _____________________');
    drawText('End Time: _____________________');
    drawText('Total Parts Sorted: _____________________');
    drawText('Total Good Parts: _____________________');
    drawText('Total Defective Parts: _____________________');

    return await pdfDoc.save();
}

/**
 * Generates a Service Agreement PDF
 */
export async function generateServiceAgreement(project: Project): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 800]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let y = page.getSize().height - 50;

    const drawText = (text: string, isBold = false, size = 12) => {
        page.drawText(text, { x: 50, y, size, font: isBold ? boldFont : font, color: rgb(0, 0, 0) });
        y -= (size + 10);
    };

    drawText('SERVICE AGREEMENT - VAYAN GROUP', true, 20);
    y -= 10;

    drawText(`This agreement is between Vayan Group and ${project.supplierName}.`, false, 12);
    y -= 10;
    drawText(`Project references parts: ${project.partNumbers}`);
    drawText(`Location of Services: ${project.location}`);
    drawText(`Primary Contact: ${project.contactPerson} (${project.contactEmail || 'No email provided'})`);

    y -= 30;
    drawText('Terms and Conditions', true, 14);
    drawText('1. Vayan Group will perform sorting per the Work Instructions provided by GM.');
    drawText('2. Supplier agrees to compensate Vayan Group for sorting labor hours.');
    drawText('3. Supplier is responsible for arranging material transport if non-conforming.');

    y -= 50;
    drawText('Supplier Authorization Signature: ___________________________');
    drawText('Date: ___________________________');

    return await pdfDoc.save();
}
