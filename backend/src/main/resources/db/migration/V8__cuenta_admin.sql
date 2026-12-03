INSERT INTO usuarios (username, nombre, password_hash, rol, activo)
SELECT 'admin', 'Administrador BioCampus', password_hash, 'ADMIN', TRUE
FROM usuarios WHERE username = 'botanico'
AND NOT EXISTS (SELECT 1 FROM usuarios WHERE username = 'admin');
