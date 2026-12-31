package com.example.backend.security;

import com.example.backend.model.Usuario;
import com.example.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    private static final Set<String> VALID_ROLES =
            Set.of("CLIENTE", "ADMIN", "MODERADOR");

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() ->
                    new UsernameNotFoundException(
                        "Usuario no encontrado"
                    )
                );

        return buildUserDetails(usuario);
    }

    public UserDetails loadUserForRegistration(String email)
            throws UsernameNotFoundException {

        return loadUserByUsername(email);
    }

    private UserDetails buildUserDetails(Usuario usuario) {

        String rol = usuario.getRol() == null
                ? ""
                : usuario.getRol().trim()
                    .toUpperCase(Locale.ROOT);

        if (!VALID_ROLES.contains(rol)) {
            throw new UsernameNotFoundException(
                    "Rol de usuario no valido"
            );
        }

        boolean activo =
                "activo".equalsIgnoreCase(usuario.getEstado());

        boolean bloqueado =
                "bloqueado".equalsIgnoreCase(usuario.getEstado());

        return User.withUsername(usuario.getEmail())
                .password(usuario.getPassword())
                .roles(rol)
                .disabled(!activo)
                .accountLocked(bloqueado)
                .accountExpired(false)
                .credentialsExpired(false)
                .build();
    }
}