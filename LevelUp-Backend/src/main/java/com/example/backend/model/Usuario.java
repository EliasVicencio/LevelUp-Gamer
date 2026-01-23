package com.example.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Entidad que representa un usuario del sistema")
public class Usuario {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del usuario", example = "1")
    private Long id;
    
    @Column(nullable = false, length = 100)
    @Schema(description = "Nombre completo del usuario", example = "Juan Pérez")
    private String nombre;
    
    @Column(nullable = false, unique = true, length = 100)
    @Schema(description = "Email del usuario", example = "juan.perez@ejemplo.com")
    private String email;
    
    @Column(nullable = false, length = 255)
    @Schema(description = "Contraseña del usuario (encriptada)", example = "$2a$10$hashedPassword")
    private String password;
    
    @Column(length = 20)
    @Schema(description = "Número de teléfono", example = "+1234567890")
    private String telefono;
    
    @Column(columnDefinition = "TEXT")
    @Schema(description = "Dirección de residencia", example = "Calle Principal 123, Ciudad, País")
    private String direccion;
    
    @Column(nullable = false, length = 20)
    @Schema(description = "Rol del usuario", example = "cliente", allowableValues = {"cliente", "admin", "moderador"})
    private String rol = "cliente"; // cliente, admin, moderador
    
    @Column(nullable = false, length = 20)
    @Schema(description = "Estado del usuario", example = "activo", allowableValues = {"activo", "inactivo", "bloqueado"})
    private String estado = "activo"; // activo, inactivo, bloqueado
    
    @Column(name = "fecha_registro", nullable = false)
    @Schema(description = "Fecha y hora de registro", example = "2024-01-15T10:30:00")
    private LocalDateTime fechaRegistro;
    
    @Column(name = "ultimo_acceso")
    @Schema(description = "Fecha y hora del último acceso", example = "2024-01-20T14:25:00")
    private LocalDateTime ultimoAcceso;
    
    // AÑADE ESTA RELACIÓN
    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Schema(description = "Lista de pedidos realizados por el usuario")
    private List<Pedido> pedidos = new ArrayList<>();
}