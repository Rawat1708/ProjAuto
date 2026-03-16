package com.projauto.config;

import com.projauto.entity.Currency;
import com.projauto.entity.Language;
import com.projauto.entity.MachineCategory;
import com.projauto.entity.Uom;
import com.projauto.entity.UomCategory;
import com.projauto.repository.CurrencyRepository;
import com.projauto.repository.LanguageRepository;
import com.projauto.repository.MachineCategoryRepository;
import com.projauto.repository.UomCategoryRepository;
import com.projauto.repository.UomRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.List;

/**
 * Seeds the master-data tables the first time the application starts.
 * Each block is guarded by a count check — if the table already has rows
 * the seed is skipped, so it is safe to restart the server repeatedly.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MasterDataSeeder implements CommandLineRunner {

    private final UomCategoryRepository    uomCategoryRepo;
    private final UomRepository            uomRepo;
    private final MachineCategoryRepository machineCategoryRepo;
    private final CurrencyRepository        currencyRepo;
    private final LanguageRepository        languageRepo;

    @Override
    public void run(String... args) {
        seedUomCategories();
        seedUoms();
        seedMachineCategories();
        seedCurrencies();
        seedLanguages();
    }

    /* ─── UOM Categories ──────────────────────────────────────────────────── */
    private void seedUomCategories() {
        if (uomCategoryRepo.count() > 0) return;
        log.info("Seeding UOM Categories...");

        uomCategoryRepo.saveAll(List.of(
            uomCat("LEN",    "Length",      "Linear measurements — meter, feet, inch", "ACTIVE"),
            uomCat("WEIGHT", "Weight",      "Mass measurements — kg, gram, ton",        "ACTIVE"),
            uomCat("VOL",    "Volume",      "Liquid & gas volume — liter, m³",          "ACTIVE"),
            uomCat("AREA",   "Area",        "Surface area — sqm, sqft, hectare",        "ACTIVE"),
            uomCat("TIME",   "Time",        "Duration — hour, day, week",               "ACTIVE"),
            uomCat("TEMP",   "Temperature", "Thermal measurements — °C, °F, K",         "INACTIVE")
        ));
        log.info("UOM Categories seeded.");
    }

    /* ─── Units of Measure ────────────────────────────────────────────────── */
    private void seedUoms() {
        if (uomRepo.count() > 0) return;
        log.info("Seeding Units of Measure...");

        UomCategory length = uomCategoryRepo.findByCategoryCode("LEN").orElse(null);
        UomCategory weight = uomCategoryRepo.findByCategoryCode("WEIGHT").orElse(null);
        UomCategory volume = uomCategoryRepo.findByCategoryCode("VOL").orElse(null);
        UomCategory area   = uomCategoryRepo.findByCategoryCode("AREA").orElse(null);
        UomCategory time   = uomCategoryRepo.findByCategoryCode("TIME").orElse(null);

        uomRepo.saveAll(List.of(
            // Length
            uom("M",   "Meter",        "m",   length, "ACTIVE"),
            uom("CM",  "Centimeter",   "cm",  length, "ACTIVE"),
            uom("FT",  "Foot",         "ft",  length, "ACTIVE"),
            uom("IN",  "Inch",         "in",  length, "ACTIVE"),
            uom("KM",  "Kilometer",    "km",  length, "ACTIVE"),
            // Weight
            uom("KG",  "Kilogram",     "kg",  weight, "ACTIVE"),
            uom("TON", "Metric Ton",   "t",   weight, "ACTIVE"),
            uom("GM",  "Gram",         "g",   weight, "INACTIVE"),
            uom("LB",  "Pound",        "lb",  weight, "ACTIVE"),
            // Volume
            uom("LTR", "Liter",        "L",   volume, "ACTIVE"),
            uom("CBM", "Cubic Meter",  "m³",  volume, "ACTIVE"),
            uom("GAL", "Gallon",       "gal", volume, "ACTIVE"),
            // Area
            uom("SQM", "Square Meter", "m²",  area,   "ACTIVE"),
            uom("SQF", "Square Foot",  "ft²", area,   "ACTIVE"),
            uom("HA",  "Hectare",      "ha",  area,   "ACTIVE"),
            // Time
            uom("HR",  "Hour",         "hr",  time,   "ACTIVE"),
            uom("DAY", "Day",          "day", time,   "ACTIVE"),
            uom("WK",  "Week",         "wk",  time,   "ACTIVE"),
            uom("MON", "Month",        "mo",  time,   "ACTIVE")
        ));
        log.info("Units of Measure seeded.");
    }

    /* ─── Machine Categories ──────────────────────────────────────────────── */
    private void seedMachineCategories() {
        if (machineCategoryRepo.count() > 0) return;
        log.info("Seeding Machine Categories...");

        machineCategoryRepo.saveAll(List.of(
            macCat("EXCV",  "Excavators",         "Hydraulic tracked & wheeled excavators",    "ACTIVE"),
            macCat("CRANE", "Cranes",             "Tower cranes, mobile cranes, overhead",      "ACTIVE"),
            macCat("COMP",  "Compactors",         "Soil, asphalt & landfill compactors",        "ACTIVE"),
            macCat("LIFT",  "Lifting Equipment",  "Forklifts, hoists, aerial work platforms",   "ACTIVE"),
            macCat("DUMP",  "Dump Trucks",        "Off-road and on-road dump trucks",           "ACTIVE"),
            macCat("CONC",  "Concrete Mixers",    "Transit mixers, batching plant equipment",   "ACTIVE"),
            macCat("BULL",  "Bulldozers",         "Track-type dozers, push-blade machines",     "ACTIVE"),
            macCat("GRDR",  "Graders",            "Motor graders for road base shaping",        "ACTIVE"),
            macCat("DRILL", "Drilling Rigs",      "Piling, rock drilling, directional boring",  "INACTIVE"),
            macCat("PUMP",  "Concrete Pumps",     "Boom & line pumps for concrete placement",   "ACTIVE")
        ));
        log.info("Machine Categories seeded.");
    }

    /* ─── Currencies ──────────────────────────────────────────────────────── */
    private void seedCurrencies() {
        if (currencyRepo.count() > 0) return;
        log.info("Seeding Currencies...");

        currencyRepo.saveAll(List.of(
            // Major World Currencies
            curr("USD", "US Dollar",              "$",    "United States",         "ACTIVE"),
            curr("EUR", "Euro",                   "€",    "European Union",        "ACTIVE"),
            curr("GBP", "British Pound",          "£",    "United Kingdom",        "ACTIVE"),
            curr("JPY", "Japanese Yen",           "¥",    "Japan",                 "ACTIVE"),
            curr("CNY", "Chinese Yuan",           "¥",    "China",                 "ACTIVE"),
            curr("CHF", "Swiss Franc",            "Fr",   "Switzerland",           "ACTIVE"),
            curr("CAD", "Canadian Dollar",        "C$",   "Canada",                "ACTIVE"),
            curr("AUD", "Australian Dollar",      "A$",   "Australia",             "ACTIVE"),
            curr("NZD", "New Zealand Dollar",     "NZ$",  "New Zealand",           "ACTIVE"),
            // Asia Pacific
            curr("SGD", "Singapore Dollar",       "S$",   "Singapore",             "ACTIVE"),
            curr("INR", "Indian Rupee",           "₹",    "India",                 "ACTIVE"),
            curr("PHP", "Philippine Peso",        "₱",    "Philippines",           "ACTIVE"),
            curr("MYR", "Malaysian Ringgit",      "RM",   "Malaysia",              "ACTIVE"),
            curr("THB", "Thai Baht",              "฿",    "Thailand",              "ACTIVE"),
            curr("IDR", "Indonesian Rupiah",      "Rp",   "Indonesia",             "ACTIVE"),
            curr("KRW", "South Korean Won",       "₩",    "South Korea",           "ACTIVE"),
            curr("HKD", "Hong Kong Dollar",       "HK$",  "Hong Kong",             "ACTIVE"),
            curr("BDT", "Bangladeshi Taka",       "৳",    "Bangladesh",            "ACTIVE"),
            curr("PKR", "Pakistani Rupee",        "₨",    "Pakistan",              "ACTIVE"),
            curr("VND", "Vietnamese Dong",        "₫",    "Vietnam",               "ACTIVE"),
            // Middle East
            curr("AED", "UAE Dirham",             "د.إ",  "United Arab Emirates",  "ACTIVE"),
            curr("SAR", "Saudi Riyal",            "﷼",    "Saudi Arabia",          "ACTIVE"),
            curr("QAR", "Qatari Riyal",           "﷼",    "Qatar",                 "ACTIVE"),
            curr("KWD", "Kuwaiti Dinar",          "د.ك",  "Kuwait",                "ACTIVE"),
            curr("OMR", "Omani Rial",             "﷼",    "Oman",                  "ACTIVE"),
            curr("BHD", "Bahraini Dinar",         "BD",   "Bahrain",               "ACTIVE"),
            curr("ILS", "Israeli New Shekel",     "₪",    "Israel",                "ACTIVE"),
            curr("TRY", "Turkish Lira",           "₺",    "Turkey",                "ACTIVE"),
            // Europe
            curr("SEK", "Swedish Krona",          "kr",   "Sweden",                "ACTIVE"),
            curr("NOK", "Norwegian Krone",        "kr",   "Norway",                "ACTIVE"),
            curr("DKK", "Danish Krone",           "kr",   "Denmark",               "ACTIVE"),
            curr("PLN", "Polish Zloty",           "zł",   "Poland",                "ACTIVE"),
            curr("CZK", "Czech Koruna",           "Kč",   "Czech Republic",        "ACTIVE"),
            curr("HUF", "Hungarian Forint",       "Ft",   "Hungary",               "INACTIVE"),
            curr("RUB", "Russian Ruble",          "₽",    "Russia",                "INACTIVE"),
            // Americas
            curr("BRL", "Brazilian Real",         "R$",   "Brazil",                "ACTIVE"),
            curr("MXN", "Mexican Peso",           "Mex$", "Mexico",                "ACTIVE"),
            curr("COP", "Colombian Peso",         "$",    "Colombia",              "ACTIVE"),
            curr("CLP", "Chilean Peso",           "CLP$", "Chile",                 "ACTIVE"),
            curr("ARS", "Argentine Peso",         "$",    "Argentina",             "INACTIVE"),
            // Africa
            curr("ZAR", "South African Rand",     "R",    "South Africa",          "ACTIVE"),
            curr("NGN", "Nigerian Naira",         "₦",    "Nigeria",               "ACTIVE"),
            curr("KES", "Kenyan Shilling",        "KSh",  "Kenya",                 "ACTIVE"),
            curr("EGP", "Egyptian Pound",         "£",    "Egypt",                 "ACTIVE"),
            curr("GHS", "Ghanaian Cedi",          "₵",    "Ghana",                 "ACTIVE")
        ));
        log.info("Currencies seeded.");
    }

    /* ─── Builder helpers ─────────────────────────────────────────────────── */
    private UomCategory uomCat(String code, String name, String desc, String status) {
        UomCategory e = new UomCategory();
        e.setCategoryCode(code);
        e.setCategoryName(name);
        e.setDescription(desc);
        e.setStatus(status);
        e.setCreatedBy("system");
        e.setCreatedDate(new Date());
        return e;
    }

    private Uom uom(String code, String name, String abbr, UomCategory cat, String status) {
        Uom e = new Uom();
        e.setUomCode(code);
        e.setUomName(name);
        e.setAbbreviation(abbr);
        e.setUomCategory(cat);
        e.setStatus(status);
        e.setCreatedBy("system");
        e.setCreatedDate(new Date());
        return e;
    }

    private MachineCategory macCat(String code, String name, String desc, String status) {
        MachineCategory e = new MachineCategory();
        e.setCategoryCode(code);
        e.setCategoryName(name);
        e.setDescription(desc);
        e.setStatus(status);
        e.setCreatedBy("system");
        e.setCreatedDate(new Date());
        return e;
    }

    private Currency curr(String code, String name, String symbol, String country, String status) {
        Currency e = new Currency();
        e.setCurrencyCode(code);
        e.setCurrencyName(name);
        e.setSymbol(symbol);
        e.setCountryName(country);
        e.setStatus(status);
        e.setCreatedBy("system");
        e.setCreatedDate(new Date());
        return e;
    }

    /* ─── Languages ───────────────────────────────────────────────────────── */
    private void seedLanguages() {
        if (languageRepo.count() > 0) return;
        log.info("Seeding Languages...");

        languageRepo.saveAll(List.of(
            lang("EN",  "English",            "English",          "ACTIVE"),
            lang("ZH",  "Chinese",             "中文",              "ACTIVE"),
            lang("HI",  "Hindi",               "हिन्दी",             "ACTIVE"),
            lang("ES",  "Spanish",             "Español",          "ACTIVE"),
            lang("AR",  "Arabic",              "العربية",           "ACTIVE"),
            lang("FR",  "French",              "Français",         "ACTIVE"),
            lang("DE",  "German",              "Deutsch",          "ACTIVE"),
            lang("PT",  "Portuguese",          "Português",        "ACTIVE"),
            lang("RU",  "Russian",             "Русский",          "ACTIVE"),
            lang("JA",  "Japanese",            "日本語",             "ACTIVE"),
            lang("KO",  "Korean",              "한국어",              "ACTIVE"),
            lang("IT",  "Italian",             "Italiano",         "ACTIVE"),
            lang("TR",  "Turkish",             "Türkçe",           "ACTIVE"),
            lang("NL",  "Dutch",               "Nederlands",       "ACTIVE"),
            lang("MS",  "Malay",               "Bahasa Melayu",    "ACTIVE")
        ));
        log.info("Languages seeded.");
    }

    private Language lang(String code, String name, String nativeName, String status) {
        Language e = new Language();
        e.setLanguageCode(code);
        e.setLanguageName(name);
        e.setNativeName(nativeName);
        e.setStatus(status);
        e.setCreatedBy("system");
        e.setCreatedDate(new Date());
        return e;
    }
}
