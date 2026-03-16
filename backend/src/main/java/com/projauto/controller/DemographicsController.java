package com.projauto.controller;

import com.projauto.dto.*;
import com.projauto.service.DemographicsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/superadmin/demographics")
@RequiredArgsConstructor
public class DemographicsController {

    private final DemographicsService demographicsService;

    // ─── Regions ─────────────────────────────────────────────────────────────
    @GetMapping("/regions")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<RegionResponse>> getRegions() {
        return ResponseEntity.ok(demographicsService.getAllRegions());
    }

    @PostMapping("/regions")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<RegionResponse> createRegion(
            @RequestBody CreateRegionRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.createRegion(request, auth.getName()));
    }

    @PutMapping("/regions/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<RegionResponse> updateRegion(
            @PathVariable Long id, @RequestBody CreateRegionRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.updateRegion(id, request, auth.getName()));
    }

    @PutMapping("/regions/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateRegionStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        demographicsService.updateRegionStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Region status updated"));
    }

    @DeleteMapping("/regions/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteRegion(@PathVariable Long id) {
        demographicsService.deleteRegion(id);
        return ResponseEntity.ok(Map.of("message", "Region deleted"));
    }

    // ─── Countries ───────────────────────────────────────────────────────────
    @GetMapping("/countries")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<CountryResponse>> getCountries(
            @RequestParam(required = false) Long regionId) {
        return ResponseEntity.ok(demographicsService.getCountries(regionId));
    }

    @PostMapping("/countries")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<CountryResponse> createCountry(
            @RequestBody CreateCountryRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.createCountry(request, auth.getName()));
    }

    @PutMapping("/countries/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<CountryResponse> updateCountry(
            @PathVariable Long id, @RequestBody CreateCountryRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.updateCountry(id, request, auth.getName()));
    }

    @PutMapping("/countries/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateCountryStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        demographicsService.updateCountryStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Country status updated"));
    }

    @DeleteMapping("/countries/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteCountry(@PathVariable Long id) {
        demographicsService.deleteCountry(id);
        return ResponseEntity.ok(Map.of("message", "Country deleted"));
    }

    // ─── States ──────────────────────────────────────────────────────────────
    @GetMapping("/states")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<StateResponse>> getStates(
            @RequestParam(required = false) Long countryId) {
        return ResponseEntity.ok(demographicsService.getStates(countryId));
    }

    @PostMapping("/states")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<StateResponse> createState(
            @RequestBody CreateStateRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.createState(request, auth.getName()));
    }

    @PutMapping("/states/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<StateResponse> updateState(
            @PathVariable Long id, @RequestBody CreateStateRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.updateState(id, request, auth.getName()));
    }

    @PutMapping("/states/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateStateStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        demographicsService.updateStateStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "State status updated"));
    }

    @DeleteMapping("/states/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteState(@PathVariable Long id) {
        demographicsService.deleteState(id);
        return ResponseEntity.ok(Map.of("message", "State deleted"));
    }

    // ─── Cities ──────────────────────────────────────────────────────────────
    @GetMapping("/cities")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<CityResponse>> getCities(
            @RequestParam(required = false) Long stateId) {
        return ResponseEntity.ok(demographicsService.getCities(stateId));
    }

    @PostMapping("/cities")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<CityResponse> createCity(
            @RequestBody CreateCityRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.createCity(request, auth.getName()));
    }

    @PutMapping("/cities/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<CityResponse> updateCity(
            @PathVariable Long id, @RequestBody CreateCityRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.updateCity(id, request, auth.getName()));
    }

    @PutMapping("/cities/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateCityStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        demographicsService.updateCityStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "City status updated"));
    }

    @DeleteMapping("/cities/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteCity(@PathVariable Long id) {
        demographicsService.deleteCity(id);
        return ResponseEntity.ok(Map.of("message", "City deleted"));
    }

    // ─── Zones ───────────────────────────────────────────────────────────────
    @GetMapping("/zones")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<List<ZoneResponse>> getZones() {
        return ResponseEntity.ok(demographicsService.getAllZones());
    }

    @PostMapping("/zones")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ZoneResponse> createZone(
            @RequestBody CreateZoneRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.createZone(request, auth.getName()));
    }

    @PutMapping("/zones/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<ZoneResponse> updateZone(
            @PathVariable Long id, @RequestBody CreateZoneRequest request, Authentication auth) {
        return ResponseEntity.ok(demographicsService.updateZone(id, request, auth.getName()));
    }

    @PutMapping("/zones/{id}/status")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> updateZoneStatus(
            @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        demographicsService.updateZoneStatus(id, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Zone status updated"));
    }

    @DeleteMapping("/zones/{id}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Map<String, String>> deleteZone(@PathVariable Long id) {
        demographicsService.deleteZone(id);
        return ResponseEntity.ok(Map.of("message", "Zone deleted"));
    }
}
