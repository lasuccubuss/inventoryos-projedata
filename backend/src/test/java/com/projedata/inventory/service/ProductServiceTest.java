package com.projedata.inventory.service;

import com.projedata.inventory.dto.DTOs.*;
import com.projedata.inventory.model.Product;
import com.projedata.inventory.model.ProductRawMaterial;
import com.projedata.inventory.model.RawMaterial;
import com.projedata.inventory.repository.ProductRepository;
import com.projedata.inventory.repository.RawMaterialRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock private ProductRepository productRepository;
    @Mock private RawMaterialRepository rawMaterialRepository;
    @InjectMocks private ProductService productService;

    private RawMaterial rm1, rm2;
    private Product productA, productB;

    @BeforeEach
    void setUp() {
        rm1 = new RawMaterial(1L, "Steel", 100);
        rm2 = new RawMaterial(2L, "Plastic", 50);

        productA = new Product(1L, "Gear", new BigDecimal("200.00"), List.of());
        productB = new Product(2L, "Cover", new BigDecimal("100.00"), List.of());

        ProductRawMaterial prmA = new ProductRawMaterial(1L, productA, rm1, 10);
        productA.getRawMaterials().add(prmA);

        ProductRawMaterial prmB = new ProductRawMaterial(2L, productB, rm2, 5);
        productB.getRawMaterials().add(prmB);
    }

    @Test
    void getProductionSuggestion_shouldSuggestBasedOnStock() {
        when(productRepository.findAllWithRawMaterialsOrderByPriceDesc())
                .thenReturn(List.of(productA, productB));
        when(rawMaterialRepository.findAll()).thenReturn(List.of(rm1, rm2));

        ProductionSuggestionResponse response = productService.getProductionSuggestion();

        // productA: 100 steel / 10 required = 10 units → R$ 2000
        // productB: 50 plastic / 5 required = 10 units → R$ 1000
        assertThat(response.getSuggestions()).hasSize(2);
        assertThat(response.getSuggestions().get(0).getSuggestedQuantity()).isEqualTo(10);
        assertThat(response.getSuggestions().get(0).getTotalValue()).isEqualByComparingTo("2000.00");
        assertThat(response.getGrandTotalValue()).isEqualByComparingTo("3000.00");
    }

    @Test
    void getProductionSuggestion_sharedRawMaterialShouldBeConsumed() {
        // Both products use rm1
        ProductRawMaterial prmB2 = new ProductRawMaterial(3L, productB, rm1, 20);
        productB.getRawMaterials().clear();
        productB.getRawMaterials().add(prmB2);

        when(productRepository.findAllWithRawMaterialsOrderByPriceDesc())
                .thenReturn(List.of(productA, productB)); // A is more expensive
        when(rawMaterialRepository.findAll()).thenReturn(List.of(rm1));

        ProductionSuggestionResponse response = productService.getProductionSuggestion();

        // productA consumes 100 steel (10 units * 10 each)
        // productB has 0 steel left
        assertThat(response.getSuggestions()).hasSize(1);
        assertThat(response.getSuggestions().get(0).getProductName()).isEqualTo("Gear");
    }

    @Test
    void findById_shouldThrowWhenNotFound() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> productService.findById(99L))
                .isInstanceOf(EntityNotFoundException.class);
    }
}
