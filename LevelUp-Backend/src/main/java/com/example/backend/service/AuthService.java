package com.example.backend.service;

import com.example.backend.dto.AuthResponse;
import com.example.backend.dto.LoginRequest;
import com.example.backend.dto.UsuarioResponse;
import com.example.backend.model.Usuario;
import com.example.backend.repository.UsuarioRepository;
import com.example.backend.security.CustomUserDetailsService;
import com.example.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);
    
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService customUserDetailsService;
    
    public AuthResponse login(LoginRequest request) {
        logger.info("Intento de login para: {}", request.getEmail());
        
        try {
            // 1. Autenticar usando AuthenticationManager
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.getEmail(),
                    request.getPassword()
                )
            );
            
            // 2. Establecer autenticación en el contexto
            SecurityContextHolder.getContext().setAuthentication(authentication);
            
            // 3. Obtener usuario desde la base de datos
            Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            // 4. Actualizar último acceso
            usuario.setUltimoAcceso(LocalDateTime.now());
            usuarioRepository.save(usuario);
            
            // 5. Obtener UserDetails para generar token
            UserDetails userDetails = customUserDetailsService.loadUserByUsername(request.getEmail());
            
            // 6. Generar token JWT
            String jwtToken = jwtService.generateToken(userDetails);
            
            // 7. Convertir a respuesta
            UsuarioResponse userResponse = convertToResponse(usuario);
            
            logger.info("Login exitoso para: {}", request.getEmail());
            
            return new AuthResponse(jwtToken, userResponse);
            
        } catch (Exception e) {
            logger.error("Error en login para {}: {}", request.getEmail(), e.getMessage());
            throw new RuntimeException("Credenciales inválidas: " + e.getMessage());
        }
    }
    
    public Map<String, Object> verifyToken(String token) {
        try {
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            
            String email = jwtService.extractUsername(token);
            Usuario usuario = usuarioRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
            
            // Verificar que el token sea válido para este usuario
            UserDetails userDetails = customUserDetailsService.loadUserByUsername(email);
            
            if (!jwtService.isTokenValid(token, userDetails)) {
                throw new RuntimeException("Token inválido");
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("valid", true);
            response.put("email", email);
            response.put("role", usuario.getRol());
            response.put("user", convertToResponse(usuario));
            
            return response;
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("valid", false);
            response.put("error", e.getMessage());
            return response;
        }
    }
    
    public void logout() {
        SecurityContextHolder.clearContext();
    }
    
    private UsuarioResponse convertToResponse(Usuario usuario) {
        UsuarioResponse response = new UsuarioResponse();
        response.setId(usuario.getId());
        response.setNombre(usuario.getNombre());
        response.setEmail(usuario.getEmail());
        response.setTelefono(usuario.getTelefono());
        response.setDireccion(usuario.getDireccion());
        response.setFechaRegistro(usuario.getFechaRegistro());
        response.setUltimoAcceso(usuario.getUltimoAcceso());
        response.setEstado(usuario.getEstado());
        response.setRol(usuario.getRol());
        return response;
    }
}