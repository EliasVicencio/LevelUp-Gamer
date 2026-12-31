package com.example.backend.controller;

import com.example.backend.dto.AuthResponse;
import com.example.backend.dto.LoginRequest;
import com.example.backend.dto.RegisterRequest;
import com.example.backend.dto.UsuarioResponse;
import com.example.backend.model.Usuario;
import com.example.backend.security.CustomUserDetailsService;
import com.example.backend.security.JwtService;
import com.example.backend.service.AuthService;
import com.example.backend.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Endpoints para autenticación de usuarios")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;
    private final UsuarioService usuarioService;
    private final CustomUserDetailsService customUserDetailsService;
    private final JwtService jwtService;

    @PostMapping("/login")
    @Operation(summary = "Login de usuario", description = "Autentica un usuario con email y contraseña")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Login exitoso"),
            @ApiResponse(responseCode = "401", description = "Credenciales inválidas"),
            @ApiResponse(responseCode = "400", description = "Error durante el login")
    })
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        logger.info("=== LOGIN REQUEST ===");
        logger.info("Email: {}", loginRequest.getEmail());

        try {
            AuthResponse response = authService.login(loginRequest);

            Map<String, Object> successResponse = new HashMap<>();
            successResponse.put("success", true);
            successResponse.put("message", "Login exitoso");
            successResponse.put("token", response.getToken());
            successResponse.put("user", response.getUser());
            successResponse.put("timestamp", LocalDateTime.now());

            return ResponseEntity.ok(successResponse);

        } catch (Exception e) {
            logger.error("Error durante el login: {}", e.getMessage());

            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("success", "false");
            errorResponse.put("error", "CREDENTIALS_INVALID");
            errorResponse.put("message", "El email o contraseña son incorrectos");
            return ResponseEntity.status(401).body(errorResponse);
        }
    }

    @PostMapping("/register")
    @Operation(summary = "Registro de usuario", description = "Registra un nuevo usuario en el sistema")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Registro exitoso"),
            @ApiResponse(responseCode = "400", description = "Error en los datos"),
            @ApiResponse(responseCode = "409", description = "Email ya registrado")
    })
    public ResponseEntity<?> register(@RequestBody RegisterRequest registerRequest) {
        logger.info("=== REGISTER REQUEST ===");
        logger.info("Email: {}", registerRequest.getEmail());
        logger.info("Nombre: {}", registerRequest.getNombre());

        Map<String, Object> response = new HashMap<>();

        try {
            // Validaciones (mantén las mismas)
            if (registerRequest.getNombre() == null || registerRequest.getNombre().trim().isEmpty()) {
                response.put("success", false);
                response.put("error", "VALIDATION_ERROR");
                response.put("message", "El nombre es obligatorio");
                return ResponseEntity.badRequest().body(response);
            }

            if (registerRequest.getEmail() == null || registerRequest.getEmail().trim().isEmpty()) {
                response.put("success", false);
                response.put("error", "VALIDATION_ERROR");
                response.put("message", "El email es obligatorio");
                return ResponseEntity.badRequest().body(response);
            }

            if (registerRequest.getPassword() == null || registerRequest.getPassword().trim().isEmpty()) {
                response.put("success", false);
                response.put("error", "VALIDATION_ERROR");
                response.put("message", "La contraseña es obligatoria");
                return ResponseEntity.badRequest().body(response);
            }

            String emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
            if (!registerRequest.getEmail().matches(emailRegex)) {
                response.put("success", false);
                response.put("error", "VALIDATION_ERROR");
                response.put("message", "El formato del email no es válido");
                return ResponseEntity.badRequest().body(response);
            }

            if (!registerRequest.getPassword().equals(registerRequest.getConfirmPassword())) {
                response.put("success", false);
                response.put("error", "VALIDATION_ERROR");
                response.put("message", "Las contraseñas no coinciden");
                return ResponseEntity.badRequest().body(response);
            }

            if (registerRequest.getPassword().length() < 6) {
                response.put("success", false);
                response.put("error", "VALIDATION_ERROR");
                response.put("message", "La contraseña debe tener al menos 6 caracteres");
                return ResponseEntity.badRequest().body(response);
            }

            // Crear usuario
            Usuario nuevoUsuario = new Usuario();
            nuevoUsuario.setRol("cliente");
            nuevoUsuario.setEstado("activo");
            nuevoUsuario.setNombre(registerRequest.getNombre().trim());
            nuevoUsuario.setEmail(registerRequest.getEmail().toLowerCase().trim());
            nuevoUsuario.setPassword(registerRequest.getPassword()); // Se encriptará en el servicio
            nuevoUsuario
                    .setTelefono(registerRequest.getTelefono() != null ? registerRequest.getTelefono().trim() : null);
            nuevoUsuario.setDireccion(
                    registerRequest.getDireccion() != null ? registerRequest.getDireccion().trim() : null);

            // Registrar usuario
            UsuarioResponse userResponse = usuarioService.register(nuevoUsuario);

            // Generar token manualmente SIN hacer login
            UserDetails userDetails =
                customUserDetailsService.loadUserByUsername(
                        nuevoUsuario.getEmail()
                );
            String jwtToken = jwtService.generateToken(userDetails);

            // Respuesta exitosa
            response.put("success", true);
            response.put("message", "Registro exitoso");
            response.put("token", jwtToken);
            response.put("user", userResponse);
            response.put("timestamp", LocalDateTime.now());

            logger.info("Usuario registrado exitosamente. ID: {}", userResponse.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (RuntimeException e) {
            logger.error("Error en el servicio de registro: {}", e.getMessage());

            String errorMessage =
                e.getMessage() != null ? e.getMessage() : "";
            response.put("success", false);

            if (errorMessage.contains("email") || errorMessage.contains("ya está")) {
                response.put("error", "DUPLICATE_EMAIL");
                response.put("message", "El email ya está registrado");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
            } else {
                response.put("error", "REGISTRATION_ERROR");
                response.put("message", "No fue posible completar el registro");
                return ResponseEntity.badRequest().body(response);
            }

        } catch (Exception e) {
            logger.error("Error inesperado en registro: {}", e.getMessage(), e);

            response.put("success", false);
            response.put("error", "INTERNAL_SERVER_ERROR");
            response.put("message", "Ocurrió un error inesperado. Por favor, intenta nuevamente.");

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout de usuario", description = "Cierra la sesión del usuario")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Logout exitoso")
    })
    public ResponseEntity<?> logout() {
        authService.logout();
        return ResponseEntity.ok("Logout exitoso");
    }

    @GetMapping("/verify")
    @Operation(summary = "Verificar token", description = "Verifica si el token JWT es válido")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Token válido"),
            @ApiResponse(responseCode = "401", description = "Token inválido")
    })
    public ResponseEntity<?> verifyToken(@RequestHeader("Authorization") String token) {
        try {
            Map<String, Object> verification = authService.verifyToken(token);

            if (Boolean.TRUE.equals(verification.get("valid"))) {
                return ResponseEntity.ok(verification);
            } else {
                return ResponseEntity.status(401).body(verification);
            }
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("valid", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(401).body(errorResponse);
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("timestamp", LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }
}