-- CreateTable
CREATE TABLE "NameCombinationSet" (
    "id" SERIAL NOT NULL,
    "name1" TEXT NOT NULL,
    "name2" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NameCombinationSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedName" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "goodness" DOUBLE PRECISION NOT NULL,
    "setId" INTEGER NOT NULL,

    CONSTRAINT "GeneratedName_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "GeneratedName" ADD CONSTRAINT "GeneratedName_setId_fkey" FOREIGN KEY ("setId") REFERENCES "NameCombinationSet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
