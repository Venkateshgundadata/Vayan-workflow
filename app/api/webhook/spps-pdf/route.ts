import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(req: Request) {
    try {
        console.log("--- MINIMAL TEST: Starting SPPS PDF Upload ---");
        const formData = await req.formData();
        const file = formData.get('file');

        if (!file) {
            console.error("No file found in formData");
            return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
        }

        console.log("File received in minimal test:", (file as File).name);

        return NextResponse.json({
            success: true,
            message: "Minimal test upload successful",
            project: { id: "test-id", supplierName: "Test Supplier" }
        }, { status: 201 });

    } catch (error: any) {
        console.error("Minimal Test Route Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
