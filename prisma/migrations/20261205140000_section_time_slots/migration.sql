ALTER TABLE `TimeSlot` DROP FOREIGN KEY `TimeSlot_sessionId_fkey`;
ALTER TABLE `TimeSlot` DROP INDEX `TimeSlot_sessionId_day_period_key`;
ALTER TABLE `TimeSlot` ADD COLUMN `sectionId` VARCHAR(191) NULL;
ALTER TABLE `TimeSlot` ADD INDEX `TimeSlot_sessionId_isBreak_idx`(`sessionId`, `isBreak`);
ALTER TABLE `TimeSlot` ADD INDEX `TimeSlot_sessionId_idx`(`sessionId`);
ALTER TABLE `TimeSlot` ADD UNIQUE INDEX `TimeSlot_sessionId_sectionId_day_period_key`(`sessionId`, `sectionId`, `day`, `period`);
ALTER TABLE `TimeSlot` ADD CONSTRAINT `TimeSlot_sessionId_fkey` FOREIGN KEY (`sessionId`) REFERENCES `AcademicSession`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `TimeSlot` ADD CONSTRAINT `TimeSlot_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `Section`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
