package com.example.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import io.swagger.v3.oas.annotations.media.Schema;

@Entity
@Table(name = "contactos")
@Schema(description = "Entidad que representa un mensaje de contacto")
public class Contacto {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del contacto", example = "1")
    private Long id;
    
    @Column(nullable = false, length = 100)
    @Schema(description = "Nombre completo del remitente", example = "Juan Pérez")
    private String nombre;
    
    @Column(nullable = false, length = 100)
    @Schema(description = "Email del remitente", example = "juan.perez@ejemplo.com")
    private String email;
    
    @Column(length = 20)
    @Schema(description = "Número de teléfono del remitente", example = "+1234567890")
    private String telefono;
    
    @Column(nullable = false, columnDefinition = "TEXT")
    @Schema(description = "Mensaje de contacto", example = "Me gustaría obtener más información sobre sus productos.")
    private String mensaje;
    
    @Column(nullable = false)
    @Schema(description = "Fecha y hora en que se envió el mensaje", example = "2024-01-15T10:30:00")
    private LocalDateTime fecha;
    
    @Column(length = 20)
    @Schema(description = "Estado del mensaje", example = "pendiente", allowableValues = {"pendiente", "leido", "respondido"})
    private String estado = "pendiente"; // pendiente, leido, respondido
    
    // Constructores
    public Contacto() {
        this.fecha = LocalDateTime.now();
        this.estado = "pendiente";
    }
    
    public Contacto(String nombre, String email, String telefono, String mensaje) {
        this();
        this.nombre = nombre;
        this.email = email;
        this.telefono = telefono;
        this.mensaje = mensaje;
    }
    
    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }
    
    public String getMensaje() { return mensaje; }
    public void setMensaje(String mensaje) { this.mensaje = mensaje; }
    
    public LocalDateTime getFecha() { return fecha; }
    public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }
    
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    
    @Override
    public String toString() {
        return "Contacto{" +
                "id=" + id +
                ", nombre='" + nombre + '\'' +
                ", email='" + email + '\'' +
                ", telefono='" + telefono + '\'' +
                ", mensaje='" + mensaje + '\'' +
                ", fecha=" + fecha +
                ", estado='" + estado + '\'' +
                '}';
    }
}