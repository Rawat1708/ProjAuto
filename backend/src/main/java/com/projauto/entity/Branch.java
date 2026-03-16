package com.projauto.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "branch", uniqueConstraints = @UniqueConstraint(columnNames = {"BRANCH_NAME", "BRANCH_CODE"}))
public class Branch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "COMPANY_ID", nullable = false)
    private Company company;

    @Column(name = "BRANCH_NAME", nullable = false)
    private String branchName;

    @Column(name = "BRANCH_CODE", nullable = false)
    private String branchCode;

    @Column(name = "IS_HEAD_OFFICE")
    private boolean isHeadOffice;

    @Column(name = "PIC_NAME")
    private String picName;

    @Column(name = "PIC_EMAIL_ID")
    private String picEmailId;

    @Column(name = "CONTACT_NUMBER_OFFICE")
    private String contactNumberOffice;

    @Column(name = "CONTACT_NUMBER_MOBILE")
    private String contactNumberMobile;

    @Column(name = "ADDRESS_LINE_1")
    private String addressLine1;

    @Column(name = "ADDRESS_LINE_2")
    private String addressLine2;

    @Column(name = "POSTAL_CODE")
    private String postalCode;

    @Column(name = "BRANCH_STATUS")
    private String branchStatus = "ACTIVE";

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
}
