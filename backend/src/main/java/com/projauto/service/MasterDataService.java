package com.projauto.service;

import com.projauto.dto.*;
import com.projauto.entity.*;
import com.projauto.repository.*;
import com.projauto.entity.ActivityCategory;
import com.projauto.repository.ActivityCategoryRepository;
import com.projauto.dto.ActivityCategoryResponse;
import com.projauto.dto.CreateActivityCategoryRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MasterDataService {

    private final UomCategoryRepository uomCategoryRepository;
    private final UomRepository uomRepository;
    private final MachineCategoryRepository machineCategoryRepository;
    private final ActivityCategoryRepository activityCategoryRepository;
    private final CurrencyRepository currencyRepository;
    private final LanguageRepository languageRepository;

    // ─── UOM Category ─────────────────────────────────────────────────────────
    public List<UomCategoryResponse> getAllUomCategories() {
        return uomCategoryRepository.findAll().stream()
                .map(this::toUomCategoryResponse)
                .collect(Collectors.toList());
    }

    public UomCategoryResponse createUomCategory(CreateUomCategoryRequest req, String username) {
        String code = req.getCategoryCode().toUpperCase().trim();
        String name = req.getCategoryName().trim();
        if (uomCategoryRepository.existsByCategoryCode(code))
            throw new RuntimeException("UOM Category code already exists: " + code);
        if (uomCategoryRepository.existsByCategoryName(name))
            throw new RuntimeException("UOM Category name already exists: " + name);

        UomCategory cat = new UomCategory();
        cat.setCategoryCode(code);
        cat.setCategoryName(name);
        cat.setDescription(req.getDescription());
        cat.setStatus("ACTIVE");
        cat.setCreatedBy(username);
        cat.setCreatedDate(new Date());
        return toUomCategoryResponse(uomCategoryRepository.save(cat));
    }

    public UomCategoryResponse updateUomCategory(Long id, CreateUomCategoryRequest req, String username) {
        UomCategory cat = uomCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("UOM Category not found: " + id));
        String code = req.getCategoryCode().toUpperCase().trim();
        String name = req.getCategoryName().trim();
        if (uomCategoryRepository.existsByCategoryCodeAndIdNot(code, id))
            throw new RuntimeException("UOM Category code already exists: " + code);
        if (uomCategoryRepository.existsByCategoryNameAndIdNot(name, id))
            throw new RuntimeException("UOM Category name already exists: " + name);

        cat.setCategoryCode(code);
        cat.setCategoryName(name);
        cat.setDescription(req.getDescription());
        cat.setModifiedBy(username);
        cat.setModifiedDate(new Date());
        return toUomCategoryResponse(uomCategoryRepository.save(cat));
    }

    public void updateUomCategoryStatus(Long id, String status) {
        UomCategory cat = uomCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("UOM Category not found: " + id));
        cat.setStatus(status);
        uomCategoryRepository.save(cat);
    }

    public void deleteUomCategory(Long id) {
        uomCategoryRepository.deleteById(id);
    }

    private UomCategoryResponse toUomCategoryResponse(UomCategory cat) {
        UomCategoryResponse r = new UomCategoryResponse();
        r.setId(cat.getId());
        r.setCategoryCode(cat.getCategoryCode());
        r.setCategoryName(cat.getCategoryName());
        r.setDescription(cat.getDescription());
        r.setStatus(cat.getStatus());
        r.setCreatedBy(cat.getCreatedBy());
        r.setCreatedDate(cat.getCreatedDate());
        r.setModifiedBy(cat.getModifiedBy());
        r.setModifiedDate(cat.getModifiedDate());
        return r;
    }

    // ─── UOM ──────────────────────────────────────────────────────────────────
    public List<UomResponse> getAllUoms() {
        return uomRepository.findAll().stream()
                .map(this::toUomResponse)
                .collect(Collectors.toList());
    }

    public UomResponse createUom(CreateUomRequest req, String username) {
        String code = req.getUomCode().toUpperCase().trim();
        String name = req.getUomName().trim();
        if (uomRepository.existsByUomCode(code))
            throw new RuntimeException("UOM code already exists: " + code);
        if (uomRepository.existsByUomName(name))
            throw new RuntimeException("UOM name already exists: " + name);

        Uom uom = new Uom();
        uom.setUomCode(code);
        uom.setUomName(name);
        uom.setAbbreviation(req.getAbbreviation() != null ? req.getAbbreviation().trim() : null);
        if (req.getUomCategoryId() != null) {
            uomCategoryRepository.findById(req.getUomCategoryId())
                    .ifPresent(uom::setUomCategory);
        }
        uom.setStatus("ACTIVE");
        uom.setCreatedBy(username);
        uom.setCreatedDate(new Date());
        return toUomResponse(uomRepository.save(uom));
    }

    public UomResponse updateUom(Long id, CreateUomRequest req, String username) {
        Uom uom = uomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("UOM not found: " + id));
        String code = req.getUomCode().toUpperCase().trim();
        String name = req.getUomName().trim();
        if (uomRepository.existsByUomCodeAndIdNot(code, id))
            throw new RuntimeException("UOM code already exists: " + code);
        if (uomRepository.existsByUomNameAndIdNot(name, id))
            throw new RuntimeException("UOM name already exists: " + name);

        uom.setUomCode(code);
        uom.setUomName(name);
        uom.setAbbreviation(req.getAbbreviation() != null ? req.getAbbreviation().trim() : null);
        if (req.getUomCategoryId() != null) {
            uomCategoryRepository.findById(req.getUomCategoryId())
                    .ifPresent(uom::setUomCategory);
        }
        uom.setModifiedBy(username);
        uom.setModifiedDate(new Date());
        return toUomResponse(uomRepository.save(uom));
    }

    public void updateUomStatus(Long id, String status) {
        Uom uom = uomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("UOM not found: " + id));
        uom.setStatus(status);
        uomRepository.save(uom);
    }

    public void deleteUom(Long id) {
        uomRepository.deleteById(id);
    }

    private UomResponse toUomResponse(Uom uom) {
        UomResponse r = new UomResponse();
        r.setId(uom.getId());
        r.setUomCode(uom.getUomCode());
        r.setUomName(uom.getUomName());
        r.setAbbreviation(uom.getAbbreviation());
        if (uom.getUomCategory() != null) {
            r.setUomCategoryId(uom.getUomCategory().getId());
            r.setUomCategoryName(uom.getUomCategory().getCategoryName());
        }
        r.setStatus(uom.getStatus());
        r.setCreatedBy(uom.getCreatedBy());
        r.setCreatedDate(uom.getCreatedDate());
        r.setModifiedBy(uom.getModifiedBy());
        r.setModifiedDate(uom.getModifiedDate());
        return r;
    }

    // ─── Machine Category ─────────────────────────────────────────────────────
    public List<MachineCategoryResponse> getAllMachineCategories() {
        return machineCategoryRepository.findAll().stream()
                .map(this::toMachineCategoryResponse)
                .collect(Collectors.toList());
    }

    public MachineCategoryResponse createMachineCategory(CreateMachineCategoryRequest req, String username) {
        String code = req.getCategoryCode().toUpperCase().trim();
        String name = req.getCategoryName().trim();
        if (machineCategoryRepository.existsByCategoryCode(code))
            throw new RuntimeException("Machine Category code already exists: " + code);
        if (machineCategoryRepository.existsByCategoryName(name))
            throw new RuntimeException("Machine Category name already exists: " + name);

        MachineCategory cat = new MachineCategory();
        cat.setCategoryCode(code);
        cat.setCategoryName(name);
        cat.setDescription(req.getDescription());
        cat.setStatus("ACTIVE");
        cat.setCreatedBy(username);
        cat.setCreatedDate(new Date());
        return toMachineCategoryResponse(machineCategoryRepository.save(cat));
    }

    public MachineCategoryResponse updateMachineCategory(Long id, CreateMachineCategoryRequest req, String username) {
        MachineCategory cat = machineCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Machine Category not found: " + id));
        String code = req.getCategoryCode().toUpperCase().trim();
        String name = req.getCategoryName().trim();
        if (machineCategoryRepository.existsByCategoryCodeAndIdNot(code, id))
            throw new RuntimeException("Machine Category code already exists: " + code);
        if (machineCategoryRepository.existsByCategoryNameAndIdNot(name, id))
            throw new RuntimeException("Machine Category name already exists: " + name);

        cat.setCategoryCode(code);
        cat.setCategoryName(name);
        cat.setDescription(req.getDescription());
        cat.setModifiedBy(username);
        cat.setModifiedDate(new Date());
        return toMachineCategoryResponse(machineCategoryRepository.save(cat));
    }

    public void updateMachineCategoryStatus(Long id, String status) {
        MachineCategory cat = machineCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Machine Category not found: " + id));
        cat.setStatus(status);
        machineCategoryRepository.save(cat);
    }

    public void deleteMachineCategory(Long id) {
        machineCategoryRepository.deleteById(id);
    }

    private MachineCategoryResponse toMachineCategoryResponse(MachineCategory cat) {
        MachineCategoryResponse r = new MachineCategoryResponse();
        r.setId(cat.getId());
        r.setCategoryCode(cat.getCategoryCode());
        r.setCategoryName(cat.getCategoryName());
        r.setDescription(cat.getDescription());
        r.setStatus(cat.getStatus());
        r.setCreatedBy(cat.getCreatedBy());
        r.setCreatedDate(cat.getCreatedDate());
        r.setModifiedBy(cat.getModifiedBy());
        r.setModifiedDate(cat.getModifiedDate());
        return r;
    }

    // ─── Currency ─────────────────────────────────────────────────────────────
    public List<CurrencyResponse> getAllCurrencies() {
        return currencyRepository.findAll().stream()
                .map(this::toCurrencyResponse)
                .collect(Collectors.toList());
    }

    public CurrencyResponse createCurrency(CreateCurrencyRequest req, String username) {
        String code = req.getCurrencyCode().toUpperCase().trim();
        String name = req.getCurrencyName().trim();
        if (currencyRepository.existsByCurrencyCode(code))
            throw new RuntimeException("Currency code already exists: " + code);
        if (currencyRepository.existsByCurrencyName(name))
            throw new RuntimeException("Currency name already exists: " + name);

        Currency currency = new Currency();
        currency.setCurrencyCode(code);
        currency.setCurrencyName(name);
        currency.setSymbol(req.getSymbol() != null ? req.getSymbol().trim() : null);
        currency.setCountryName(req.getCountryName() != null ? req.getCountryName().trim() : null);
        currency.setStatus("ACTIVE");
        currency.setCreatedBy(username);
        currency.setCreatedDate(new Date());
        return toCurrencyResponse(currencyRepository.save(currency));
    }

    public CurrencyResponse updateCurrency(Long id, CreateCurrencyRequest req, String username) {
        Currency currency = currencyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Currency not found: " + id));
        String code = req.getCurrencyCode().toUpperCase().trim();
        String name = req.getCurrencyName().trim();
        if (currencyRepository.existsByCurrencyCodeAndIdNot(code, id))
            throw new RuntimeException("Currency code already exists: " + code);
        if (currencyRepository.existsByCurrencyNameAndIdNot(name, id))
            throw new RuntimeException("Currency name already exists: " + name);

        currency.setCurrencyCode(code);
        currency.setCurrencyName(name);
        currency.setSymbol(req.getSymbol() != null ? req.getSymbol().trim() : null);
        currency.setCountryName(req.getCountryName() != null ? req.getCountryName().trim() : null);
        currency.setModifiedBy(username);
        currency.setModifiedDate(new Date());
        return toCurrencyResponse(currencyRepository.save(currency));
    }

    public void updateCurrencyStatus(Long id, String status) {
        Currency currency = currencyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Currency not found: " + id));
        currency.setStatus(status);
        currencyRepository.save(currency);
    }

    public void deleteCurrency(Long id) {
        currencyRepository.deleteById(id);
    }

    private CurrencyResponse toCurrencyResponse(Currency currency) {
        CurrencyResponse r = new CurrencyResponse();
        r.setId(currency.getId());
        r.setCurrencyCode(currency.getCurrencyCode());
        r.setCurrencyName(currency.getCurrencyName());
        r.setSymbol(currency.getSymbol());
        r.setCountryName(currency.getCountryName());
        r.setStatus(currency.getStatus());
        r.setCreatedBy(currency.getCreatedBy());
        r.setCreatedDate(currency.getCreatedDate());
        r.setModifiedBy(currency.getModifiedBy());
        r.setModifiedDate(currency.getModifiedDate());
        return r;
    }

    // ─── Language ─────────────────────────────────────────────────────────────
    public List<LanguageResponse> getAllLanguages() {
        return languageRepository.findAll().stream()
                .map(this::toLanguageResponse)
                .collect(Collectors.toList());
    }

    public LanguageResponse createLanguage(CreateLanguageRequest req, String username) {
        String code = req.getLanguageCode().toUpperCase().trim();
        String name = req.getLanguageName().trim();
        if (languageRepository.existsByLanguageCode(code))
            throw new RuntimeException("Language code already exists: " + code);
        if (languageRepository.existsByLanguageName(name))
            throw new RuntimeException("Language name already exists: " + name);

        Language lang = new Language();
        lang.setLanguageCode(code);
        lang.setLanguageName(name);
        lang.setNativeName(req.getNativeName() != null ? req.getNativeName().trim() : null);
        lang.setStatus("ACTIVE");
        lang.setCreatedBy(username);
        lang.setCreatedDate(new Date());
        return toLanguageResponse(languageRepository.save(lang));
    }

    public LanguageResponse updateLanguage(Long id, CreateLanguageRequest req, String username) {
        Language lang = languageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Language not found: " + id));
        String code = req.getLanguageCode().toUpperCase().trim();
        String name = req.getLanguageName().trim();
        if (languageRepository.existsByLanguageCodeAndIdNot(code, id))
            throw new RuntimeException("Language code already exists: " + code);
        if (languageRepository.existsByLanguageNameAndIdNot(name, id))
            throw new RuntimeException("Language name already exists: " + name);

        lang.setLanguageCode(code);
        lang.setLanguageName(name);
        lang.setNativeName(req.getNativeName() != null ? req.getNativeName().trim() : null);
        lang.setModifiedBy(username);
        lang.setModifiedDate(new Date());
        return toLanguageResponse(languageRepository.save(lang));
    }

    public void updateLanguageStatus(Long id, String status) {
        Language lang = languageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Language not found: " + id));
        lang.setStatus(status);
        languageRepository.save(lang);
    }

    public void deleteLanguage(Long id) {
        languageRepository.deleteById(id);
    }

    private LanguageResponse toLanguageResponse(Language lang) {
        LanguageResponse r = new LanguageResponse();
        r.setId(lang.getId());
        r.setLanguageCode(lang.getLanguageCode());
        r.setLanguageName(lang.getLanguageName());
        r.setNativeName(lang.getNativeName());
        r.setStatus(lang.getStatus());
        r.setCreatedBy(lang.getCreatedBy());
        r.setCreatedDate(lang.getCreatedDate());
        r.setModifiedBy(lang.getModifiedBy());
        r.setModifiedDate(lang.getModifiedDate());
        return r;
    }

    // ─── Activity Category ────────────────────────────────────────────────────
    public List<ActivityCategoryResponse> getAllActivityCategories() {
        return activityCategoryRepository.findAll().stream()
                .map(this::toActivityCategoryResponse)
                .collect(Collectors.toList());
    }

    public ActivityCategoryResponse createActivityCategory(CreateActivityCategoryRequest req, String username) {
        String code = req.getCategoryCode().toUpperCase().trim();
        String name = req.getCategoryName().trim();
        if (activityCategoryRepository.existsByCategoryCode(code))
            throw new RuntimeException("Activity Category code already exists: " + code);
        if (activityCategoryRepository.existsByCategoryName(name))
            throw new RuntimeException("Activity Category name already exists: " + name);

        ActivityCategory cat = new ActivityCategory();
        cat.setCategoryCode(code);
        cat.setCategoryName(name);
        cat.setDescription(req.getDescription());
        cat.setStatus("ACTIVE");
        cat.setCreatedBy(username);
        cat.setCreatedDate(new Date());
        return toActivityCategoryResponse(activityCategoryRepository.save(cat));
    }

    public ActivityCategoryResponse updateActivityCategory(Long id, CreateActivityCategoryRequest req, String username) {
        ActivityCategory cat = activityCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Activity Category not found: " + id));
        String code = req.getCategoryCode().toUpperCase().trim();
        String name = req.getCategoryName().trim();
        if (activityCategoryRepository.existsByCategoryCodeAndIdNot(code, id))
            throw new RuntimeException("Activity Category code already exists: " + code);
        if (activityCategoryRepository.existsByCategoryNameAndIdNot(name, id))
            throw new RuntimeException("Activity Category name already exists: " + name);

        cat.setCategoryCode(code);
        cat.setCategoryName(name);
        cat.setDescription(req.getDescription());
        cat.setModifiedBy(username);
        cat.setModifiedDate(new Date());
        return toActivityCategoryResponse(activityCategoryRepository.save(cat));
    }

    public void updateActivityCategoryStatus(Long id, String status) {
        ActivityCategory cat = activityCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Activity Category not found: " + id));
        cat.setStatus(status);
        activityCategoryRepository.save(cat);
    }

    public void deleteActivityCategory(Long id) {
        activityCategoryRepository.deleteById(id);
    }

    private ActivityCategoryResponse toActivityCategoryResponse(ActivityCategory cat) {
        ActivityCategoryResponse r = new ActivityCategoryResponse();
        r.setId(cat.getId());
        r.setCategoryCode(cat.getCategoryCode());
        r.setCategoryName(cat.getCategoryName());
        r.setDescription(cat.getDescription());
        r.setStatus(cat.getStatus());
        r.setCreatedBy(cat.getCreatedBy());
        r.setCreatedDate(cat.getCreatedDate());
        r.setModifiedBy(cat.getModifiedBy());
        r.setModifiedDate(cat.getModifiedDate());
        return r;
    }
}
