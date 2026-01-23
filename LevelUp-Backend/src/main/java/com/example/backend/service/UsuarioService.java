package com.example.backend.service;

import com.example.backend.dto.UsuarioResponse;
import com.example.backend.model.Usuario;
import com.example.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class UsuarioService {

    private static final Logger logger = LoggerFactory.getLogger(UsuarioService.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public Optional<UsuarioResponse> authenticate(String email, String password) {
        logger.debug("Autenticando usuario: {}", email);
        
        return usuarioRepository.findByEmail(email)
                .filter(usuario -> {
                    boolean passwordMatches = passwordEncoder.matches(password, usuario.getPassword());
                    if (passwordMatches) {
                        usuario.setUltimoAcceso(LocalDateTime.now());
                        usuarioRepository.save(usuario);
                        logger.info("Usuario autenticado exitosamente: {}", email);
                    } else {
                        logger.warn("Contraseña incorrecta para: {}", email);
                    }
                    return passwordMatches;
                })
                .map(this::convertToResponse);
    }

    public UsuarioResponse register(Usuario usuario) {
        logger.info("Registrando nuevo usuario: {}", usuario.getEmail());
        
        if (usuarioRepository.existsByEmail(usuario.getEmail())) {
            logger.error("Email ya registrado: {}", usuario.getEmail());
            throw new RuntimeException("El email '" + usuario.getEmail() + "' ya está registrado");
        }
        
        // Encriptar contraseña
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        
        if (usuario.getFechaRegistro() == null) {
            usuario.setFechaRegistro(LocalDateTime.now());
        }
        
        if (usuario.getUltimoAcceso() == null) {
            usuario.setUltimoAcceso(LocalDateTime.now());
        }
        
        if (usuario.getEstado() == null || usuario.getEstado().isEmpty()) {
            usuario.setEstado("ACTIVO");
        }
        
        if (usuario.getRol() == null || usuario.getRol().isEmpty()) {
            usuario.setRol("USER");
        }
        
        logger.debug("Guardando usuario en la base de datos...");
        Usuario savedUser = usuarioRepository.save(usuario);
        logger.info("Usuario registrado exitosamente. ID: {}, Email: {}", savedUser.getId(), savedUser.getEmail());
        
        return convertToResponse(savedUser);
    }

    public UsuarioResponse createUser(Usuario usuario) {
        logger.info("Creando nuevo usuario (admin): {}", usuario.getEmail());
        return register(usuario);
    }

    public void changePassword(Long userId, String currentPassword, String newPassword) {
        logger.info("Cambiando contraseña para usuario ID: {}", userId);
        
        Usuario usuario = usuarioRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado para cambiar contraseña: {}", userId);
                    return new RuntimeException("Usuario no encontrado");
                });

        if (!passwordEncoder.matches(currentPassword, usuario.getPassword())) {
            logger.error("Contraseña actual incorrecta para usuario ID: {}", userId);
            throw new RuntimeException("La contraseña actual es incorrecta");
        }

        usuario.setPassword(passwordEncoder.encode(newPassword));
        usuarioRepository.save(usuario);
        logger.info("Contraseña cambiada exitosamente para usuario ID: {}", userId);
    }

    // Resto de métodos permanecen igual, solo actualizar donde use contraseñas
    // ... (los demás métodos de tu UsuarioService original)

    public List<UsuarioResponse> findAll() {
        logger.debug("Obteniendo todos los usuarios");
        return usuarioRepository.findAll().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public Optional<UsuarioResponse> findById(Long id) {
        logger.debug("Buscando usuario por ID: {}", id);
        return usuarioRepository.findById(id)
                .map(this::convertToResponse);
    }

    public UsuarioResponse updateProfile(Long userId, Usuario usuarioDetails) {
        logger.info("Actualizando perfil del usuario ID: {}", userId);
        
        Usuario usuario = usuarioRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado: {}", userId);
                    return new RuntimeException("Usuario no encontrado");
                });

        if (usuarioDetails.getNombre() != null) {
            usuario.setNombre(usuarioDetails.getNombre());
        }
        if (usuarioDetails.getTelefono() != null) {
            usuario.setTelefono(usuarioDetails.getTelefono());
        }
        if (usuarioDetails.getDireccion() != null) {
            usuario.setDireccion(usuarioDetails.getDireccion());
        }

        Usuario updatedUser = usuarioRepository.save(usuario);
        logger.info("Perfil actualizado exitosamente para usuario ID: {}", userId);
        
        return convertToResponse(updatedUser);
    }

    public UsuarioResponse updateUser(Long id, Usuario usuarioDetails) {
        logger.info("Actualizando usuario (admin) ID: {}", id);
        
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado: {}", id);
                    return new RuntimeException("Usuario no encontrado");
                });

        if (usuarioDetails.getNombre() != null) {
            usuario.setNombre(usuarioDetails.getNombre());
        }
        if (usuarioDetails.getEmail() != null) {
            usuario.setEmail(usuarioDetails.getEmail());
        }
        if (usuarioDetails.getTelefono() != null) {
            usuario.setTelefono(usuarioDetails.getTelefono());
        }
        if (usuarioDetails.getDireccion() != null) {
            usuario.setDireccion(usuarioDetails.getDireccion());
        }
        
        if (usuarioDetails.getRol() != null) {
            usuario.setRol(usuarioDetails.getRol());
        }
        if (usuarioDetails.getEstado() != null) {
            usuario.setEstado(usuarioDetails.getEstado());
        }

        Usuario updatedUser = usuarioRepository.save(usuario);
        logger.info("Usuario actualizado exitosamente. ID: {}", id);
        
        return convertToResponse(updatedUser);
    }

    public void deleteUser(Long id) {
        logger.info("Eliminando usuario ID: {}", id);
        
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado para eliminar: {}", id);
                    return new RuntimeException("Usuario no encontrado");
                });
        
        if ("ADMIN".equals(usuario.getRol())) {
            logger.error("No se puede eliminar usuario administrador. ID: {}", id);
            throw new RuntimeException("No se puede eliminar un usuario administrador");
        }
        
        usuarioRepository.delete(usuario);
        logger.info("Usuario eliminado exitosamente. ID: {}", id);
    }

    public UsuarioResponse changeStatus(Long id, String nuevoEstado) {
        logger.info("Cambiando estado del usuario ID: {} a {}", id, nuevoEstado);
        
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado para cambiar estado: {}", id);
                    return new RuntimeException("Usuario no encontrado");
                });

        if (!List.of("ACTIVO", "INACTIVO", "BLOQUEADO").contains(nuevoEstado)) {
            logger.error("Estado no válido: {}", nuevoEstado);
            throw new RuntimeException("Estado no válido. Debe ser: ACTIVO, INACTIVO o BLOQUEADO");
        }

        usuario.setEstado(nuevoEstado);
        Usuario updatedUser = usuarioRepository.save(usuario);
        logger.info("Estado cambiado exitosamente para usuario ID: {}", id);
        
        return convertToResponse(updatedUser);
    }

    public UsuarioResponse changeRole(Long id, String nuevoRol) {
        logger.info("Cambiando rol del usuario ID: {} a {}", id, nuevoRol);
        
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado para cambiar rol: {}", id);
                    return new RuntimeException("Usuario no encontrado");
                });

        if (!List.of("USER", "ADMIN").contains(nuevoRol.toUpperCase())) {
            logger.error("Rol no válido: {}", nuevoRol);
            throw new RuntimeException("Rol no válido. Debe ser: USER o ADMIN");
        }

        usuario.setRol(nuevoRol.toUpperCase());
        Usuario updatedUser = usuarioRepository.save(usuario);
        logger.info("Rol cambiado exitosamente para usuario ID: {}", id);
        
        return convertToResponse(updatedUser);
    }

    public Map<String, Object> getUserStatistics() {
        logger.debug("Calculando estadísticas de usuarios");
        
        List<Usuario> allUsers = usuarioRepository.findAll();
        
        long totalUsuarios = allUsers.size();
        long usuariosActivos = allUsers.stream().filter(u -> "ACTIVO".equals(u.getEstado())).count();
        long administradores = allUsers.stream().filter(u -> "ADMIN".equalsIgnoreCase(u.getRol())).count();
        long usuariosNormales = allUsers.stream().filter(u -> "USER".equalsIgnoreCase(u.getRol())).count();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsuarios", totalUsuarios);
        stats.put("usuariosActivos", usuariosActivos);
        stats.put("administradores", administradores);
        stats.put("usuariosNormales", usuariosNormales);
        stats.put("usuariosInactivos", totalUsuarios - usuariosActivos);
        
        logger.info("Estadísticas calculadas: {} usuarios totales", totalUsuarios);
        return stats;
    }

    public List<UsuarioResponse> searchByNombre(String nombre) {
        logger.debug("Buscando usuarios por nombre: {}", nombre);
        return usuarioRepository.findByNombreContainingIgnoreCase(nombre).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<UsuarioResponse> findByRol(String rol) {
        logger.debug("Buscando usuarios por rol: {}", rol);
        return usuarioRepository.findByRol(rol).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public void deleteById(Long id) {
        logger.info("Eliminando usuario por ID: {}", id);
        if (!usuarioRepository.existsById(id)) {
            logger.error("Usuario no encontrado: {}", id);
            throw new RuntimeException("Usuario no encontrado");
        }
        usuarioRepository.deleteById(id);
        logger.info("Usuario eliminado: {}", id);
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