CREATE TABLE `entries` (
	`id` text PRIMARY KEY NOT NULL,
	`entry_date` text NOT NULL,
	`format` text DEFAULT 'gratitude' NOT NULL,
	`mood` text,
	`body` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`completed_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `entries_entry_date_unique` ON `entries` (`entry_date`);--> statement-breakpoint
CREATE TABLE `gratitude_lines` (
	`id` text PRIMARY KEY NOT NULL,
	`entry_id` text NOT NULL,
	`position` integer NOT NULL,
	`text` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`entry_id`) REFERENCES `entries`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_lines_entry` ON `gratitude_lines` (`entry_id`);--> statement-breakpoint
CREATE TABLE `prompts` (
	`id` text PRIMARY KEY NOT NULL,
	`text` text NOT NULL,
	`category` text DEFAULT 'gratitude' NOT NULL,
	`active` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`reminder_enabled` integer DEFAULT true NOT NULL,
	`reminder_time` text DEFAULT '21:00' NOT NULL,
	`grace_day_enabled` integer DEFAULT true NOT NULL,
	`default_format` text DEFAULT 'gratitude' NOT NULL,
	`theme` text DEFAULT 'dark' NOT NULL,
	CONSTRAINT "settings_singleton" CHECK("settings"."id" = 1)
);
