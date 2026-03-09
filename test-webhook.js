const payload = {
    supplierName: "Acme Precision Parts",
    partNumbers: "PN-10029, PN-10034",
    location: "Plant 4, Detroit",
    qaEngineerName: "Jane Doe",
    qaEngineerEmail: "jane.doe@example.com",
    contactPerson: "John Smith",
    contactEmail: "john.smith@example.com",
    sortingInstructions: "100% visual sort for rust and burrs. Pack good parts back in original dunnage.",
    defectDescription: "Found traces of rust on the top flange.",
    witnessMark: "Green Paint Dot",
    certificationMark: "Vayan Certified Label",
    rejectionTagInst: "Attach red reject tag and document quantity.",
    dunnageLabelInst: "Apply green sorting certified label on opposite side of standard label."
};

console.log("Simulating Incoming SPPS Email via Webhook...");

fetch("http://localhost:3000/api/webhook/spps-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
}).then(res => res.json())
    .then(data => {
        console.log("Webhook Response:", data);
        console.log("-----------------------------------------");
        if (data.previewUrls) {
            console.log("View the generated Service Agreement Email here:", data.previewUrls.supplierPreviewUrl);
            console.log("View the generated Work Instruction / Approval Email here:", data.previewUrls.qePreviewUrl);
        }
    })
    .catch(err => console.error("Error calling webhook:", err));
