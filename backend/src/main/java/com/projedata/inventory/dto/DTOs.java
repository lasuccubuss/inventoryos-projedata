package com.projedata.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

public class DTOs {

    // ======== RAW MATERIAL ========

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RawMaterialRequest {
        @NotBlank(message = "Name is required")
        private String name;
        @NotNull(message = "Stock quantity is required")
        private Integer stockQuantity;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RawMaterialResponse {
        private Long id;
        private String name;
        private Integer stockQuantity;
    }

    // ======== PRODUCT RAW MATERIAL ========

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProductRawMaterialRequest {
        @NotNull
        private Long rawMaterialId;
        @NotNull @Positive
        private Integer requiredQuantity;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProductRawMaterialResponse {
        private Long id;
        private Long rawMaterialId;
        private String rawMaterialName;
        private Integer requiredQuantity;
        private Integer stockQuantity;
    }

    // ======== PRODUCT ========

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProductRequest {
        @NotBlank(message = "Name is required")
        private String name;
        @NotNull(message = "Price is required")
        @Positive(message = "Price must be positive")
        private BigDecimal price;
        private List<ProductRawMaterialRequest> rawMaterials;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProductResponse {
        private Long id;
        private String name;
        private BigDecimal price;
        private List<ProductRawMaterialResponse> rawMaterials;
    }

    // ======== PRODUCTION SUGGESTION ========

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProductionSuggestionItem {
        private Long productId;
        private String productName;
        private BigDecimal productPrice;
        private Integer suggestedQuantity;
        private BigDecimal totalValue;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProductionSuggestionResponse {
        private List<ProductionSuggestionItem> suggestions;
        private BigDecimal grandTotalValue;
    }
}
