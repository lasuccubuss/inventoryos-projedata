package com.projedata.inventory.service;

import com.projedata.inventory.dto.DTOs.*;
import com.projedata.inventory.model.RawMaterial;
import com.projedata.inventory.repository.RawMaterialRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RawMaterialService {

    private final RawMaterialRepository repository;

    public List<RawMaterialResponse> findAll() {
        return repository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public RawMaterialResponse findById(Long id) {
        return toResponse(getOrThrow(id));
    }

    @Transactional
    public RawMaterialResponse create(RawMaterialRequest request) {
        RawMaterial entity = new RawMaterial();
        entity.setName(request.getName());
        entity.setStockQuantity(request.getStockQuantity());
        return toResponse(repository.save(entity));
    }

    @Transactional
    public RawMaterialResponse update(Long id, RawMaterialRequest request) {
        RawMaterial entity = getOrThrow(id);
        entity.setName(request.getName());
        entity.setStockQuantity(request.getStockQuantity());
        return toResponse(repository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        getOrThrow(id);
        repository.deleteById(id);
    }

    private RawMaterial getOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Raw material not found with id: " + id));
    }

    public RawMaterialResponse toResponse(RawMaterial rm) {
        return new RawMaterialResponse(rm.getId(), rm.getName(), rm.getStockQuantity());
    }
}
