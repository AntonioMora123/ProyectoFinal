USE restaurante;

DELIMITER $$

-- =====================================================
-- STORED PROCEDURES FALTANTES PARA USUARIOS
-- =====================================================

DROP PROCEDURE IF EXISTS SP_CrearUsuario$$
CREATE PROCEDURE SP_CrearUsuario(
    IN p_nombre VARCHAR(100),
    IN p_correo VARCHAR(150),
    IN p_password_hash VARCHAR(255),
    IN p_rol INT
)
BEGIN
    DECLARE v_idUsuario INT;
    
    IF p_correo IS NULL OR TRIM(p_correo) = '' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Correo requerido';
    END IF;
    
    -- Insertar usuario
    INSERT INTO usuarios (nombre, correo, password_hash, activo)
    VALUES (p_nombre, p_correo, p_password_hash, TRUE);
    
    SET v_idUsuario = LAST_INSERT_ID();
    
    -- Asignar rol
    INSERT INTO usuarios_roles (idUsuario, idRol, rol_activo)
    VALUES (v_idUsuario, p_rol, TRUE);
    
    SELECT v_idUsuario AS id, p_nombre AS nombre, p_correo AS correo, p_rol AS rol;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerUsuarioPorID$$
CREATE PROCEDURE SP_ObtenerUsuarioPorID(IN p_idUsuario INT)
BEGIN
    SELECT 
        u.idUsuario AS id,
        u.nombre,
        u.correo,
        ur.idRol AS rol,
        u.created_at AS creado_en
    FROM usuarios u
    LEFT JOIN usuarios_roles ur ON u.idUsuario = ur.idUsuario AND ur.rol_activo = TRUE
    WHERE u.idUsuario = p_idUsuario AND u.activo = TRUE
    LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerUsuarios$$
CREATE PROCEDURE SP_ObtenerUsuarios()
BEGIN
    SELECT 
        u.idUsuario AS id,
        u.nombre,
        u.correo,
        ur.idRol AS rol,
        u.created_at AS creado_en
    FROM usuarios u
    LEFT JOIN usuarios_roles ur ON u.idUsuario = ur.idUsuario AND ur.rol_activo = TRUE
    WHERE u.activo = TRUE;
END$$

DROP PROCEDURE IF EXISTS SP_EliminarUsuario$$
CREATE PROCEDURE SP_EliminarUsuario(IN p_idUsuario INT)
BEGIN
    IF (SELECT COUNT(*) FROM usuarios WHERE idUsuario = p_idUsuario) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Usuario no existe';
    END IF;
    
    UPDATE usuarios SET activo = FALSE WHERE idUsuario = p_idUsuario;
    UPDATE usuarios_roles SET rol_activo = FALSE WHERE idUsuario = p_idUsuario;
    
    SELECT ROW_COUNT() AS registros_afectados;
END$$

-- =====================================================
-- STORED PROCEDURES FALTANTES PARA PROVEEDORES
-- =====================================================

DROP PROCEDURE IF EXISTS SP_CrearProveedor$$
CREATE PROCEDURE SP_CrearProveedor(
    IN p_nombre VARCHAR(150),
    IN p_telefono VARCHAR(20),
    IN p_correo VARCHAR(100),
    IN p_direccion VARCHAR(255)
)
BEGIN
    INSERT INTO proveedores (nombre, telefono, correo, direccion, estatus)
    VALUES (p_nombre, p_telefono, p_correo, p_direccion, 'Activo');
    
    SELECT LAST_INSERT_ID() AS id;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerProveedorPorID$$
CREATE PROCEDURE SP_ObtenerProveedorPorID(IN p_idProveedor INT)
BEGIN
    SELECT 
        idProveedor AS id,
        nombre,
        telefono,
        correo,
        direccion,
        fecha_registro AS creado_en
    FROM proveedores
    WHERE idProveedor = p_idProveedor;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerProveedores$$
CREATE PROCEDURE SP_ObtenerProveedores()
BEGIN
    SELECT 
        idProveedor AS id,
        nombre,
        telefono,
        correo,
        direccion,
        fecha_registro AS creado_en
    FROM proveedores
    WHERE estatus = 'Activo';
END$$

DROP PROCEDURE IF EXISTS SP_ActualizarProveedor$$
CREATE PROCEDURE SP_ActualizarProveedor(
    IN p_idProveedor INT,
    IN p_nombre VARCHAR(150),
    IN p_telefono VARCHAR(20),
    IN p_correo VARCHAR(100),
    IN p_direccion VARCHAR(255)
)
BEGIN
    IF (SELECT COUNT(*) FROM proveedores WHERE idProveedor = p_idProveedor) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Proveedor no existe';
    END IF;
    
    UPDATE proveedores
    SET nombre = p_nombre,
        telefono = p_telefono,
        correo = p_correo,
        direccion = p_direccion
    WHERE idProveedor = p_idProveedor;
    
    SELECT ROW_COUNT() AS registros_afectados;
END$$

DROP PROCEDURE IF EXISTS SP_EliminarProveedor$$
CREATE PROCEDURE SP_EliminarProveedor(IN p_idProveedor INT)
BEGIN
    IF (SELECT COUNT(*) FROM proveedores WHERE idProveedor = p_idProveedor) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Proveedor no existe';
    END IF;
    
    UPDATE proveedores SET estatus = 'Inactivo' WHERE idProveedor = p_idProveedor;
    SELECT ROW_COUNT() AS registros_afectados;
END$$

-- =====================================================
-- STORED PROCEDURES FALTANTES PARA PRODUCTOS
-- =====================================================

DROP PROCEDURE IF EXISTS SP_CrearProducto$$
CREATE PROCEDURE SP_CrearProducto(
    IN p_nombre VARCHAR(150),
    IN p_descripcion VARCHAR(255),
    IN p_precio DECIMAL(10,2),
    IN p_stock INT,
    IN p_categoria VARCHAR(50),
    IN p_proveedor_id INT
)
BEGIN
    -- Nota: Tu BD usa productos_almacen, no "productos"
    -- Adaptando a tu estructura real
    INSERT INTO productos_almacen (
        nombre, 
        precio_unitario, 
        stock,
        idProveedor,
        estado
    )
    VALUES (p_nombre, p_precio, p_stock, p_proveedor_id, 'Activo');
    
    SELECT LAST_INSERT_ID() AS id;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerProductos$$
CREATE PROCEDURE SP_ObtenerProductos()
BEGIN
    SELECT 
        idProductoAlmacen AS id,
        nombre,
        nombre AS descripcion, -- no existe campo descripcion en tu tabla
        precio_unitario AS precio,
        stock,
        'General' AS categoria, -- no existe campo categoria
        idProveedor AS proveedor_id,
        DATE(fecha_caducidad) AS creado_en
    FROM productos_almacen
    WHERE estado = 'Activo';
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerProductoPorID$$
CREATE PROCEDURE SP_ObtenerProductoPorID(IN p_idProducto INT)
BEGIN
    SELECT 
        idProductoAlmacen AS id,
        nombre,
        nombre AS descripcion,
        precio_unitario AS precio,
        stock,
        'General' AS categoria,
        idProveedor AS proveedor_id,
        DATE(fecha_caducidad) AS creado_en
    FROM productos_almacen
    WHERE idProductoAlmacen = p_idProducto;
END$$

DROP PROCEDURE IF EXISTS SP_ActualizarProducto$$
CREATE PROCEDURE SP_ActualizarProducto(
    IN p_id INT,
    IN p_nombre VARCHAR(150),
    IN p_descripcion VARCHAR(255),
    IN p_precio DECIMAL(10,2),
    IN p_stock INT,
    IN p_categoria VARCHAR(50),
    IN p_proveedor_id INT
)
BEGIN
    IF (SELECT COUNT(*) FROM productos_almacen WHERE idProductoAlmacen = p_id) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Producto no existe';
    END IF;
    
    UPDATE productos_almacen
    SET nombre = p_nombre,
        precio_unitario = p_precio,
        stock = p_stock,
        idProveedor = p_proveedor_id
    WHERE idProductoAlmacen = p_id;
    
    SELECT ROW_COUNT() AS registros_afectados;
END$$

DROP PROCEDURE IF EXISTS SP_EliminarProducto$$
CREATE PROCEDURE SP_EliminarProducto(IN p_id INT)
BEGIN
    IF (SELECT COUNT(*) FROM productos_almacen WHERE idProductoAlmacen = p_id) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Producto no existe';
    END IF;
    
    UPDATE productos_almacen SET estado = 'Inactivo' WHERE idProductoAlmacen = p_id;
    SELECT ROW_COUNT() AS registros_afectados;
END$$

-- =====================================================
-- STORED PROCEDURES FALTANTES PARA INGREDIENTES
-- =====================================================

DROP PROCEDURE IF EXISTS SP_CrearIngrediente$$
CREATE PROCEDURE SP_CrearIngrediente(
    IN p_nombre VARCHAR(150),
    IN p_unidad VARCHAR(20),
    IN p_stock DOUBLE,
    IN p_minimo DOUBLE
)
BEGIN
    DECLARE v_idProductoAlmacen INT;
    
    -- Crear producto en almacén primero
    INSERT INTO productos_almacen (nombre, unidad_medida, stock, estado)
    VALUES (p_nombre, p_unidad, p_stock, 'Activo');
    
    SET v_idProductoAlmacen = LAST_INSERT_ID();
    
    -- Crear ingrediente
    INSERT INTO ingredientes (idProductoAlmacen, activo)
    VALUES (v_idProductoAlmacen, TRUE);
    
    SELECT LAST_INSERT_ID() AS id, v_idProductoAlmacen AS idProductoAlmacen;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerIngredientes$$
CREATE PROCEDURE SP_ObtenerIngredientes()
BEGIN
    SELECT 
        i.idIngrediente AS id,
        p.nombre,
        p.unidad_medida AS unidad,
        p.stock,
        0 AS minimo, -- campo no existe en tu BD
        i.activo,
        p.fecha_caducidad AS creado_en
    FROM ingredientes i
    INNER JOIN productos_almacen p ON i.idProductoAlmacen = p.idProductoAlmacen
    WHERE i.activo = TRUE;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerIngredientePorID$$
CREATE PROCEDURE SP_ObtenerIngredientePorID(IN p_idIngrediente INT)
BEGIN
    SELECT 
        i.idIngrediente AS id,
        p.nombre,
        p.unidad_medida AS unidad,
        p.stock,
        0 AS minimo,
        i.activo,
        p.fecha_caducidad AS creado_en
    FROM ingredientes i
    INNER JOIN productos_almacen p ON i.idProductoAlmacen = p.idProductoAlmacen
    WHERE i.idIngrediente = p_idIngrediente;
END$$

DROP PROCEDURE IF EXISTS SP_ActualizarIngrediente$$
CREATE PROCEDURE SP_ActualizarIngrediente(
    IN p_id INT,
    IN p_nombre VARCHAR(150),
    IN p_unidad VARCHAR(20),
    IN p_stock DOUBLE,
    IN p_minimo DOUBLE,
    IN p_activo TINYINT
)
BEGIN
    DECLARE v_idProductoAlmacen INT;
    
    SELECT idProductoAlmacen INTO v_idProductoAlmacen
    FROM ingredientes WHERE idIngrediente = p_id;
    
    IF v_idProductoAlmacen IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ingrediente no existe';
    END IF;
    
    UPDATE productos_almacen
    SET nombre = p_nombre,
        unidad_medida = p_unidad,
        stock = p_stock
    WHERE idProductoAlmacen = v_idProductoAlmacen;
    
    UPDATE ingredientes
    SET activo = (p_activo = 1)
    WHERE idIngrediente = p_id;
    
    SELECT ROW_COUNT() AS registros_afectados;
END$$

DROP PROCEDURE IF EXISTS SP_EliminarIngrediente$$
CREATE PROCEDURE SP_EliminarIngrediente(IN p_id INT)
BEGIN
    IF (SELECT COUNT(*) FROM ingredientes WHERE idIngrediente = p_id) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ingrediente no existe';
    END IF;
    
    UPDATE ingredientes SET activo = FALSE WHERE idIngrediente = p_id;
    SELECT ROW_COUNT() AS registros_afectados;
END$$

-- =====================================================
-- STORED PROCEDURES FALTANTES PARA RECETAS
-- =====================================================

DROP PROCEDURE IF EXISTS SP_CrearReceta$$
CREATE PROCEDURE SP_CrearReceta(
    IN p_nombre VARCHAR(150),
    IN p_precio DECIMAL(10,2)
)
BEGIN
    INSERT INTO recetas (nombre, precio, activo)
    VALUES (p_nombre, p_precio, TRUE);
    
    SELECT LAST_INSERT_ID() AS id;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerRecetas$$
CREATE PROCEDURE SP_ObtenerRecetas()
BEGIN
    SELECT 
        idReceta AS id,
        nombre,
        precio,
        activo,
        NULL AS creado_en
    FROM recetas
    WHERE activo = TRUE;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerRecetaPorID$$
CREATE PROCEDURE SP_ObtenerRecetaPorID(IN p_idReceta INT)
BEGIN
    SELECT 
        r.idReceta AS id,
        r.nombre,
        r.precio,
        r.activo,
        NULL AS creado_en
    FROM recetas r
    WHERE r.idReceta = p_idReceta;
    
    -- Ingredientes de la receta
    SELECT 
        ri.idIngrediente,
        i.idProductoAlmacen,
        ri.cantidad
    FROM recetas_ingredientes ri
    INNER JOIN ingredientes i ON ri.idIngrediente = i.idIngrediente
    WHERE ri.idReceta = p_idReceta;
END$$

DROP PROCEDURE IF EXISTS SP_ActualizarReceta$$
CREATE PROCEDURE SP_ActualizarReceta(
    IN p_id INT,
    IN p_nombre VARCHAR(150),
    IN p_precio DECIMAL(10,2),
    IN p_activo TINYINT
)
BEGIN
    IF (SELECT COUNT(*) FROM recetas WHERE idReceta = p_id) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Receta no existe';
    END IF;
    
    UPDATE recetas
    SET nombre = p_nombre,
        precio = p_precio,
        activo = (p_activo = 1)
    WHERE idReceta = p_id;
    
    SELECT ROW_COUNT() AS registros_afectados;
END$$

DROP PROCEDURE IF EXISTS SP_EliminarReceta$$
CREATE PROCEDURE SP_EliminarReceta(IN p_id INT)
BEGIN
    IF (SELECT COUNT(*) FROM recetas WHERE idReceta = p_id) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Receta no existe';
    END IF;
    
    UPDATE recetas SET activo = FALSE WHERE idReceta = p_id;
    SELECT ROW_COUNT() AS registros_afectados;
END$$

DROP PROCEDURE IF EXISTS SP_AgregarIngredienteAReceta$$
CREATE PROCEDURE SP_AgregarIngredienteAReceta(
    IN p_idReceta INT,
    IN p_idIngrediente INT,
    IN p_cantidad DOUBLE
)
BEGIN
    IF (SELECT COUNT(*) FROM recetas WHERE idReceta = p_idReceta) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Receta no existe';
    END IF;
    
    IF (SELECT COUNT(*) FROM ingredientes WHERE idIngrediente = p_idIngrediente) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ingrediente no existe';
    END IF;
    
    INSERT INTO recetas_ingredientes (idReceta, idIngrediente, cantidad)
    VALUES (p_idReceta, p_idIngrediente, p_cantidad);
    
    SELECT 'OK' AS resultado;
END$$

DROP PROCEDURE IF EXISTS SP_EditarIngredienteEnReceta$$
CREATE PROCEDURE SP_EditarIngredienteEnReceta(
    IN p_idReceta INT,
    IN p_idIngrediente INT,
    IN p_cantidad DOUBLE
)
BEGIN
    UPDATE recetas_ingredientes
    SET cantidad = p_cantidad
    WHERE idReceta = p_idReceta AND idIngrediente = p_idIngrediente;
    
    SELECT ROW_COUNT() AS registros_afectados;
END$$

DROP PROCEDURE IF EXISTS SP_EliminarIngredienteDeReceta$$
CREATE PROCEDURE SP_EliminarIngredienteDeReceta(
    IN p_idReceta INT,
    IN p_idIngrediente INT
)
BEGIN
    DELETE FROM recetas_ingredientes
    WHERE idReceta = p_idReceta AND idIngrediente = p_idIngrediente;
    
    SELECT ROW_COUNT() AS registros_afectados;
END$$

-- =====================================================
-- STORED PROCEDURES FALTANTES PARA VENTAS
-- =====================================================

DROP PROCEDURE IF EXISTS SP_RegistrarVenta$$
CREATE PROCEDURE SP_RegistrarVenta(
    IN p_idEmpleado INT,
    IN p_total DECIMAL(10,2)
)
BEGIN
    INSERT INTO ventas (idUsuario, total, iva, ieps, metodo_pago)
    VALUES (p_idEmpleado, p_total, p_total * 0.16, p_total * 0.05, 'Efectivo');
    
    SELECT LAST_INSERT_ID() AS idVenta;
END$$

DROP PROCEDURE IF EXISTS SP_AgregarProductoAVenta$$
CREATE PROCEDURE SP_AgregarProductoAVenta(
    IN p_idVenta INT,
    IN p_idProducto INT,
    IN p_cantidad INT
)
BEGIN
    DECLARE v_precio DECIMAL(10,2);
    DECLARE v_subtotal DECIMAL(10,2);
    
    -- Obtener precio (asumiendo que idProducto es idReceta)
    SELECT precio INTO v_precio FROM recetas WHERE idReceta = p_idProducto;
    
    SET v_subtotal = v_precio * p_cantidad;
    
    INSERT INTO detalle_venta (idVenta, idReceta, cantidad, subtotal)
    VALUES (p_idVenta, p_idProducto, p_cantidad, v_subtotal);
    
    SELECT 'OK' AS resultado;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerVentas$$
CREATE PROCEDURE SP_ObtenerVentas()
BEGIN
    SELECT 
        idVenta,
        idUsuario AS idEmpleado,
        total,
        fechaVenta AS fecha
    FROM ventas
    ORDER BY fechaVenta DESC;
END$$

DROP PROCEDURE IF EXISTS SP_ObtenerVentaPorID$$
CREATE PROCEDURE SP_ObtenerVentaPorID(IN p_idVenta INT)
BEGIN
    SELECT 
        idVenta,
        idUsuario AS idEmpleado,
        total,
        fechaVenta AS fecha
    FROM ventas
    WHERE idVenta = p_idVenta;
END$$

DROP PROCEDURE IF EXISTS SP_EliminarVenta$$
CREATE PROCEDURE SP_EliminarVenta(IN p_idVenta INT)
BEGIN
    DELETE FROM detalle_venta WHERE idVenta = p_idVenta;
    DELETE FROM ventas WHERE idVenta = p_idVenta;
    
    SELECT 'Venta eliminada' AS mensaje;
END$$

-- =====================================================
-- STORED PROCEDURES FALTANTES PARA EMPLEADOS
-- =====================================================

DROP PROCEDURE IF EXISTS SP_InsertarEmpleado$$
CREATE PROCEDURE SP_InsertarEmpleado(
    IN p_nombre VARCHAR(100),
    IN p_apellido VARCHAR(100),
    IN p_telefono VARCHAR(20),
    IN p_rol VARCHAR(100),
    IN p_correo VARCHAR(150)
)
BEGIN
    DECLARE v_idUsuario INT;
    
    -- Crear usuario
    INSERT INTO usuarios (nombre, apellido, correo, telefono, password_hash, activo)
    VALUES (p_nombre, p_apellido, p_correo, p_telefono, 'temporal', TRUE);
    
    SET v_idUsuario = LAST_INSERT_ID();
    
    -- Crear empleado
    INSERT INTO empleados (idUsuario, puesto, activo)
    VALUES (v_idUsuario, p_rol, TRUE);
    
    -- Asignar rol empleado (2)
    INSERT INTO usuarios_roles (idUsuario, idRol, rol_activo)
    VALUES (v_idUsuario, 2, TRUE);
    
    SELECT v_idUsuario AS idUsuario, LAST_INSERT_ID() AS idEmpleado;
END$$

DELIMITER ;