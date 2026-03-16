package com.projauto.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;
import java.util.LinkedHashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "company", uniqueConstraints = @UniqueConstraint(columnNames = {"COMPANY_CODE", "COMPANY_NAME"}))
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID", unique = true, nullable = false)
    private Long id;

    @Column(name = "COMPANY_NAME", unique = true, nullable = false, length = 100)
    private String companyName;

    @Column(name = "COMPANY_CODE", unique = true, nullable = false, length = 20)
    private String companyCode;

    @Column(name = "COMPANY_TYPE", length = 50)
    private String companyType;

    @Column(name = "PIC_NAME", nullable = false)
    private String picName;

    @Column(name = "PIC_EMAIL_ID", nullable = false)
    private String picEmailId;

    @Column(name = "PIC_CONTACT_NUMBER", nullable = false, length = 20)
    private String picContactNumber;

    @Column(name = "ADDRESS_LINE_1", length = 200)
    private String addressLine1;

    @Column(name = "ADDRESS_LINE_2", length = 200)
    private String addressLine2;

    @Column(name = "POSTAL_CODE")
    private String postalCode;

    @Column(name = "COMPANY_STATUS")
    private String companyStatus = "ACTIVE";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PARENT_COMPANY_ID")
    private Company parentCompany;

    @Column(name = "CREATED_BY")
    private String createdBy;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "CREATED_DATE")
    private Date createdDate;

    @Column(name = "MODIFIED_BY")
    private String modifiedBy;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "MODIFIED_DATE")
    private Date modifiedDate;

    @OneToMany(fetch = FetchType.LAZY, mappedBy = "company")
    private Set<Branch> branches = new LinkedHashSet<>();

    @OneToMany(fetch = FetchType.LAZY, mappedBy = "company")
    private Set<Department> departments = new LinkedHashSet<>();
}
