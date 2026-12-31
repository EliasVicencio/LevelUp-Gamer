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

import java.util.Map;

@RestController
@RequestMapping("/api/admin/auth")
@RequiredArgsConstructor
@Tag(
    name = "Admin Authentication",
    description = "Endpoints para autenticacion de administradores"
)
public class AdminAuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Login de administrador")
    @ApiResponses({
        @ApiResponse(
            responseCode = "200",
            description = "Login exitoso"
        ),
        @ApiResponse(
            responseCode = "401",
            description = "Credenciales invalidas"
        )
    })
    public ResponseEntity<?> adminLogin(
            @RequestBody LoginRequest loginRequest) {

        try {
            return ResponseEntity.ok(
                    authService.adminLogin(loginRequest)
            );

        } catch (Exception e) {
            return ResponseEntity.status(401).body(
                    Map.of(
                        "error", "CREDENTIALS_INVALID",
                        "message",
                        "Credenciales de administrador invalidas"
                    )
            );
        }
    }

    @PostMapping("/logout")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Logout de administrador")
    public ResponseEntity<?> adminLogout() {

        authService.logout();

        return ResponseEntity.ok("Logout exitoso");
    }

    @GetMapping("/verify")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Verificar token de administrador")
    public ResponseEntity<?> verifyAdmin(
            @RequestHeader("Authorization") String token) {

        try {
            Map<String, Object> verification =
                    authService.verifyToken(token);

            if (!Boolean.TRUE.equals(verification.get("valid"))) {
                return ResponseEntity.status(401)
                        .body(verification);
            }

            if (!"ADMIN".equalsIgnoreCase(
                String.valueOf(verification.get("role")))) {
                return ResponseEntity.status(403).body(
                        "Acceso denegado: se requiere rol ADMIN"
                );
            }

            return ResponseEntity.ok(verification);

        } catch (Exception e) {
            return ResponseEntity.status(401)
                    .body("Token invalido");
        }
    }
}