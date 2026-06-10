-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "space" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "value" REAL,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "acquiredAt" DATETIME,
    "categoryId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Item_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GearDetail" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "brand" TEXT,
    "model" TEXT,
    "serialNumber" TEXT,
    "condition" TEXT NOT NULL DEFAULT 'Good',
    "storageLocation" TEXT,
    "serviceDueAt" DATETIME,
    "lastServicedAt" DATETIME,
    CONSTRAINT "GearDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocumentDetail" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "documentNumber" TEXT,
    "issuer" TEXT,
    "issuedAt" DATETIME,
    "expiresAt" DATETIME,
    "location" TEXT,
    "renewalUrl" TEXT,
    CONSTRAINT "DocumentDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SubscriptionDetail" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "provider" TEXT,
    "price" REAL,
    "billingCycle" TEXT NOT NULL DEFAULT 'monthly',
    "nextBillingAt" DATETIME,
    "autoRenews" BOOLEAN NOT NULL DEFAULT true,
    "cancelUrl" TEXT,
    CONSTRAINT "SubscriptionDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Item_kind_idx" ON "Item"("kind");

-- CreateIndex
CREATE INDEX "Item_categoryId_idx" ON "Item"("categoryId");
