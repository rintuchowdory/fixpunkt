CREATE TABLE `contact_requests` (
  `id` int AUTO_INCREMENT NOT NULL,
  `kind` enum('inquiry','appointment') NOT NULL,
  `name` varchar(160) NOT NULL,
  `email` varchar(320) NOT NULL,
  `phone` varchar(40),
  `subject` varchar(200),
  `message` text NOT NULL,
  `preferredDate` varchar(40),
  `status` enum('new','pending','in_progress','approved','rejected','closed') NOT NULL DEFAULT 'new',
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `contact_requests_id` PRIMARY KEY(`id`)
);

CREATE TABLE `support_tickets` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userId` int NOT NULL,
  `channel` enum('ticket','chat') NOT NULL DEFAULT 'ticket',
  `subject` varchar(200) NOT NULL,
  `status` enum('open','in_progress','waiting_customer','resolved','closed') NOT NULL DEFAULT 'open',
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `support_tickets_id` PRIMARY KEY(`id`),
  CONSTRAINT `support_tickets_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

CREATE TABLE `support_messages` (
  `id` int AUTO_INCREMENT NOT NULL,
  `ticketId` int NOT NULL,
  `authorUserId` int NOT NULL,
  `authorType` enum('customer','admin') NOT NULL,
  `body` text NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `support_messages_id` PRIMARY KEY(`id`),
  CONSTRAINT `support_messages_ticketId_support_tickets_id_fk` FOREIGN KEY (`ticketId`) REFERENCES `support_tickets`(`id`) ON DELETE CASCADE,
  CONSTRAINT `support_messages_authorUserId_users_id_fk` FOREIGN KEY (`authorUserId`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
