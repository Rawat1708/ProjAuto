package com.projauto.repository;

import com.projauto.entity.Currency;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CurrencyRepository extends JpaRepository<Currency, Long> {
    boolean existsByCurrencyCode(String currencyCode);
    boolean existsByCurrencyName(String currencyName);
    boolean existsByCurrencyCodeAndIdNot(String currencyCode, Long id);
    boolean existsByCurrencyNameAndIdNot(String currencyName, Long id);
}
