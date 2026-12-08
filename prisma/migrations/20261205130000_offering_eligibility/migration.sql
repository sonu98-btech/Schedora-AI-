CREATE TABLE `OfferingEligibility` (
  `offeringId` VARCHAR(191) NOT NULL,
  `programId` VARCHAR(191) NOT NULL,
  `minSemester` INT NULL,
  `maxSemester` INT NULL,
  INDEX `OfferingEligibility_programId_idx`(`programId`),
  PRIMARY KEY (`offeringId`,`programId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `OfferingEligibility` ADD CONSTRAINT `OfferingEligibility_offeringId_fkey` FOREIGN KEY (`offeringId`) REFERENCES `CourseOffering`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `OfferingEligibility` ADD CONSTRAINT `OfferingEligibility_programId_fkey` FOREIGN KEY (`programId`) REFERENCES `Program`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
