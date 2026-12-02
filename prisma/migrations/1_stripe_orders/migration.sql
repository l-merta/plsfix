-- The old `orders` table (one product + price per row, written by the browser)
-- is kept as `orders_legacy` so nothing is lost. New orders are written by the
-- Stripe webhook into `orders` + `order_items`.
RENAME TABLE `orders` TO `orders_legacy`;

CREATE TABLE `orders` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `uuid` CHAR(36) NOT NULL,
    `stripe_session_id` VARCHAR(255) NOT NULL,
    `stripe_payment_intent` VARCHAR(255) NULL,
    `email` VARCHAR(255) NOT NULL,
    `name` VARCHAR(255) NULL,
    `phone` VARCHAR(64) NULL,
    `shipping_address` JSON NULL,
    `amount_subtotal` INTEGER NOT NULL,
    `amount_shipping` INTEGER NOT NULL,
    `amount_total` INTEGER NOT NULL,
    `currency` VARCHAR(3) NOT NULL,
    `newsletter` BOOLEAN NOT NULL DEFAULT false,
    `terms_consent_at` DATETIME(3) NULL,
    `status` VARCHAR(32) NOT NULL DEFAULT 'paid',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `orders_uuid_key`(`uuid`),
    UNIQUE INDEX `orders_stripe_session_id_key`(`stripe_session_id`),
    INDEX `orders_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `order_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `order_id` INTEGER NOT NULL,
    `slug` VARCHAR(32) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `qty` INTEGER NOT NULL,
    `unit_amount` INTEGER NOT NULL,

    INDEX `order_items_slug_idx`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `order_items` ADD CONSTRAINT `order_items_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
