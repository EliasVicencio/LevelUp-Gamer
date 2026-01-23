package com.example.backend.controller;

import com.example.backend.dto.LoginRequest;
import com.example.backend.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/auth")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
@Tag(name = "Admin Authentication", description = "Endpoints para autenticación de administradores")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAuthController {
    
    private final AuthService authService;
    
    @PostMapping("/login")
    @Operation(summary = "Login de administrador", description = "Autentica un administrador con email y contraseña")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Login exitoso"),
        @ApiResponse(responseCode = "401", description = "Credenciales inválidas")
    })
    public ResponseEntity<?> adminLogin(@RequestBody LoginRequest loginRequest) {
        try {
            // Reutilizamos el mismo login, pero solo funcionará si el usuario tiene rol ADMIN
            return ResponseEntity.ok(authService.login(loginRequest));
        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "CREDENTIALS_INVALID");
            errorResponse.put("message", "Credenciales de administrador inválidas");
            return ResponseEntity.status(401).body(errorResponse);
        }
    }
    
    @PostMapping("/logout")
    @Operation(summary = "Logout de administrador", description = "Cierra la sesión del administrador")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Logout exitoso")
    })
    public ResponseEntity<?> adminLogout() {
        authService.logout();
        return ResponseEntity.ok("Logout exitoso");
    }
    
    @GetMapping("/verify")
    @Operation(summary = "Verificar token de administrador", description = "Verifica si el token de administrador es válido")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Token válido"),
        @ApiResponse(responseCode = "401", description = "Token inválido")
    })
    public ResponseEntity<?> verifyAdmin(@RequestHeader("Authorization") String token) {
        try {
            Map<String, Object> verification = authService.verifyToken(token);
            
            if (Boolean.TRUE.equals(verification.get("valid"))) {
                String role = (String) verification.get("role");
                if ("ADMIN".equals(role)) {
                    return ResponseEntity.ok(verification);
                } else {
                    return ResponseEntity.status(403).body("Acceso denegado: se requiere rol ADMIN");
                }
            } else {
                return ResponseEntity.status(401).body(verification);
            }
        } catch (Exception e) {
            return ResponseEntity.status(401).body("Token inválido");
        }
    }
}