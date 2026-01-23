package com.example.backend.service;

import com.example.backend.model.Contacto;
import com.example.backend.repository.ContactoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Service
@Tag(name = "Contacto Service", description = "Servicio para la gestión de contactos")
public class ContactoService {
    
    @Autowired
    private ContactoRepository contactoRepository;
    
    // Guardar nuevo contacto
    @Operation(summary = "Guardar contacto", description = "Guarda un nuevo mensaje de contacto")
    public Contacto save(Contacto contacto) {
        if (contacto.getFecha() == null) {
            contacto.setFecha(LocalDateTime.now());
        }
        if (contacto.getEstado() == null) {
            contacto.setEstado("pendiente");
        }
        return contactoRepository.save(contacto);
    }
    
    // Obtener todos los contactos
    @Operation(summary = "Obtener todos los contactos", description = "Obtiene la lista completa de contactos")
    public List<Contacto> findAll() {
        return contactoRepository.findAll();
    }
    
    // Obtener contacto por ID
    @Operation(summary = "Obtener contacto por ID", description = "Obtiene un contacto específico por su ID")
    public Optional<Contacto> findById(Long id) {
        return contactoRepository.findById(id);
    }
    
    // Obtener contactos por estado
    @Operation(summary = "Obtener contactos por estado", description = "Obtiene contactos filtrados por estado")
    public List<Contacto> findByEstado(String estado) {
        return contactoRepository.findByEstado(estado);
    }
    
    // Obtener contactos por email
    @Operation(summary = "Obtener contactos por email", description = "Obtiene contactos filtrados por email")
    public List<Contacto> findByEmail(String email) {
        return contactoRepository.findByEmail(email);
    }
    
    // Obtener contactos pendientes
    @Operation(summary = "Obtener contactos pendientes", description = "Obtiene los contactos con estado pendiente")
    public List<Contacto> findPendientes() {
        return contactoRepository.findByEstadoOrderByFechaDesc("pendiente");
    }
    
    // ✅ ACTUALIZADO: Obtener contactos recientes
    @Operation(summary = "Obtener contactos recientes", description = "Obtiene los contactos de los últimos 30 días")
    public List<Contacto> findContactosRecientes() {
        LocalDateTime fechaInicio = LocalDateTime.now().minusDays(30);
        return contactoRepository.findContactosRecientes(fechaInicio);
    }
    
    // Resto de métodos permanecen igual...
    @Operation(summary = "Marcar contacto como leído", description = "Actualiza el estado de un contacto a leído")
    public Contacto marcarComoLeido(Long id) {
        Contacto contacto = contactoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contacto no encontrado con ID: " + id));
        contacto.setEstado("leido");
        return contactoRepository.save(contacto);
    }
    
    @Operation(summary = "Marcar contacto como respondido", description = "Actualiza el estado de un contacto a respondido")
    public Contacto marcarComoRespondido(Long id) {
        Contacto contacto = contactoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contacto no encontrado con ID: " + id));
        contacto.setEstado("respondido");
        return contactoRepository.save(contacto);
    }
    
    @Operation(summary = "Eliminar contacto", description = "Elimina un contacto por su ID")
    public void deleteById(Long id) {
        if (!contactoRepository.existsById(id)) {
            throw new RuntimeException("Contacto no encontrado con ID: " + id);
        }
        contactoRepository.deleteById(id);
    }
    
    // Estadísticas de contactos
    @Operation(summary = "Obtener estadísticas", description = "Obtiene estadísticas de los contactos")
    public ContactoStats getEstadisticas() {
        Long total = contactoRepository.count();
        Long pendientes = contactoRepository.countByEstado("pendiente");
        Long leidos = contactoRepository.countByEstado("leido");
        Long respondidos = contactoRepository.countByEstado("respondido");
        
        return new ContactoStats(total, pendientes, leidos, respondidos);
    }
    
    // Buscar contactos por nombre
    @Operation(summary = "Buscar contactos por nombre", description = "Busca contactos por nombre del remitente")
    public List<Contacto> buscarPorNombre(String nombre) {
        return contactoRepository.findByNombreContainingIgnoreCase(nombre);
    }
    
    // Clase interna para estadísticas
    @Tag(name = "Contacto Stats", description = "Estadísticas de contactos")
    public static class ContactoStats {
        private Long total;
        private Long pendientes;
        private Long leidos;
        private Long respondidos;
        
        public ContactoStats(Long total, Long pendientes, Long leidos, Long respondidos) {
            this.total = total;
            this.pendientes = pendientes;
            this.leidos = leidos;
            this.respondidos = respondidos;
        }
        
        // Getters
        public Long getTotal() { return total; }
        public Long getPendientes() { return pendientes; }
        public Long getLeidos() { return leidos; }
        public Long getRespondidos() { return respondidos; }
    }
} 