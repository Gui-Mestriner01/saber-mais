-- Usuário somente-leitura para o mysqld-exporter (métricas do MySQL no Prometheus)
CREATE USER IF NOT EXISTS 'exporter'@'%' IDENTIFIED BY 'exporter_senha' WITH MAX_USER_CONNECTIONS 3;
GRANT PROCESS, REPLICATION CLIENT, SELECT ON *.* TO 'exporter'@'%';
FLUSH PRIVILEGES;
