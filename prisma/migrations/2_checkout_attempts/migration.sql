-- CreateTable
CREATE TABLE `checkout_attempts` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `uuid` CHAR(36) NOT NULL,
    `stripe_session_id` VARCHAR(255) NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'held',
    `fingerprint` CHAR(64) NOT NULL,
    `country` CHAR(2) NOT NULL,
    `currency` VARCHAR(3) NOT NULL,
    `amount_subtotal` INTEGER NOT NULL,
    `amount_shipping` INTEGER NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `checkout_attempts_uuid_key`(`uuid`),
    UNIQUE INDEX `checkout_attempts_stripe_session_id_key`(`stripe_session_id`),
    INDEX `checkout_attempts_status_expires_at_idx`(`status`, `expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `checkout_attempt_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `attempt_id` INTEGER NOT NULL,
    `slug` VARCHAR(32) NOT NULL,
    `qty` INTEGER NOT NULL,

    INDEX `checkout_attempt_items_slug_idx`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_locks` (
    `slug` VARCHAR(32) NOT NULL,

    PRIMARY KEY (`slug`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `checkout_attempt_items` ADD CONSTRAINT `checkout_attempt_items_attempt_id_fkey` FOREIGN KEY (`attempt_id`) REFERENCES `checkout_attempts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

