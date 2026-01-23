package com.example.backend.controller;

import com.example.backend.dto.UsuarioResponse;
import com.example.backend.model.Usuario;
import com.example.backend.service.UsuarioService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
@PreAuthorize("hasRole('ADMIN')")
public class AdministradorController {

    private static final Logger logger = LoggerFactory.getLogger(AdministradorController.class);

    @Autowired
    private UsuarioService usuarioService;

    // Obtener todos los usuarios
    @GetMapping("/usuarios")
    public ResponseEntity<?> getAllUsuarios() {
        logger.info("=== GET ALL USUARIOS ===");
        
        try {
            List<UsuarioResponse> usuarios = usuarioService.findAll();
            logger.info("Encontrados {} usuarios", usuarios.size());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("count", usuarios.size());
            response.put("usuarios", usuarios);
            
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Error al obtener usuarios: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("GET_USERS_ERROR", "Error al obtener usuarios: " + e.getMessage()));
        }
    }

    // Obtener usuario por ID
    @GetMapping("/usuarios/{id}")
    public ResponseEntity<?> getUsuarioById(@PathVariable Long id) {
        logger.info("=== GET USUARIO BY ID ===");
        logger.info("Buscando usuario ID: {}", id);
        
        try {
            Optional<UsuarioResponse> usuarioOpt = usuarioService.findById(id);
            
            if (usuarioOpt.isPresent()) {
                UsuarioResponse usuario = usuarioOpt.get();
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("usuario", usuario);
                return ResponseEntity.ok(response);
            } else {
                logger.warn("Usuario no encontrado: {}", id);
                Map<String, String> error = new HashMap<>();
                error.put("success", "false");
                error.put("error", "USER_NOT_FOUND");
                error.put("message", "Usuario no encontrado");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }

        } catch (Exception e) {
            logger.error("Error al obtener usuario: {}", e.getMessage(), e);
            Map<String, String> error = new HashMap<>();
            error.put("success", "false");
            error.put("error", "GET_USER_ERROR");
            error.put("message", "Error al obtener usuario: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    // Crear nuevo usuario (desde admin)
    @PostMapping("/usuarios")
    public ResponseEntity<?> createUsuario(@RequestBody Usuario usuario) {
        logger.info("=== CREATE USUARIO (ADMIN) ===");
        logger.info("Creando usuario: {}", usuario.getEmail());
        
        try {
            UsuarioResponse nuevoUsuario = usuarioService.createUser(usuario);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Usuario creado correctamente");
            response.put("user", nuevoUsuario);
            
            logger.info("Usuario creado exitosamente. ID: {}", nuevoUsuario.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (RuntimeException e) {
            logger.error("Error al crear usuario: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("CREATE_USER_ERROR", "Error al crear usuario: " + e.getMessage()));
        }
    }

    // Actualizar usuario
    @PutMapping("/usuarios/{id}")
    public ResponseEntity<?> updateUsuario(@PathVariable Long id,
                                         @RequestBody Usuario usuarioDetails) {
        logger.info("=== UPDATE USUARIO ===");
        logger.info("Actualizando usuario ID: {}", id);
        
        try {
            UsuarioResponse updatedUser = usuarioService.updateUser(id, usuarioDetails);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Usuario actualizado correctamente");
            response.put("user", updatedUser);
            
            logger.info("Usuario actualizado exitosamente. ID: {}", id);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            logger.error("Error al actualizar usuario: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("UPDATE_USER_ERROR", "Error al actualizar usuario: " + e.getMessage()));
        }
    }

    // Eliminar usuario
    @DeleteMapping("/usuarios/{id}")
    public ResponseEntity<?> deleteUsuario(@PathVariable Long id) {
        logger.info("=== DELETE USUARIO ===");
        logger.info("Eliminando usuario ID: {}", id);
        
        try {
            usuarioService.deleteUser(id);
            
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "Usuario eliminado correctamente");
            
            logger.info("Usuario eliminado exitosamente. ID: {}", id);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            logger.error("Error al eliminar usuario: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("DELETE_USER_ERROR", "Error al eliminar usuario: " + e.getMessage()));
        }
    }

    // Cambiar estado de usuario (activar/desactivar)
    @PatchMapping("/usuarios/{id}/estado")
    public ResponseEntity<?> changeUserStatus(@PathVariable Long id,
                                            @RequestBody Map<String, String> statusRequest) {
        logger.info("=== CHANGE USER STATUS ===");
        logger.info("Cambiando estado del usuario ID: {}", id);
        
        try {
            String nuevoEstado = statusRequest.get("estado");
            logger.info("Nuevo estado: {}", nuevoEstado);
            
            UsuarioResponse updatedUser = usuarioService.changeStatus(id, nuevoEstado);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Estado del usuario actualizado correctamente");
            response.put("user", updatedUser);
            
            logger.info("Estado actualizado exitosamente para usuario ID: {}", id);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            logger.error("Error al cambiar estado: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("CHANGE_STATUS_ERROR", "Error al cambiar estado: " + e.getMessage()));
        }
    }

    // Cambiar rol de usuario
    @PatchMapping("/usuarios/{id}/rol")
    public ResponseEntity<?> changeUserRole(@PathVariable Long id,
                                          @RequestBody Map<String, String> roleRequest) {
        logger.info("=== CHANGE USER ROLE ===");
        logger.info("Cambiando rol del usuario ID: {}", id);
        
        try {
            String nuevoRol = roleRequest.get("rol");
            logger.info("Nuevo rol: {}", nuevoRol);
            
            UsuarioResponse updatedUser = usuarioService.changeRole(id, nuevoRol);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Rol del usuario actualizado correctamente");
            response.put("user", updatedUser);
            
            logger.info("Rol actualizado exitosamente para usuario ID: {}", id);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            logger.error("Error al cambiar rol: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("CHANGE_ROLE_ERROR", "Error al cambiar rol: " + e.getMessage()));
        }
    }

    // Obtener estadísticas de usuarios
    @GetMapping("/usuarios/estadisticas")
    public ResponseEntity<?> getUserStats() {
        logger.info("=== GET USER STATS ===");
        
        try {
            Map<String, Object> stats = usuarioService.getUserStatistics();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("estadisticas", stats);
            
            logger.info("Estadísticas obtenidas exitosamente");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Error al obtener estadísticas: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("STATS_ERROR", "Error al obtener estadísticas: " + e.getMessage()));
        }
    }

    // Buscar usuarios por nombre
    @GetMapping("/usuarios/buscar")
    public ResponseEntity<?> searchUsuarios(@RequestParam String nombre) {
        logger.info("=== SEARCH USUARIOS ===");
        logger.info("Buscando usuarios con nombre: {}", nombre);
        
        try {
            List<UsuarioResponse> usuarios = usuarioService.searchByNombre(nombre);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("count", usuarios.size());
            response.put("usuarios", usuarios);
            
            logger.info("Encontrados {} usuarios", usuarios.size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Error al buscar usuarios: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(createErrorResponse("SEARCH_ERROR", "Error al buscar usuarios: " + e.getMessage()));
        }
    }

    private Map<String, String> createErrorResponse(String error, String message) {
        Map<String, String> errorResponse = new HashMap<>();
        errorResponse.put("success", "false");
        errorResponse.put("error", error);
        errorResponse.put("message", message);
        return errorResponse;
    }
}