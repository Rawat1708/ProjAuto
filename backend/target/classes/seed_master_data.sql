-- =============================================================================
-- ProjAutoApp — Master Data Seed Script
-- Database  : newprojauto_db
-- Run once  : mysql -u <user> -p newprojauto_db < seed_master_data.sql
--             OR paste into MySQL Workbench / DBeaver query window
-- Safe      : Uses INSERT IGNORE so re-running won't duplicate rows
-- =============================================================================

USE newprojauto_db;

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. UOM CATEGORIES
-- ─────────────────────────────────────────────────────────────────────────────
INSERT IGNORE INTO uom_category (CATEGORY_CODE, CATEGORY_NAME, DESCRIPTION, STATUS, CREATED_BY, CREATED_DATE)
VALUES
    ('LEN',    'Length',       'Linear measurements — meter, feet, inch',   'ACTIVE',   'system', NOW()),
    ('WEIGHT', 'Weight',       'Mass measurements — kg, gram, ton',          'ACTIVE',   'system', NOW()),
    ('VOL',    'Volume',       'Liquid & gas volume — liter, m³',            'ACTIVE',   'system', NOW()),
    ('AREA',   'Area',         'Surface area — sqm, sqft, hectare',          'ACTIVE',   'system', NOW()),
    ('TIME',   'Time',         'Duration — hour, day, week',                 'ACTIVE',   'system', NOW()),
    ('TEMP',   'Temperature',  'Thermal measurements — °C, °F, K',           'INACTIVE', 'system', NOW());


-- ─────────────────────────────────────────────────────────────────────────────
-- 2. UNITS OF MEASURE  (references uom_category via subquery)
-- ─────────────────────────────────────────────────────────────────────────────
INSERT IGNORE INTO uom (UOM_CODE, UOM_NAME, ABBREVIATION, UOM_CATEGORY_ID, STATUS, CREATED_BY, CREATED_DATE)
VALUES
    -- Length
    ('M',   'Meter',            'm',   (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'LEN'),    'ACTIVE', 'system', NOW()),
    ('CM',  'Centimeter',       'cm',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'LEN'),    'ACTIVE', 'system', NOW()),
    ('FT',  'Foot',             'ft',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'LEN'),    'ACTIVE', 'system', NOW()),
    ('IN',  'Inch',             'in',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'LEN'),    'ACTIVE', 'system', NOW()),
    ('KM',  'Kilometer',        'km',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'LEN'),    'ACTIVE', 'system', NOW()),
    -- Weight
    ('KG',  'Kilogram',         'kg',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'WEIGHT'), 'ACTIVE', 'system', NOW()),
    ('G',   'Gram',             'g',   (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'WEIGHT'), 'ACTIVE', 'system', NOW()),
    ('TON', 'Metric Ton',       'MT',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'WEIGHT'), 'ACTIVE', 'system', NOW()),
    ('LB',  'Pound',            'lb',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'WEIGHT'), 'ACTIVE', 'system', NOW()),
    -- Volume
    ('L',   'Liter',            'L',   (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'VOL'),    'ACTIVE', 'system', NOW()),
    ('ML',  'Milliliter',       'mL',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'VOL'),    'ACTIVE', 'system', NOW()),
    ('M3',  'Cubic Meter',      'm³',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'VOL'),    'ACTIVE', 'system', NOW()),
    -- Area
    ('SQM', 'Square Meter',     'm²',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'AREA'),   'ACTIVE', 'system', NOW()),
    ('SQF', 'Square Foot',      'ft²', (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'AREA'),   'ACTIVE', 'system', NOW()),
    ('HA',  'Hectare',          'ha',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'AREA'),   'ACTIVE', 'system', NOW()),
    -- Time
    ('HR',  'Hour',             'hr',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'TIME'),   'ACTIVE', 'system', NOW()),
    ('DAY', 'Day',              'day', (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'TIME'),   'ACTIVE', 'system', NOW()),
    ('WK',  'Week',             'wk',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'TIME'),   'ACTIVE', 'system', NOW()),
    ('MON', 'Month',            'mo',  (SELECT ID FROM uom_category WHERE CATEGORY_CODE = 'TIME'),   'ACTIVE', 'system', NOW());


-- ─────────────────────────────────────────────────────────────────────────────
-- 3. MACHINE CATEGORIES
-- ─────────────────────────────────────────────────────────────────────────────
INSERT IGNORE INTO machine_category (CATEGORY_CODE, CATEGORY_NAME, DESCRIPTION, STATUS, CREATED_BY, CREATED_DATE)
VALUES
    ('EXCV',  'Excavators',         'Hydraulic tracked & wheeled excavators',   'ACTIVE',   'system', NOW()),
    ('CRANE', 'Cranes',             'Tower cranes, mobile cranes, overhead',     'ACTIVE',   'system', NOW()),
    ('COMP',  'Compactors',         'Soil, asphalt & landfill compactors',       'ACTIVE',   'system', NOW()),
    ('LIFT',  'Lifting Equipment',  'Forklifts, hoists, aerial work platforms',  'ACTIVE',   'system', NOW()),
    ('DUMP',  'Dump Trucks',        'Off-road and on-road dump trucks',          'ACTIVE',   'system', NOW()),
    ('CONC',  'Concrete Mixers',    'Transit mixers, batching plant equipment',  'ACTIVE',   'system', NOW()),
    ('BULL',  'Bulldozers',         'Track-type dozers, push-blade machines',    'ACTIVE',   'system', NOW()),
    ('GRDR',  'Graders',            'Motor graders for road base shaping',       'ACTIVE',   'system', NOW()),
    ('DRILL', 'Drilling Rigs',      'Piling, rock drilling, directional boring', 'INACTIVE', 'system', NOW()),
    ('PUMP',  'Concrete Pumps',     'Boom & line pumps for concrete placement',  'ACTIVE',   'system', NOW());


-- ─────────────────────────────────────────────────────────────────────────────
-- 4. ACTIVITY CATEGORIES
-- ─────────────────────────────────────────────────────────────────────────────
INSERT IGNORE INTO activity_category (CATEGORY_CODE, CATEGORY_NAME, DESCRIPTION, STATUS, CREATED_BY, CREATED_DATE)
VALUES
    ('CIVIL',   'Civil Work',           'Foundation, structure, concrete works',            'ACTIVE', 'system', NOW()),
    ('MECH',    'Mechanical Work',      'Piping, equipment installation, HVAC',             'ACTIVE', 'system', NOW()),
    ('ELEC',    'Electrical Work',      'Power, lighting, instrumentation & control',       'ACTIVE', 'system', NOW()),
    ('SITE',    'Site Preparation',     'Clearing, grading, earthwork, demolition',         'ACTIVE', 'system', NOW()),
    ('ARCH',    'Architectural Work',   'Finishes, cladding, interior fit-out',             'ACTIVE', 'system', NOW()),
    ('PROC',    'Procurement',          'Material & equipment procurement activities',      'ACTIVE', 'system', NOW()),
    ('INSP',    'Inspection & QC',      'Quality checks, testing, commissioning',           'ACTIVE', 'system', NOW()),
    ('ADMIN',   'Administration',       'Planning, documentation, coordination tasks',      'ACTIVE', 'system', NOW()),
    ('SAFETY',  'HSE Activities',       'Health, safety & environmental compliance',        'ACTIVE', 'system', NOW()),
    ('OTHER',   'Other Activities',     'Miscellaneous project activities',                 'ACTIVE', 'system', NOW());


-- ─────────────────────────────────────────────────────────────────────────────
-- 5. CURRENCIES
-- ─────────────────────────────────────────────────────────────────────────────
INSERT IGNORE INTO currency (CURRENCY_CODE, CURRENCY_NAME, SYMBOL, COUNTRY_NAME, STATUS, CREATED_BY, CREATED_DATE)
VALUES
    -- Major World
    ('USD', 'US Dollar',            '$',    'United States',          'ACTIVE',   'system', NOW()),
    ('EUR', 'Euro',                 '€',    'European Union',         'ACTIVE',   'system', NOW()),
    ('GBP', 'British Pound',        '£',    'United Kingdom',         'ACTIVE',   'system', NOW()),
    ('JPY', 'Japanese Yen',         '¥',    'Japan',                  'ACTIVE',   'system', NOW()),
    ('CNY', 'Chinese Yuan',         '¥',    'China',                  'ACTIVE',   'system', NOW()),
    ('CHF', 'Swiss Franc',          'Fr',   'Switzerland',            'ACTIVE',   'system', NOW()),
    ('CAD', 'Canadian Dollar',      'C$',   'Canada',                 'ACTIVE',   'system', NOW()),
    ('AUD', 'Australian Dollar',    'A$',   'Australia',              'ACTIVE',   'system', NOW()),
    ('NZD', 'New Zealand Dollar',   'NZ$',  'New Zealand',            'ACTIVE',   'system', NOW()),
    -- Asia Pacific
    ('SGD', 'Singapore Dollar',     'S$',   'Singapore',              'ACTIVE',   'system', NOW()),
    ('INR', 'Indian Rupee',         '₹',    'India',                  'ACTIVE',   'system', NOW()),
    ('PHP', 'Philippine Peso',      '₱',    'Philippines',            'ACTIVE',   'system', NOW()),
    ('MYR', 'Malaysian Ringgit',    'RM',   'Malaysia',               'ACTIVE',   'system', NOW()),
    ('THB', 'Thai Baht',            '฿',    'Thailand',               'ACTIVE',   'system', NOW()),
    ('IDR', 'Indonesian Rupiah',    'Rp',   'Indonesia',              'ACTIVE',   'system', NOW()),
    ('KRW', 'South Korean Won',     '₩',    'South Korea',            'ACTIVE',   'system', NOW()),
    ('HKD', 'Hong Kong Dollar',     'HK$',  'Hong Kong',              'ACTIVE',   'system', NOW()),
    ('BDT', 'Bangladeshi Taka',     '৳',    'Bangladesh',             'ACTIVE',   'system', NOW()),
    ('PKR', 'Pakistani Rupee',      '₨',    'Pakistan',               'ACTIVE',   'system', NOW()),
    ('VND', 'Vietnamese Dong',      '₫',    'Vietnam',                'ACTIVE',   'system', NOW()),
    -- Middle East
    ('AED', 'UAE Dirham',           'د.إ',  'United Arab Emirates',   'ACTIVE',   'system', NOW()),
    ('SAR', 'Saudi Riyal',          '﷼',    'Saudi Arabia',           'ACTIVE',   'system', NOW()),
    ('QAR', 'Qatari Riyal',         '﷼',    'Qatar',                  'ACTIVE',   'system', NOW()),
    ('KWD', 'Kuwaiti Dinar',        'د.ك',  'Kuwait',                 'ACTIVE',   'system', NOW()),
    ('OMR', 'Omani Rial',           '﷼',    'Oman',                   'ACTIVE',   'system', NOW()),
    ('BHD', 'Bahraini Dinar',       'BD',   'Bahrain',                'ACTIVE',   'system', NOW()),
    ('ILS', 'Israeli New Shekel',   '₪',    'Israel',                 'ACTIVE',   'system', NOW()),
    ('TRY', 'Turkish Lira',         '₺',    'Turkey',                 'ACTIVE',   'system', NOW()),
    -- Europe
    ('SEK', 'Swedish Krona',        'kr',   'Sweden',                 'ACTIVE',   'system', NOW()),
    ('NOK', 'Norwegian Krone',      'kr',   'Norway',                 'ACTIVE',   'system', NOW()),
    ('DKK', 'Danish Krone',         'kr',   'Denmark',                'ACTIVE',   'system', NOW()),
    ('PLN', 'Polish Zloty',         'zł',   'Poland',                 'ACTIVE',   'system', NOW()),
    ('CZK', 'Czech Koruna',         'Kč',   'Czech Republic',         'ACTIVE',   'system', NOW()),
    ('HUF', 'Hungarian Forint',     'Ft',   'Hungary',                'INACTIVE', 'system', NOW()),
    ('RUB', 'Russian Ruble',        '₽',    'Russia',                 'INACTIVE', 'system', NOW()),
    -- Americas
    ('BRL', 'Brazilian Real',       'R$',   'Brazil',                 'ACTIVE',   'system', NOW()),
    ('MXN', 'Mexican Peso',         'Mex$', 'Mexico',                 'ACTIVE',   'system', NOW()),
    ('COP', 'Colombian Peso',       '$',    'Colombia',               'ACTIVE',   'system', NOW()),
    ('CLP', 'Chilean Peso',         'CLP$', 'Chile',                  'ACTIVE',   'system', NOW()),
    ('ARS', 'Argentine Peso',       '$',    'Argentina',              'INACTIVE', 'system', NOW()),
    -- Africa
    ('ZAR', 'South African Rand',   'R',    'South Africa',           'ACTIVE',   'system', NOW()),
    ('NGN', 'Nigerian Naira',       '₦',    'Nigeria',                'ACTIVE',   'system', NOW()),
    ('KES', 'Kenyan Shilling',      'KSh',  'Kenya',                  'ACTIVE',   'system', NOW()),
    ('EGP', 'Egyptian Pound',       '£',    'Egypt',                  'ACTIVE',   'system', NOW()),
    ('GHS', 'Ghanaian Cedi',        '₵',    'Ghana',                  'ACTIVE',   'system', NOW());


-- ─────────────────────────────────────────────────────────────────────────────
-- 5. LANGUAGES
-- ─────────────────────────────────────────────────────────────────────────────
INSERT IGNORE INTO language (LANGUAGE_CODE, LANGUAGE_NAME, NATIVE_NAME, STATUS, CREATED_BY, CREATED_DATE)
VALUES
    ('EN',  'English',    'English',         'ACTIVE',   'system', NOW()),
    ('ZH',  'Chinese',    '中文',             'ACTIVE',   'system', NOW()),
    ('HI',  'Hindi',      'हिन्दी',           'ACTIVE',   'system', NOW()),
    ('ES',  'Spanish',    'Español',         'ACTIVE',   'system', NOW()),
    ('AR',  'Arabic',     'العربية',          'ACTIVE',   'system', NOW()),
    ('FR',  'French',     'Français',        'ACTIVE',   'system', NOW()),
    ('DE',  'German',     'Deutsch',         'ACTIVE',   'system', NOW()),
    ('PT',  'Portuguese', 'Português',       'ACTIVE',   'system', NOW()),
    ('RU',  'Russian',    'Русский',         'ACTIVE',   'system', NOW()),
    ('JA',  'Japanese',   '日本語',           'ACTIVE',   'system', NOW()),
    ('KO',  'Korean',     '한국어',           'ACTIVE',   'system', NOW()),
    ('IT',  'Italian',    'Italiano',        'ACTIVE',   'system', NOW()),
    ('TR',  'Turkish',    'Türkçe',          'ACTIVE',   'system', NOW()),
    ('NL',  'Dutch',      'Nederlands',      'ACTIVE',   'system', NOW()),
    ('MS',  'Malay',      'Bahasa Melayu',   'ACTIVE',   'system', NOW());


-- =============================================================================
-- Done. Verify with:
--   SELECT 'uom_category' AS tbl, COUNT(*) FROM uom_category
--   UNION ALL SELECT 'uom',              COUNT(*) FROM uom
--   UNION ALL SELECT 'machine_category', COUNT(*) FROM machine_category
--   UNION ALL SELECT 'currency',         COUNT(*) FROM currency
--   UNION ALL SELECT 'language',         COUNT(*) FROM language;
-- =============================================================================
