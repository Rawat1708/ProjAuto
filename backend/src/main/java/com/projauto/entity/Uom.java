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
@Table(name = "uom")
public class Uom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID", unique = true, nullable = false)
    private Long id;

    @Column(name = "UOM_CODE", unique = true, nullable = false, length = 20)
    private String uomCode;

    @Column(name = "UOM_NAME", unique = true, nullable = false, length = 100)
    private String uomName;

    @Column(name = "ABBREVIATION", length = 20)
    private String abbreviation;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "UOM_CATEGORY_ID")
    private UomCategory uomCategory;

    @Column(name = "STATUS", length = 20)
    private String status = "ACTIVE";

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
