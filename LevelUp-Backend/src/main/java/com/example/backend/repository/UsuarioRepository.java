package com.example.backend.repository;

import com.example.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import io.swagger.v3.oas.annotations.tags.Tag;

@Repository
@Tag(name = "Usuario Repository", description = "Repositorio para operaciones CRUD de usuarios")
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    
    // ==================== MÉTODOS BÁSICOS ====================
    
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    
    List<Usuario> findByNombreContainingIgnoreCase(String nombre);
    List<Usuario> findByEmailContainingIgnoreCase(String email);
    
    // ==================== MÉTODOS CONDICIONALES ====================
    
    // Estos métodos solo funcionarán si el modelo tiene estos campos
    // Si no los tiene, simplemente no los uses
    
    default List<Usuario> findByRol(String rol) {
        try {
            // Verificar si el campo existe usando reflection
            Usuario.class.getDeclaredField("rol");
            // Si existe, usa el método de consulta
            return findAll().stream()
                .filter(u -> {
                    try {
                        java.lang.reflect.Field field = Usuario.class.getDeclaredField("rol");
                        field.setAccessible(true);
                        Object value = field.get(u);
                        return value != null && value.toString().equals(rol);
                    } catch (Exception e) {
                        return false;
                    }
                })
                .collect(java.util.stream.Collectors.toList());
        } catch (NoSuchFieldException e) {
            // Si el campo no existe, retorna lista vacía
            return List.of();
        }
    }
    
    default List<Usuario> findByEstado(String estado) {
        try {
            Usuario.class.getDeclaredField("estado");
            return findAll().stream()
                .filter(u -> {
                    try {
                        java.lang.reflect.Field field = Usuario.class.getDeclaredField("estado");
                        field.setAccessible(true);
                        Object value = field.get(u);
                        return value != null && value.toString().equals(estado);
                    } catch (Exception e) {
                        return false;
                    }
                })
                .collect(java.util.stream.Collectors.toList());
        } catch (NoSuchFieldException e) {
            return List.of();
        }
    }
    
    // ==================== CONSULTAS PERSONALIZADAS ====================
    
    // Método seguro que siempre funciona
    @Query("SELECT u FROM Usuario u ORDER BY u.id DESC")
    List<Usuario> findAllOrderedByIdDesc();
    
    // Método para usuarios recientes (si existe fechaRegistro)
    @Query("SELECT u FROM Usuario u WHERE u.fechaRegistro IS NOT NULL ORDER BY u.fechaRegistro DESC")
    List<Usuario> findUsuariosConFechaRegistro();
    
    // Método default para usuarios recientes
    default List<Usuario> findUsuariosRecientes() {
        // Primero intenta con fechaRegistro
        try {
            List<Usuario> usuariosConFecha = findUsuariosConFechaRegistro();
            if (!usuariosConFecha.isEmpty()) {
                return usuariosConFecha;
            }
        } catch (Exception e) {
            // Si falla, usa orden por ID
        }
        
        // Si no hay fechaRegistro, usa orden por ID
        return findAllOrderedByIdDesc();
    }
    
    // ==================== ESTADÍSTICAS ====================
    
    @Query("SELECT COUNT(u) FROM Usuario u")
    Long contarTotalUsuarios();
    
    // Contar usuarios con email
    @Query("SELECT COUNT(u) FROM Usuario u WHERE u.email IS NOT NULL")
    Long contarUsuariosConEmail();
    
    // ==================== BÚSQUEDA AVANZADA ====================
    
    @Query("SELECT u FROM Usuario u WHERE " +
           "(:nombre IS NULL OR LOWER(u.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))) AND " +
           "(:email IS NULL OR LOWER(u.email) LIKE LOWER(CONCAT('%', :email, '%')))")
    List<Usuario> buscarUsuarios(
            @Param("nombre") String nombre,
            @Param("email") String email);
    
    // ==================== MÉTODOS PARA PEDIDOS ====================
    
    @Query("SELECT DISTINCT u FROM Usuario u JOIN u.pedidos p")
    List<Usuario> findUsuariosConPedidos();
    
    @Query("SELECT u FROM Usuario u WHERE SIZE(u.pedidos) > 0")
    List<Usuario> findUsuariosConPedidosExistentes();
}