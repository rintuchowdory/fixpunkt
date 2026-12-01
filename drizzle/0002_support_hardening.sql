-- Adds the indexes the support lists actually query and an append-only audit trail.
-- Written by hand: the drizzle snapshot was not regenerated after 0001, so
-- `drizzle-kit generate` would re-create tables that already exist.
CREATE INDEX `contact_requests_kind_created_idx` ON `contact_requests` (`kind`,`createdAt`);
--> statement-breakpoint
CREATE INDEX `contact_requests_status_idx` ON `contact_requests` (`status`);
--> statement-breakpoint
CREATE INDEX `support_tickets_user_updated_idx` ON `support_tickets` (`userId`,`updatedAt`);
--> statement-breakpoint
CREATE INDEX `support_tickets_status_updated_idx` ON `support_tickets` (`status`,`updatedAt`);
--> statement-breakpoint
CREATE INDEX `support_messages_ticket_created_idx` ON `support_messages` (`ticketId`,`createdAt`);
--> statement-breakpoint
CREATE TABLE `audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actorUserId` int,
	`action` varchar(64) NOT NULL,
	`entity` varchar(32) NOT NULL,
	`entityId` int NOT NULL,
	`detail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`),
	CONSTRAINT `audit_log_actorUserId_users_id_fk` FOREIGN KEY (`actorUserId`) REFERENCES `users`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE INDEX `audit_log_created_idx` ON `audit_log` (`createdAt`);
