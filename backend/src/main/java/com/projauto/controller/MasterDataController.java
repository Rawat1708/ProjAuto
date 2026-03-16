package com.projauto.controller;

import com.projauto.dto.*;
import com.projauto.service.MasterDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/superadmin/masterdata")
@RequiredArgsConstructor
public class MasterDataController {

    private final MasterDataService masterDataService;

    // ─── UOM Category ─────────────────────────────────────────────────────────
    @GetMapping("/uom-categories")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<UomCategoryResponse>> getUomCategories() {
        return ResponseEntity.ok(masterDataService.getAllUomCategories());
    }

    @PostMapping("/uom-categories")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<UomCategoryResponse> createUomCategory(
            @RequestBody CreateUomCategoryRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.createUomCategory(request, auth.getName()));
    }

    @PutMapping("/uom-categories/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<UomCategoryResponse> updateUomCategory(
            @PathVariable Long id, @RequestBody CreateUomCategoryRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.updateUomCategory(id, request, auth.getName()));
    }

    @PutMapping("/uom-categories/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateUomCategoryStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        masterDataService.updateUomCategoryStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "UOM Category status updated"));
    }

    @DeleteMapping("/uom-categories/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteUomCategory(@PathVariable Long id) {
        masterDataService.deleteUomCategory(id);
        return ResponseEntity.ok(Map.of("message", "UOM Category deleted"));
    }

    // ─── UOM ──────────────────────────────────────────────────────────────────
    @GetMapping("/uoms")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<UomResponse>> getUoms() {
        return ResponseEntity.ok(masterDataService.getAllUoms());
    }

    @PostMapping("/uoms")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<UomResponse> createUom(
            @RequestBody CreateUomRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.createUom(request, auth.getName()));
    }

    @PutMapping("/uoms/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<UomResponse> updateUom(
            @PathVariable Long id, @RequestBody CreateUomRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.updateUom(id, request, auth.getName()));
    }

    @PutMapping("/uoms/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateUomStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        masterDataService.updateUomStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "UOM status updated"));
    }

    @DeleteMapping("/uoms/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteUom(@PathVariable Long id) {
        masterDataService.deleteUom(id);
        return ResponseEntity.ok(Map.of("message", "UOM deleted"));
    }

    // ─── Machine Category ─────────────────────────────────────────────────────
    @GetMapping("/machine-categories")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<MachineCategoryResponse>> getMachineCategories() {
        return ResponseEntity.ok(masterDataService.getAllMachineCategories());
    }

    @PostMapping("/machine-categories")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<MachineCategoryResponse> createMachineCategory(
            @RequestBody CreateMachineCategoryRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.createMachineCategory(request, auth.getName()));
    }

    @PutMapping("/machine-categories/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<MachineCategoryResponse> updateMachineCategory(
            @PathVariable Long id, @RequestBody CreateMachineCategoryRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.updateMachineCategory(id, request, auth.getName()));
    }

    @PutMapping("/machine-categories/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateMachineCategoryStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        masterDataService.updateMachineCategoryStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Machine Category status updated"));
    }

    @DeleteMapping("/machine-categories/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteMachineCategory(@PathVariable Long id) {
        masterDataService.deleteMachineCategory(id);
        return ResponseEntity.ok(Map.of("message", "Machine Category deleted"));
    }

    // ─── Currency ─────────────────────────────────────────────────────────────
    @GetMapping("/currencies")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<CurrencyResponse>> getCurrencies() {
        return ResponseEntity.ok(masterDataService.getAllCurrencies());
    }

    @PostMapping("/currencies")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<CurrencyResponse> createCurrency(
            @RequestBody CreateCurrencyRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.createCurrency(request, auth.getName()));
    }

    @PutMapping("/currencies/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<CurrencyResponse> updateCurrency(
            @PathVariable Long id, @RequestBody CreateCurrencyRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.updateCurrency(id, request, auth.getName()));
    }

    @PutMapping("/currencies/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateCurrencyStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        masterDataService.updateCurrencyStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Currency status updated"));
    }

    @DeleteMapping("/currencies/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteCurrency(@PathVariable Long id) {
        masterDataService.deleteCurrency(id);
        return ResponseEntity.ok(Map.of("message", "Currency deleted"));
    }

    // ─── Language ─────────────────────────────────────────────────────────────
    @GetMapping("/languages")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<LanguageResponse>> getLanguages() {
        return ResponseEntity.ok(masterDataService.getAllLanguages());
    }

    @PostMapping("/languages")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<LanguageResponse> createLanguage(
            @RequestBody CreateLanguageRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.createLanguage(request, auth.getName()));
    }

    @PutMapping("/languages/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<LanguageResponse> updateLanguage(
            @PathVariable Long id, @RequestBody CreateLanguageRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.updateLanguage(id, request, auth.getName()));
    }

    @PutMapping("/languages/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateLanguageStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        masterDataService.updateLanguageStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Language status updated"));
    }

    @DeleteMapping("/languages/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteLanguage(@PathVariable Long id) {
        masterDataService.deleteLanguage(id);
        return ResponseEntity.ok(Map.of("message", "Language deleted"));
    }

    // ─── Asset Category (Machine Category) ────────────────────────────────────
    // Note: Asset Category reuses the Machine Category entity/endpoints.
    // See /machine-categories endpoints above.

    // ─── Activity Category ─────────────────────────────────────────────────────
    @GetMapping("/activity-categories")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<ActivityCategoryResponse>> getActivityCategories() {
        return ResponseEntity.ok(masterDataService.getAllActivityCategories());
    }

    @PostMapping("/activity-categories")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ActivityCategoryResponse> createActivityCategory(
            @RequestBody CreateActivityCategoryRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.createActivityCategory(request, auth.getName()));
    }

    @PutMapping("/activity-categories/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ActivityCategoryResponse> updateActivityCategory(
            @PathVariable Long id, @RequestBody CreateActivityCategoryRequest request, Authentication auth) {
        return ResponseEntity.ok(masterDataService.updateActivityCategory(id, request, auth.getName()));
    }

    @PutMapping("/activity-categories/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateActivityCategoryStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        masterDataService.updateActivityCategoryStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Activity Category status updated"));
    }

    @DeleteMapping("/activity-categories/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteActivityCategory(@PathVariable Long id) {
        masterDataService.deleteActivityCategory(id);
        return ResponseEntity.ok(Map.of("message", "Activity Category deleted"));
    }
}
