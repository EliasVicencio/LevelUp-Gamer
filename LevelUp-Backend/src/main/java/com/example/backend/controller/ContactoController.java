package com.example.backend.controller;

import com.example.backend.model.Contacto;
import com.example.backend.service.ContactoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/contacto")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Contacto", description = "Endpoints para gestión de mensajes de contacto")
public class ContactoController {
    
    @Autowired
    private ContactoService contactoService;
    
    // Enviar mensaje de contacto
    @PostMapping
    @Operation(summary = "Enviar mensaje de contacto", description = "Crea un nuevo mensaje de contacto")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Mensaje enviado exitosamente"),
        @ApiResponse(responseCode = "400", description = "Error en los datos del mensaje")
    })
    public ResponseEntity<Contacto> enviarMensaje(@RequestBody Contacto contacto) {
        try {
            Contacto savedContacto = contactoService.save(contacto);
            return ResponseEntity.ok(savedContacto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Obtener todos los mensajes (para admin)
    @GetMapping
    @Operation(summary = "Obtener todos los mensajes", description = "Obtiene la lista completa de mensajes de contacto")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Lista de mensajes obtenida exitosamente")
    })
    public ResponseEntity<List<Contacto>> getAllMensajes() {
        List<Contacto> contactos = contactoService.findAll();
        return ResponseEntity.ok(contactos);
    }
    
    // Obtener mensaje por ID
    @GetMapping("/{id}")
    @Operation(summary = "Obtener mensaje por ID", description = "Obtiene un mensaje de contacto específico por su ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Mensaje encontrado"),
        @ApiResponse(responseCode = "404", description = "Mensaje no encontrado")
    })
    public ResponseEntity<Contacto> getMensajeById(@PathVariable Long id) {
        Optional<Contacto> contacto = contactoService.findById(id);
        return contacto.map(ResponseEntity::ok)
                      .orElse(ResponseEntity.notFound().build());
    }
    
    // Obtener mensajes pendientes
    @GetMapping("/pendientes")
    @Operation(summary = "Obtener mensajes pendientes", description = "Obtiene los mensajes de contacto con estado pendiente")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Mensajes pendientes obtenidos exitosamente")
    })
    public ResponseEntity<List<Contacto>> getMensajesPendientes() {
        List<Contacto> pendientes = contactoService.findPendientes();
        return ResponseEntity.ok(pendientes);
    }
    
    // Obtener mensajes por estado
    @GetMapping("/estado/{estado}")
    @Operation(summary = "Obtener mensajes por estado", description = "Obtiene mensajes de contacto filtrados por estado")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Mensajes obtenidos exitosamente"),
        @ApiResponse(responseCode = "400", description = "Estado no válido")
    })
    public ResponseEntity<List<Contacto>> getMensajesPorEstado(@PathVariable String estado) {
        List<Contacto> contactos = contactoService.findByEstado(estado);
        return ResponseEntity.ok(contactos);
    }
    
    // Marcar mensaje como leído
    @PutMapping("/{id}/leido")
    @Operation(summary = "Marcar mensaje como leído", description = "Actualiza el estado de un mensaje a leído")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Mensaje marcado como leído"),
        @ApiResponse(responseCode = "404", description = "Mensaje no encontrado")
    })
    public ResponseEntity<Contacto> marcarComoLeido(@PathVariable Long id) {
        try {
            Contacto contacto = contactoService.marcarComoLeido(id);
            return ResponseEntity.ok(contacto);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // Marcar mensaje como respondido
    @PutMapping("/{id}/respondido")
    @Operation(summary = "Marcar mensaje como respondido", description = "Actualiza el estado de un mensaje a respondido")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Mensaje marcado como respondido"),
        @ApiResponse(responseCode = "404", description = "Mensaje no encontrado")
    })
    public ResponseEntity<Contacto> marcarComoRespondido(@PathVariable Long id) {
        try {
            Contacto contacto = contactoService.marcarComoRespondido(id);
            return ResponseEntity.ok(contacto);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // Eliminar mensaje
    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar mensaje", description = "Elimina un mensaje de contacto por su ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Mensaje eliminado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Mensaje no encontrado")
    })
    public ResponseEntity<?> deleteMensaje(@PathVariable Long id) {
        try {
            contactoService.deleteById(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // Obtener estadísticas (para admin)
    @GetMapping("/estadisticas")
    @Operation(summary = "Obtener estadísticas", description = "Obtiene estadísticas de los mensajes de contacto")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Estadísticas obtenidas exitosamente")
    })
    public ResponseEntity<ContactoService.ContactoStats> getEstadisticas() {
        ContactoService.ContactoStats stats = contactoService.getEstadisticas();
        return ResponseEntity.ok(stats);
    }
    
    // Buscar mensajes por nombre
    @GetMapping("/buscar")
    @Operation(summary = "Buscar mensajes por nombre", description = "Busca mensajes de contacto por nombre del remitente")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Búsqueda completada exitosamente")
    })
    public ResponseEntity<List<Contacto>> buscarPorNombre(@RequestParam String nombre) {
        List<Contacto> contactos = contactoService.buscarPorNombre(nombre);
        return ResponseEntity.ok(contactos);
    }
}