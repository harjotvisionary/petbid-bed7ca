CREATE TABLE `user` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `email` text NOT NULL,
  `email_verified` integer NOT NULL DEFAULT false,
  `image` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);
--> statement-breakpoint
CREATE TABLE `session` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `token` text NOT NULL,
  `expires_at` integer NOT NULL,
  `ip_address` text,
  `user_agent` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);
--> statement-breakpoint
CREATE TABLE `account` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `account_id` text NOT NULL,
  `provider_id` text NOT NULL,
  `access_token` text,
  `refresh_token` text,
  `access_token_expires_at` integer,
  `refresh_token_expires_at` integer,
  `scope` text,
  `id_token` text,
  `password` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `verification` (
  `id` text PRIMARY KEY NOT NULL,
  `identifier` text NOT NULL,
  `value` text NOT NULL,
  `expires_at` integer NOT NULL,
  `created_at` integer,
  `updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `pet_listing` (
  `id` text PRIMARY KEY NOT NULL,
  `owner_id` text NOT NULL,
  `title` text NOT NULL,
  `species` text NOT NULL,
  `breed` text NOT NULL,
  `age_months` integer NOT NULL,
  `gender` text NOT NULL,
  `price_cents` integer NOT NULL,
  `is_adoption_only` integer NOT NULL DEFAULT false,
  `negotiable` integer NOT NULL DEFAULT true,
  `status` text NOT NULL DEFAULT 'active',
  `description` text NOT NULL,
  `location` text NOT NULL,
  `primary_image_url` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `pet_listing_owner_idx` ON `pet_listing` (`owner_id`);
--> statement-breakpoint
CREATE INDEX `pet_listing_status_idx` ON `pet_listing` (`status`);
--> statement-breakpoint
CREATE INDEX `pet_listing_species_idx` ON `pet_listing` (`species`);
--> statement-breakpoint
CREATE TABLE `pet_bid` (
  `id` text PRIMARY KEY NOT NULL,
  `listing_id` text NOT NULL,
  `bidder_id` text NOT NULL,
  `amount_cents` integer NOT NULL,
  `message` text,
  `status` text NOT NULL DEFAULT 'pending',
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`listing_id`) REFERENCES `pet_listing`(`id`) ON UPDATE no action ON DELETE cascade,
  FOREIGN KEY (`bidder_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `pet_bid_listing_idx` ON `pet_bid` (`listing_id`);
--> statement-breakpoint
CREATE INDEX `pet_bid_bidder_idx` ON `pet_bid` (`bidder_id`);
--> statement-breakpoint
CREATE INDEX `pet_bid_status_idx` ON `pet_bid` (`status`);
--> statement-breakpoint
CREATE TABLE `pet_message` (
  `id` text PRIMARY KEY NOT NULL,
  `listing_id` text NOT NULL,
  `sender_id` text NOT NULL,
  `body` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`listing_id`) REFERENCES `pet_listing`(`id`) ON UPDATE no action ON DELETE cascade,
  FOREIGN KEY (`sender_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `pet_message_listing_idx` ON `pet_message` (`listing_id`);
--> statement-breakpoint
CREATE TABLE `pet_favorite` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `listing_id` text NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
  FOREIGN KEY (`listing_id`) REFERENCES `pet_listing`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pet_favorite_user_listing_idx` ON `pet_favorite` (`user_id`,`listing_id`);
