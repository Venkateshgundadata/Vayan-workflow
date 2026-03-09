-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierName" TEXT NOT NULL,
    "partNumbers" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "qaEngineerName" TEXT NOT NULL,
    "qaEngineerEmail" TEXT,
    "contactPerson" TEXT NOT NULL,
    "contactEmail" TEXT,
    "sortingInstructions" TEXT,
    "defectDescription" TEXT,
    "witnessMark" TEXT,
    "certificationMark" TEXT,
    "rejectionTagInst" TEXT,
    "dunnageLabelInst" TEXT,
    "sortOpenDate" DATETIME,
    "projectCloseDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'New',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
