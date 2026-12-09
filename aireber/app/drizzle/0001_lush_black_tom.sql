CREATE TABLE `aireber_activities` (
	`id` varchar(36) NOT NULL,
	`actorKey` varchar(128) NOT NULL,
	`type` varchar(50) NOT NULL,
	`title` varchar(180) NOT NULL,
	`detail` text,
	`status` varchar(30) NOT NULL DEFAULT 'success',
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aireber_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aireber_conversations` (
	`id` varchar(36) NOT NULL,
	`actorKey` varchar(128) NOT NULL,
	`title` varchar(180) NOT NULL,
	`repoScope` varchar(180),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aireber_conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aireber_documents` (
	`id` varchar(36) NOT NULL,
	`repositoryId` varchar(36) NOT NULL,
	`path` varchar(500) NOT NULL,
	`sha` varchar(80),
	`content` text NOT NULL,
	`language` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aireber_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aireber_messages` (
	`id` varchar(36) NOT NULL,
	`conversationId` varchar(36) NOT NULL,
	`role` enum('user','assistant','system') NOT NULL,
	`content` text NOT NULL,
	`citations` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aireber_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aireber_repositories` (
	`id` varchar(36) NOT NULL,
	`actorKey` varchar(128) NOT NULL,
	`fullName` varchar(180) NOT NULL,
	`branch` varchar(120) NOT NULL DEFAULT 'io',
	`indexedFiles` int NOT NULL DEFAULT 0,
	`status` varchar(40) NOT NULL DEFAULT 'connected',
	`lastSyncedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aireber_repositories_id` PRIMARY KEY(`id`)
);
