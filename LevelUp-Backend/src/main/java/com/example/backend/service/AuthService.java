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
import org.springframework.security.authentication.BadCredentialsException;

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
    return authenticateUser(request, false);
}

    public AuthResponse adminLogin(LoginRequest request) {
        return authenticateUser(request, true);
    }

    private AuthResponse authenticateUser(
            LoginRequest request,
            boolean requireAdmin
    ) {

        Authentication authentication =
                authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                    )
                );

        UserDetails userDetails =
                (UserDetails) authentication.getPrincipal();

        // Validar permisos antes de generar el token
        if (requireAdmin) {
            boolean isAdmin = authentication.getAuthorities()
                    .stream()
                    .anyMatch(authority ->
                        "ROLE_ADMIN".equals(authority.getAuthority())
                    );

            if (!isAdmin) {
                throw new BadCredentialsException(
                        "Credenciales de administrador invalidas"
                );
            }
        }

        Usuario usuario = usuarioRepository
                .findByEmail(userDetails.getUsername())
                .orElseThrow(() ->
                    new BadCredentialsException(
                        "Credenciales invalidas"
                    )
                );

        // Actualizar ultimo acceso
        usuario.setUltimoAcceso(LocalDateTime.now());
        usuarioRepository.save(usuario);

        // Generar token JWT
        String jwtToken = jwtService.generateToken(userDetails);

        UsuarioResponse userResponse = convertToResponse(usuario);

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);

        logger.info("Login exitoso para: {}", usuario.getEmail());

        return new AuthResponse(jwtToken, userResponse);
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