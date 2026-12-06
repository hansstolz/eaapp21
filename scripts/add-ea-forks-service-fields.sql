ALTER TABLE `ea_forks`
  ADD COLUMN `service_status` ENUM('Service', 'No Service', 'Mail send', 'Serviced') NULL DEFAULT NULL,
  ADD COLUMN `service_request` DATE NULL DEFAULT NULL;
