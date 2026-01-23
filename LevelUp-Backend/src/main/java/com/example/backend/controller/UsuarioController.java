package com.example.backend.controller;

import com.example.backend.dto.PasswordChangeRequest;
import com.example.backend.dto.UsuarioResponse;
import com.example.backend.model.Usuario;
import com.example.backend.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class UsuarioController {
    
    private static final Logger logger = LoggerFactory.getLogger(UsuarioController.class);
    
    private final UsuarioService usuarioService;
    
    // Obtener perfil del usuario actual
    @GetMapping("/perfil")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getPerfil() {
        logger.info("=== GET PERFIL ===");
        
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String email = auth.getName();
            
            logger.info("Buscando perfil para usuario: {}", email);
            
            // Buscar usuario por email
            Optional<UsuarioResponse> usuarioOpt = usuarioService.findAll().stream()
                    .filter(u -> u.getEmail().equals(email))
                    .findFirst();
            
            if (usuarioOpt.isPresent()) {
                UsuarioResponse usuario = usuarioOpt.get();
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("user", usuario);
                return ResponseEntity.ok(response);
            } else {
                logger.warn("Usuario no encontrado: {}", email);
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("success", "false");
                errorResponse.put("error", "USER_NOT_FOUND");
                errorResponse.put("message", "Usuario no encontrado");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }
                    
        } catch (Exception e) {
            logger.error("Error al obtener perfil: {}", e.getMessage(), e);
            
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("success", "false");
            errorResponse.put("error", "PROFILE_ERROR");
            errorResponse.put("message", "Error al obtener perfil: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }
    }
    
    // Actualizar perfil
    @PutMapping("/perfil")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> updatePerfil(@RequestBody Usuario usuarioDetails) {
        logger.info("=== UPDATE PERFIL ===");
        
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String email = auth.getName();
            
            // Buscar ID del usuario
            Long userId = usuarioService.findAll().stream()
                    .filter(u -> u.getEmail().equals(email))
                    .findFirst()
                    .map(UsuarioResponse::getId)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            logger.info("Actualizando perfil para usuario ID: {}", userId);
            
            UsuarioResponse updatedUser = usuarioService.updateProfile(userId, usuarioDetails);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Perfil actualizado correctamente");
            response.put("user", updatedUser);
            
            logger.info("Perfil actualizado exitosamente para usuario ID: {}", userId);
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            logger.error("Error al actualizar perfil: {}", e.getMessage(), e);
            
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("success", "false");
            errorResponse.put("error", "UPDATE_ERROR");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }
    }
    
    // Cambiar contraseña
    @PutMapping("/cambiar-password")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> changePassword(@RequestBody PasswordChangeRequest passwordRequest) {
        logger.info("=== CAMBIAR PASSWORD ===");
        
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String email = auth.getName();
            
            // Buscar ID del usuario
            Long userId = usuarioService.findAll().stream()
                    .filter(u -> u.getEmail().equals(email))
                    .findFirst()
                    .map(UsuarioResponse::getId)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            logger.info("Cambiando contraseña para usuario ID: {}", userId);
            
            if (!passwordRequest.getNewPassword().equals(passwordRequest.getConfirmPassword())) {
                logger.warn("Contraseñas no coinciden para usuario ID: {}", userId);
                
                Map<String, String> errorResponse = new HashMap<>();
                errorResponse.put("success", "false");
                errorResponse.put("error", "PASSWORD_MISMATCH");
                errorResponse.put("message", "Las contraseñas no coinciden");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
            }
            
            usuarioService.changePassword(userId, passwordRequest.getCurrentPassword(), passwordRequest.getNewPassword());
            
            Map<String, String> response = new HashMap<>();
            response.put("success", "true");
            response.put("message", "Contraseña actualizada correctamente");
            
            logger.info("Contraseña cambiada exitosamente para usuario ID: {}", userId);
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            logger.error("Error al cambiar contraseña: {}", e.getMessage(), e);
            
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("success", "false");
            errorResponse.put("error", "PASSWORD_CHANGE_ERROR");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }
    }
}