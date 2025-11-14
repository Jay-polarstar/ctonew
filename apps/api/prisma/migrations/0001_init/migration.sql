-- CreateTable
CREATE TABLE "User" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "email" TEXT,
    "name" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "Document" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "filename" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" DATETIME
);

CREATE TABLE "Chunk" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "documentId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "startPos" INTEGER NOT NULL,
    "endPos" INTEGER NOT NULL,
    "tokenCount" INTEGER NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "Chunk_documentId_idx" ON "Chunk"("documentId");

CREATE TABLE "TopicTag" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "TopicTag_name_key" ON "TopicTag"("name");

CREATE TABLE "KeyPoint" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "documentId" TEXT NOT NULL,
    "chunkId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "importance" INTEGER NOT NULL DEFAULT 5,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY ("chunkId") REFERENCES "Chunk"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "KeyPoint_documentId_idx" ON "KeyPoint"("documentId");
CREATE INDEX "KeyPoint_chunkId_idx" ON "KeyPoint"("chunkId");

CREATE TABLE "Flashcard" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "documentId" TEXT NOT NULL,
    "keyPointId" TEXT NOT NULL,
    "front" TEXT NOT NULL,
    "back" TEXT NOT NULL,
    "style" TEXT NOT NULL,
    "easeFactor" REAL NOT NULL DEFAULT 2.5,
    "interval" INTEGER NOT NULL DEFAULT 0,
    "repetition" INTEGER NOT NULL DEFAULT 0,
    "nextReview" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY ("keyPointId") REFERENCES "KeyPoint"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "Flashcard_documentId_idx" ON "Flashcard"("documentId");
CREATE INDEX "Flashcard_keyPointId_idx" ON "Flashcard"("keyPointId");
CREATE INDEX "Flashcard_nextReview_idx" ON "Flashcard"("nextReview");

CREATE TABLE "Deck" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "name" TEXT NOT NULL,
    "documentId" TEXT,
    "topicName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "Deck_documentId_idx" ON "Deck"("documentId");

CREATE TABLE "ReviewLog" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "flashcardId" TEXT NOT NULL,
    "grade" INTEGER NOT NULL,
    "timeTaken" INTEGER,
    "reviewedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("flashcardId") REFERENCES "Flashcard"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ReviewLog_flashcardId_idx" ON "ReviewLog"("flashcardId");
CREATE INDEX "ReviewLog_reviewedAt_idx" ON "ReviewLog"("reviewedAt");

-- Create M2M join tables
CREATE TABLE "_KeyPointToTopicTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    FOREIGN KEY ("A") REFERENCES "KeyPoint"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY ("B") REFERENCES "TopicTag"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "_KeyPointToTopicTag_AB_unique" ON "_KeyPointToTopicTag"("A", "B");
CREATE INDEX "_KeyPointToTopicTag_B_index" ON "_KeyPointToTopicTag"("B");

CREATE TABLE "_FlashcardToTopicTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    FOREIGN KEY ("A") REFERENCES "Flashcard"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY ("B") REFERENCES "TopicTag"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "_FlashcardToTopicTag_AB_unique" ON "_FlashcardToTopicTag"("A", "B");
CREATE INDEX "_FlashcardToTopicTag_B_index" ON "_FlashcardToTopicTag"("B");

CREATE TABLE "_DeckToFlashcard" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    FOREIGN KEY ("A") REFERENCES "Deck"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY ("B") REFERENCES "Flashcard"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "_DeckToFlashcard_AB_unique" ON "_DeckToFlashcard"("A", "B");
CREATE INDEX "_DeckToFlashcard_B_index" ON "_DeckToFlashcard"("B");
