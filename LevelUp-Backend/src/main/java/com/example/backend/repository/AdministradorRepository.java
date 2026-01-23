package com.example.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.backend.model.Administrador;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Administrador Repository", description = "Repositorio para operaciones CRUD de administradores")
public interface AdministradorRepository extends JpaRepository<Administrador, Long>{

}  