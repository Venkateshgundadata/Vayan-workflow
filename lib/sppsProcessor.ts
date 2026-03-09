/**
 * Service to handle data extraction from SPPS PDF text.
 */
export interface SppsData {
    supplierName: string;
    partNumbers: string;
    location: string;
    qaEngineerName: string;
    qaEngineerEmail?: string;
    contactPerson: string;
    contactEmail?: string;
    sortingInstructions?: string;
    defectDescription?: string;
    witnessMark?: string;
    certificationMark?: string;
    rejectionTagInst?: string;
    dunnageLabelInst?: string;
}

export function extractSppsData(text: string): SppsData {
    const extractField = (pattern: RegExp) => {
        const match = text.match(pattern);
        return match ? match[1].trim() : null;
    };

    // Note: These regex patterns are based on the typical GM SPPS format.
    // They may need adjustment as format variations are discovered.
    return {
        supplierName: extractField(/Supplier Name:\s*(.*)/i) || "Unknown Supplier",
        partNumbers: extractField(/Part Number\(s\):\s*(.*)/i) || "Unknown Part Number",
        location: extractField(/Location:\s*(.*)/i) || "Unknown Location",
        qaEngineerName: extractField(/Quality Engineer:\s*(.*)/i) || "Unknown QE",
        qaEngineerEmail: extractField(/QE Email:\s*(.*)/i) || undefined,
        contactPerson: extractField(/Contact Person:\s*(.*)/i) || "Unknown Contact",
        contactEmail: extractField(/Contact Email:\s*(.*)/i) || undefined,
        sortingInstructions: extractField(/Sorting Instructions:\s*([\s\S]*?)(?=\n[A-Z][a-z]+ :|$)/i) || "",
        defectDescription: extractField(/Defect Description:\s*([\s\S]*?)(?=\n[A-Z][a-z]+ :|$)/i) || "",
        witnessMark: extractField(/Witness Mark:\s*(.*)/i) || "",
        certificationMark: extractField(/Certification Mark:\s*(.*)/i) || "",
        rejectionTagInst: extractField(/Rejection Tag Instructions:\s*(.*)/i) || "",
        dunnageLabelInst: extractField(/Dunnage Label Instructions:\s*(.*)/i) || ""
    };
}
