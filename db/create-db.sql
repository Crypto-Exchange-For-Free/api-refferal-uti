CREATE DATABASE `referral_production`;
USE `referral_production`;

CREATE TABLE `config` (
  `id` varchar(50) NOT NULL,
  `commission_rate` float NOT NULL,
  `desktop_image` varchar(255) DEFAULT NULL,
  `mobile_image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `comission_config_commision_rate` CHECK (((`commission_rate` > 0) and (`commission_rate` <= 1)))
);

CREATE TABLE `connections` (
  `connection_id` varchar(100) NOT NULL,
  `referral_id` bigint NOT NULL,
  `referral_uid` varchar(100) NOT NULL,
  `referral_email` varchar(100) DEFAULT NULL,
  `main_id` bigint NOT NULL,
  `main_uid` varchar(32) NOT NULL,
  `referral_date` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`referral_id`,`main_id`,`connection_id`),
  KEY `idx_connection_id` (`connection_id`)
);

CREATE TABLE `distribution` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `connection_id` varchar(100) NOT NULL,
  `referral_id` bigint NOT NULL,
  `main_id` bigint NOT NULL,
  `trade_id` bigint NOT NULL,
  `trade_value` decimal(34,18) NOT NULL,
  `trade_fee` decimal(34,18) NOT NULL DEFAULT '0.000000000000000000',
  `trade_currency` varchar(45) NOT NULL,
  `currency_price` decimal(32,18) NOT NULL,
  `commission_rate` float NOT NULL,
  `status` enum('waiting','finished') NOT NULL DEFAULT 'waiting',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `referral_rate` float DEFAULT '0.5',
  PRIMARY KEY (`id`),
  KEY `distribution_connection_id_idx` (`connection_id`),
  CONSTRAINT `distribution_connection_id` FOREIGN KEY (`connection_id`) REFERENCES `connections` (`connection_id`)
);

CREATE TABLE `ranks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `member_id` bigint DEFAULT NULL,
  `uid` varchar(32) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `total` float DEFAULT '0',
  `currency_id` varchar(10) DEFAULT NULL,
  `rank` int DEFAULT NULL,
  PRIMARY KEY (`id`)
);

CREATE TABLE `reward_config` (
  `id` int NOT NULL,
  `reward_amount` float NOT NULL,
  `currency_id` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
);

CREATE TABLE `reward_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `season` varchar(45) NOT NULL,
  `top` int NOT NULL,
  `uid` varchar(45) NOT NULL,
  `member_id` bigint NOT NULL,
  `reward_amount` decimal(38,14) NOT NULL,
  `reward_currency_id` varchar(20) NOT NULL,
  `total_earning` decimal(38,14) NOT NULL,
  `status` enum('waiting','finished') NOT NULL DEFAULT 'waiting',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);

