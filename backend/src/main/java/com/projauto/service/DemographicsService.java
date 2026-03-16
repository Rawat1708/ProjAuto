package com.projauto.service;

import com.projauto.dto.*;
import com.projauto.entity.*;
import com.projauto.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DemographicsService {

    private final RegionRepository regionRepository;
    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final CityRepository cityRepository;
    private final ZoneRepository zoneRepository;

    // ─── Regions ─────────────────────────────────────────────────────────────
    public List<RegionResponse> getAllRegions() {
        return regionRepository.findAll().stream()
                .map(this::toRegionResponse)
                .collect(Collectors.toList());
    }

    public RegionResponse createRegion(CreateRegionRequest req, String username) {
        if (regionRepository.existsByRegionCode(req.getRegionCode().toUpperCase())) {
            throw new RuntimeException("Region code already exists: " + req.getRegionCode().toUpperCase());
        }
        if (regionRepository.existsByRegionName(req.getRegionName().trim())) {
            throw new RuntimeException("Region name already exists: " + req.getRegionName());
        }
        Region region = new Region();
        region.setRegionName(req.getRegionName().trim());
        region.setRegionCode(req.getRegionCode().toUpperCase());
        region.setRegionStatus("ACTIVE");
        region.setCreatedBy(username);
        region.setCreatedDate(new Date());
        return toRegionResponse(regionRepository.save(region));
    }

    public RegionResponse updateRegion(Long id, CreateRegionRequest req, String username) {
        Region region = regionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Region not found: " + id));
        String newCode = req.getRegionCode().toUpperCase();
        String newName = req.getRegionName().trim();
        if (regionRepository.existsByRegionCodeAndIdNot(newCode, id)) {
            throw new RuntimeException("Region code already exists: " + newCode);
        }
        if (regionRepository.existsByRegionNameAndIdNot(newName, id)) {
            throw new RuntimeException("Region name already exists: " + newName);
        }
        region.setRegionName(newName);
        region.setRegionCode(newCode);
        region.setModifiedBy(username);
        region.setModifiedDate(new Date());
        return toRegionResponse(regionRepository.save(region));
    }

    public void updateRegionStatus(Long id, String status) {
        Region region = regionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Region not found: " + id));
        region.setRegionStatus(status);
        regionRepository.save(region);
    }

    public void deleteRegion(Long id) {
        regionRepository.deleteById(id);
    }

    private RegionResponse toRegionResponse(Region r) {
        return new RegionResponse(r.getId(), r.getRegionName(), r.getRegionCode(),
                r.getRegionStatus(), r.getCreatedBy(), r.getCreatedDate());
    }

    // ─── Countries ───────────────────────────────────────────────────────────
    public List<CountryResponse> getCountries(Long regionId) {
        List<Country> list;
        if (regionId != null) {
            Region region = regionRepository.findById(regionId)
                    .orElseThrow(() -> new RuntimeException("Region not found: " + regionId));
            list = countryRepository.findByRegion(region);
        } else {
            list = countryRepository.findAll();
        }
        return list.stream().map(this::toCountryResponse).collect(Collectors.toList());
    }

    public CountryResponse createCountry(CreateCountryRequest req, String username) {
        if (countryRepository.existsByCountryCode(req.getCountryCode().toUpperCase())) {
            throw new RuntimeException("Country code already exists: " + req.getCountryCode().toUpperCase());
        }
        if (countryRepository.existsByCountryName(req.getCountryName().trim())) {
            throw new RuntimeException("Country name already exists: " + req.getCountryName());
        }
        Region region = regionRepository.findById(req.getRegionId())
                .orElseThrow(() -> new RuntimeException("Region not found: " + req.getRegionId()));
        Country country = new Country();
        country.setCountryName(req.getCountryName().trim());
        country.setCountryCode(req.getCountryCode().toUpperCase());
        country.setRegion(region);
        country.setCountryStatus("ACTIVE");
        country.setCreatedBy(username);
        country.setCreatedDate(new Date());
        return toCountryResponse(countryRepository.save(country));
    }

    public CountryResponse updateCountry(Long id, CreateCountryRequest req, String username) {
        Country country = countryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Country not found: " + id));
        Region region = regionRepository.findById(req.getRegionId())
                .orElseThrow(() -> new RuntimeException("Region not found: " + req.getRegionId()));
        String newCode = req.getCountryCode().toUpperCase();
        String newName = req.getCountryName().trim();
        if (countryRepository.existsByCountryCodeAndIdNot(newCode, id)) {
            throw new RuntimeException("Country code already exists: " + newCode);
        }
        if (countryRepository.existsByCountryNameAndIdNot(newName, id)) {
            throw new RuntimeException("Country name already exists: " + newName);
        }
        country.setCountryName(newName);
        country.setCountryCode(newCode);
        country.setRegion(region);
        country.setModifiedBy(username);
        country.setModifiedDate(new Date());
        return toCountryResponse(countryRepository.save(country));
    }

    public void updateCountryStatus(Long id, String status) {
        Country country = countryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Country not found: " + id));
        country.setCountryStatus(status);
        countryRepository.save(country);
    }

    public void deleteCountry(Long id) {
        countryRepository.deleteById(id);
    }

    private CountryResponse toCountryResponse(Country c) {
        return new CountryResponse(c.getId(), c.getCountryName(), c.getCountryCode(),
                c.getCountryStatus(),
                c.getRegion() != null ? c.getRegion().getId() : null,
                c.getRegion() != null ? c.getRegion().getRegionName() : null,
                c.getCreatedBy(), c.getCreatedDate());
    }

    // ─── States ──────────────────────────────────────────────────────────────
    public List<StateResponse> getStates(Long countryId) {
        List<State> list;
        if (countryId != null) {
            Country country = countryRepository.findById(countryId)
                    .orElseThrow(() -> new RuntimeException("Country not found: " + countryId));
            list = stateRepository.findByCountry(country);
        } else {
            list = stateRepository.findAll();
        }
        return list.stream().map(this::toStateResponse).collect(Collectors.toList());
    }

    public StateResponse createState(CreateStateRequest req, String username) {
        if (stateRepository.existsByStateCode(req.getStateCode().toUpperCase())) {
            throw new RuntimeException("State code already exists: " + req.getStateCode().toUpperCase());
        }
        if (stateRepository.existsByStateName(req.getStateName().trim())) {
            throw new RuntimeException("State name already exists: " + req.getStateName());
        }
        Country country = countryRepository.findById(req.getCountryId())
                .orElseThrow(() -> new RuntimeException("Country not found: " + req.getCountryId()));
        State state = new State();
        state.setStateName(req.getStateName().trim());
        state.setStateCode(req.getStateCode().toUpperCase());
        state.setCountry(country);
        state.setStateStatus("ACTIVE");
        state.setCreatedBy(username);
        state.setCreatedDate(new Date());
        return toStateResponse(stateRepository.save(state));
    }

    public StateResponse updateState(Long id, CreateStateRequest req, String username) {
        State state = stateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("State not found: " + id));
        Country country = countryRepository.findById(req.getCountryId())
                .orElseThrow(() -> new RuntimeException("Country not found: " + req.getCountryId()));
        String newCode = req.getStateCode().toUpperCase();
        String newName = req.getStateName().trim();
        if (stateRepository.existsByStateCodeAndIdNot(newCode, id)) {
            throw new RuntimeException("State code already exists: " + newCode);
        }
        if (stateRepository.existsByStateNameAndIdNot(newName, id)) {
            throw new RuntimeException("State name already exists: " + newName);
        }
        state.setStateName(newName);
        state.setStateCode(newCode);
        state.setCountry(country);
        state.setModifiedBy(username);
        state.setModifiedDate(new Date());
        return toStateResponse(stateRepository.save(state));
    }

    public void updateStateStatus(Long id, String status) {
        State state = stateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("State not found: " + id));
        state.setStateStatus(status);
        stateRepository.save(state);
    }

    public void deleteState(Long id) {
        stateRepository.deleteById(id);
    }

    private StateResponse toStateResponse(State s) {
        return new StateResponse(s.getId(), s.getStateName(), s.getStateCode(),
                s.getStateStatus(),
                s.getCountry() != null ? s.getCountry().getId() : null,
                s.getCountry() != null ? s.getCountry().getCountryName() : null,
                s.getCountry() != null && s.getCountry().getRegion() != null ? s.getCountry().getRegion().getId() : null,
                s.getCountry() != null && s.getCountry().getRegion() != null ? s.getCountry().getRegion().getRegionName() : null,
                s.getCreatedBy(), s.getCreatedDate());
    }

    // ─── Cities ──────────────────────────────────────────────────────────────
    public List<CityResponse> getCities(Long stateId) {
        List<City> list;
        if (stateId != null) {
            State state = stateRepository.findById(stateId)
                    .orElseThrow(() -> new RuntimeException("State not found: " + stateId));
            list = cityRepository.findByState(state);
        } else {
            list = cityRepository.findAll();
        }
        return list.stream().map(this::toCityResponse).collect(Collectors.toList());
    }

    public CityResponse createCity(CreateCityRequest req, String username) {
        if (cityRepository.existsByCityCode(req.getCityCode().toUpperCase())) {
            throw new RuntimeException("City code already exists: " + req.getCityCode().toUpperCase());
        }
        if (cityRepository.existsByCityName(req.getCityName().trim())) {
            throw new RuntimeException("City name already exists: " + req.getCityName());
        }
        State state = stateRepository.findById(req.getStateId())
                .orElseThrow(() -> new RuntimeException("State not found: " + req.getStateId()));
        City city = new City();
        city.setCityName(req.getCityName().trim());
        city.setCityCode(req.getCityCode().toUpperCase());
        city.setState(state);
        city.setCityStatus("ACTIVE");
        city.setCreatedBy(username);
        city.setCreatedDate(new Date());
        return toCityResponse(cityRepository.save(city));
    }

    public CityResponse updateCity(Long id, CreateCityRequest req, String username) {
        City city = cityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("City not found: " + id));
        State state = stateRepository.findById(req.getStateId())
                .orElseThrow(() -> new RuntimeException("State not found: " + req.getStateId()));
        String newCode = req.getCityCode().toUpperCase();
        String newName = req.getCityName().trim();
        if (cityRepository.existsByCityCodeAndIdNot(newCode, id)) {
            throw new RuntimeException("City code already exists: " + newCode);
        }
        if (cityRepository.existsByCityNameAndIdNot(newName, id)) {
            throw new RuntimeException("City name already exists: " + newName);
        }
        city.setCityName(newName);
        city.setCityCode(newCode);
        city.setState(state);
        city.setModifiedBy(username);
        city.setModifiedDate(new Date());
        return toCityResponse(cityRepository.save(city));
    }

    public void updateCityStatus(Long id, String status) {
        City city = cityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("City not found: " + id));
        city.setCityStatus(status);
        cityRepository.save(city);
    }

    public void deleteCity(Long id) {
        cityRepository.deleteById(id);
    }

    private CityResponse toCityResponse(City c) {
        return new CityResponse(c.getId(), c.getCityName(), c.getCityCode(),
                c.getCityStatus(),
                c.getState() != null ? c.getState().getId() : null,
                c.getState() != null ? c.getState().getStateName() : null,
                c.getState() != null && c.getState().getCountry() != null ? c.getState().getCountry().getId() : null,
                c.getState() != null && c.getState().getCountry() != null ? c.getState().getCountry().getCountryName() : null,
                c.getCreatedBy(), c.getCreatedDate());
    }

    // ─── Zones ───────────────────────────────────────────────────────────────
    public List<ZoneResponse> getAllZones() {
        return zoneRepository.findAll().stream()
                .map(this::toZoneResponse)
                .collect(Collectors.toList());
    }

    public ZoneResponse createZone(CreateZoneRequest req, String username) {
        if (req.getZoneCode() != null && !req.getZoneCode().isBlank()
                && zoneRepository.existsByZoneCode(req.getZoneCode().toUpperCase())) {
            throw new RuntimeException("Zone code already exists: " + req.getZoneCode().toUpperCase());
        }
        if (zoneRepository.existsByZoneName(req.getZoneName().trim())) {
            throw new RuntimeException("Zone name already exists: " + req.getZoneName());
        }
        Zone zone = new Zone();
        zone.setZoneName(req.getZoneName().trim());
        zone.setZoneCode(req.getZoneCode() != null && !req.getZoneCode().isBlank()
                ? req.getZoneCode().toUpperCase() : null);
        zone.setZoneStatus("ACTIVE");
        zone.setCreatedBy(username);
        zone.setCreatedDate(new Date());
        return toZoneResponse(zoneRepository.save(zone));
    }

    public ZoneResponse updateZone(Long id, CreateZoneRequest req, String username) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Zone not found: " + id));
        String newName = req.getZoneName().trim();
        String newCode = (req.getZoneCode() != null && !req.getZoneCode().isBlank())
                ? req.getZoneCode().toUpperCase() : null;
        if (newCode != null && zoneRepository.existsByZoneCodeAndIdNot(newCode, id)) {
            throw new RuntimeException("Zone code already exists: " + newCode);
        }
        if (zoneRepository.existsByZoneNameAndIdNot(newName, id)) {
            throw new RuntimeException("Zone name already exists: " + newName);
        }
        zone.setZoneName(newName);
        zone.setZoneCode(newCode);
        zone.setModifiedBy(username);
        zone.setModifiedDate(new Date());
        return toZoneResponse(zoneRepository.save(zone));
    }

    public void updateZoneStatus(Long id, String status) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Zone not found: " + id));
        zone.setZoneStatus(status);
        zoneRepository.save(zone);
    }

    public void deleteZone(Long id) {
        zoneRepository.deleteById(id);
    }

    private ZoneResponse toZoneResponse(Zone z) {
        return new ZoneResponse(z.getId(), z.getZoneName(), z.getZoneCode(),
                z.getZoneStatus(), z.getCreatedBy(), z.getCreatedDate());
    }
}
