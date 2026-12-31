
package com.example.backend.config;

import com.example.backend.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import jakarta.servlet.DispatcherType;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            // CORS centralizado en CorsConfig.java
            .cors(Customizer.withDefaults())

            // API REST con autenticacion JWT
            .csrf(AbstractHttpConfigurer::disable)

            .authorizeHttpRequests(auth -> auth

                // Permitir el procesamiento interno de errores
                .dispatcherTypeMatchers(DispatcherType.ERROR)
                    .permitAll()

                // Solicitudes preflight de CORS
                .requestMatchers(HttpMethod.OPTIONS, "/**")
                    .permitAll()

                // Autenticacion publica
                .requestMatchers(HttpMethod.POST,
                    "/api/auth/login",
                    "/api/auth/register",
                    "/api/admin/auth/login"
                ).permitAll()

                // Health check
                .requestMatchers(HttpMethod.GET,
                    "/api/auth/health",
                    "/api/health",
                    "/actuator/health"
                ).permitAll()

                // Consulta publica de productos
                .requestMatchers(HttpMethod.GET,
                    "/api/productos",
                    "/api/productos/**"
                ).permitAll()

                // Gestion de productos: solo administradores
                .requestMatchers(
                    "/api/productos",
                    "/api/productos/**"
                ).hasRole("ADMIN")

                // Envio publico del formulario de contacto
                .requestMatchers(HttpMethod.POST,
                    "/api/contacto"
                ).permitAll()

                // Gestion de contactos: solo administradores
                .requestMatchers(
                    "/api/contacto",
                    "/api/contacto/**"
                ).hasRole("ADMIN")

                // Swagger y OpenAPI
                .requestMatchers(
                    "/swagger-ui/**",
                    "/v3/api-docs/**",
                    "/swagger-ui.html",
                    "/webjars/**"
                ).permitAll()

                // Administracion
                .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")

                // Listados generales de pedidos:
                // solo administradores
                .requestMatchers(HttpMethod.GET,
                    "/api/pedidos",
                    "/api/pedidos/estado/**"
                ).hasRole("ADMIN")

                // Operaciones de pedidos:
                // requieren autenticacion
                .requestMatchers(
                    "/api/pedidos",
                    "/api/pedidos/**"
                ).authenticated()

                // Resto de endpoints:
                // esta regla debe estar siempre al final
                .anyRequest().authenticated()
            )

            // No utilizar sesiones HTTP
            .sessionManagement(session -> session
                .sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            // Respuestas de seguridad
            .exceptionHandling(exception -> exception
                .authenticationEntryPoint(
                    (request, response, authException) ->
                        response.setStatus(401)
                )
                .accessDeniedHandler(
                    (request, response, accessDeniedException) ->
                        response.setStatus(403)
                )
            )

            .authenticationProvider(authenticationProvider())

            .addFilterBefore(
                jwtAuthFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider authProvider =
                new DaoAuthenticationProvider(userDetailsService);

        authProvider.setPasswordEncoder(passwordEncoder());

        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config
    ) throws Exception {

        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }
}
