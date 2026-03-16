package com.projauto.repository;

import com.projauto.entity.Language;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LanguageRepository extends JpaRepository<Language, Long> {

    boolean existsByLanguageCode(String languageCode);
    boolean existsByLanguageName(String languageName);
    boolean existsByLanguageCodeAndIdNot(String languageCode, Long id);
    boolean existsByLanguageNameAndIdNot(String languageName, Long id);
}
