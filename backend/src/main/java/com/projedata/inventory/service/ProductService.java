package com.projedata.inventory.service;

import com.projedata.inventory.dto.DTOs.*;
import com.projedata.inventory.model.Product;
import com.projedata.inventory.model.ProductRawMaterial;
import com.projedata.inventory.model.RawMaterial;
import com.projedata.inventory.repository.ProductRepository;
import com.projedata.inventory.repository.RawMaterialRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final RawMaterialRepository rawMaterialRepository;

    public List<ProductResponse> findAll() {
        return productRepository.findAllWithRawMaterialsOrderByPriceDesc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public ProductResponse findById(Long id) {
        return toResponse(getOrThrow(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product = productRepository.save(product);
        applyRawMaterials(product, request.getRawMaterials());
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = getOrThrow(id);
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product.getRawMaterials().clear();
        applyRawMaterials(product, request.getRawMaterials());
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        getOrThrow(id);
        productRepository.deleteById(id);
    }

    /**
     * Calculates the production suggestion based on available raw materials.
     * Products are prioritized by price (highest first).
     * A product can only be suggested if ALL its raw materials are available in sufficient quantity.
     */
    public ProductionSuggestionResponse getProductionSuggestion() {
        List<Product> products = productRepository.findAllWithRawMaterialsOrderByPriceDesc();

        // Build a mutable stock map (rawMaterialId -> available quantity)
        Map<Long, Integer> stockMap = rawMaterialRepository.findAll().stream()
                .collect(Collectors.toMap(RawMaterial::getId, RawMaterial::getStockQuantity));

        List<ProductionSuggestionItem> suggestions = new ArrayList<>();

        for (Product product : products) {
            List<ProductRawMaterial> prms = product.getRawMaterials();
            if (prms.isEmpty()) continue;

            // How many units can be produced?
            int maxUnits = Integer.MAX_VALUE;
            for (ProductRawMaterial prm : prms) {
                int available = stockMap.getOrDefault(prm.getRawMaterial().getId(), 0);
                int canMake = available / prm.getRequiredQuantity();
                maxUnits = Math.min(maxUnits, canMake);
            }

            if (maxUnits == 0 || maxUnits == Integer.MAX_VALUE) continue;

            // Consume stock
            for (ProductRawMaterial prm : prms) {
                Long rmId = prm.getRawMaterial().getId();
                stockMap.put(rmId, stockMap.get(rmId) - (maxUnits * prm.getRequiredQuantity()));
            }

            BigDecimal totalValue = product.getPrice().multiply(BigDecimal.valueOf(maxUnits));
            suggestions.add(new ProductionSuggestionItem(
                    product.getId(),
                    product.getName(),
                    product.getPrice(),
                    maxUnits,
                    totalValue
            ));
        }

        BigDecimal grandTotal = suggestions.stream()
                .map(ProductionSuggestionItem::getTotalValue)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new ProductionSuggestionResponse(suggestions, grandTotal);
    }

    // ======== HELPERS ========

    private void applyRawMaterials(Product product, List<ProductRawMaterialRequest> requests) {
        if (requests == null || requests.isEmpty()) return;
        for (ProductRawMaterialRequest req : requests) {
            RawMaterial rm = rawMaterialRepository.findById(req.getRawMaterialId())
                    .orElseThrow(() -> new EntityNotFoundException("Raw material not found: " + req.getRawMaterialId()));
            ProductRawMaterial prm = new ProductRawMaterial();
            prm.setProduct(product);
            prm.setRawMaterial(rm);
            prm.setRequiredQuantity(req.getRequiredQuantity());
            product.getRawMaterials().add(prm);
        }
    }

    private Product getOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + id));
    }

    private ProductResponse toResponse(Product product) {
        List<ProductRawMaterialResponse> prms = product.getRawMaterials().stream()
                .map(prm -> new ProductRawMaterialResponse(
                        prm.getId(),
                        prm.getRawMaterial().getId(),
                        prm.getRawMaterial().getName(),
                        prm.getRequiredQuantity(),
                        prm.getRawMaterial().getStockQuantity()
                )).collect(Collectors.toList());
        return new ProductResponse(product.getId(), product.getName(), product.getPrice(), prms);
    }
}
