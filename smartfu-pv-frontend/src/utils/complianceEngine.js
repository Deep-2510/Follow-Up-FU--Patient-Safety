// Region-Aware Compliance Engine
export class ComplianceEngine {
  
  static regionConfigs = {
    us: {
      name: 'United States',
      regulations: ['FDA 21 CFR 314.80', 'FDA 21 CFR 600.80'],
      language: 'en',
      privacyNotice: 'This information is collected in compliance with FDA regulations and HIPAA privacy rules.',
      mandatoryFields: [
        'patient_age',
        'patient_gender',
        'adverse_event',
        'severity',
        'drug_name',
        'onset_date'
      ],
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      reportingDeadline: 15, // days
      contactPreferences: ['email', 'phone', 'mail']
    },
    eu: {
      name: 'European Union',
      regulations: ['EMA GVP', 'EU Directive 2010/84/EU'],
      language: 'en',
      privacyNotice: 'Your data will be processed in accordance with the General Data Protection Regulation (GDPR).',
      mandatoryFields: [
        'patient_age',
        'patient_gender',
        'adverse_event',
        'severity',
        'suspected_drug',
        'country_of_incidence'
      ],
      timezone: 'Europe/Brussels',
      dateFormat: 'DD/MM/YYYY',
      reportingDeadline: 15,
      contactPreferences: ['email', 'portal']
    },
    uk: {
      name: 'United Kingdom',
      regulations: ['MHRA Guidance', 'UK GDPR'],
      language: 'en',
      privacyNotice: 'Data processing complies with UK GDPR and MHRA requirements.',
      mandatoryFields: [
        'patient_age',
        'patient_gender',
        'adverse_event',
        'severity',
        'drug_name',
        'onset_date'
      ],
      timezone: 'Europe/London',
      dateFormat: 'DD/MM/YYYY',
      reportingDeadline: 14,
      contactPreferences: ['email', 'yellow_card']
    },
    jp: {
      name: 'Japan',
      regulations: ['PMDA Ordinance', 'MHLW Notification'],
      language: 'ja',
      privacyNotice: '情報は個人情報保護法に基づいて処理されます。',
      mandatoryFields: [
        'patient_age',
        'patient_gender',
        'adverse_event',
        'severity',
        'drug_name',
        'onset_date',
        'reporter_contact'
      ],
      timezone: 'Asia/Tokyo',
      dateFormat: 'YYYY/MM/DD',
      reportingDeadline: 30,
      contactPreferences: ['fax', 'email', 'paper']
    },
    global: {
      name: 'Global',
      regulations: ['ICH E2B', 'CIOMS'],
      language: 'en',
      privacyNotice: 'Data collected according to international pharmacovigilance standards.',
      mandatoryFields: [
        'patient_age',
        'patient_gender',
        'adverse_event',
        'severity',
        'drug_name'
      ],
      timezone: 'UTC',
      dateFormat: 'YYYY-MM-DD',
      reportingDeadline: 15,
      contactPreferences: ['email']
    }
  };
  
  static getRegionConfig(regionCode) {
    return this.regionConfigs[regionCode] || this.regionConfigs.global;
  }
  
  static validateForRegion(data, regionCode) {
    const config = this.getRegionConfig(regionCode);
    const errors = [];
    const warnings = [];
    
    // Check mandatory fields
    config.mandatoryFields.forEach(field => {
      if (!data[field] || data[field].toString().trim() === '') {
        errors.push({
          field,
          message: `Field '${field}' is mandatory for ${config.name} region`,
          regulation: config.regulations[0]
        });
      }
    });
    
    // Validate dates
    if (data.onset_date) {
      if (!this.isValidDate(data.onset_date)) {
        warnings.push({
          field: 'onset_date',
          message: 'Date format may not comply with regional standards',
          suggestion: `Use format: ${config.dateFormat}`
        });
      }
    }
    
    // Check reporting deadlines
    if (data.onset_date && data.report_date) {
      const daysSinceOnset = this.daysBetween(data.onset_date, data.report_date);
      if (daysSinceOnset > config.reportingDeadline) {
        warnings.push({
          type: 'deadline',
          message: `Report submitted ${daysSinceOnset - config.reportingDeadline} days after recommended deadline`,
          regulation: config.regulations[0],
          deadline: config.reportingDeadline
        });
      }
    }
    
    return { errors, warnings, config };
  }
  
  static adaptFormForRegion(formFields, regionCode) {
    const config = this.getRegionConfig(regionCode);
    const adaptedFields = [...formFields];
    
    // Add region-specific fields
    if (regionCode === 'eu') {
      adaptedFields.push({
        id: 'country_of_incidence',
        label: 'Country of Incidence',
        type: 'select',
        required: true,
        options: ['Germany', 'France', 'Italy', 'Spain', 'Other EU Country']
      });
    }
    
    if (regionCode === 'jp') {
      adaptedFields.push({
        id: 'reporter_contact',
        label: 'Reporter Contact Information',
        type: 'text',
        required: true
      });
    }
    
    // Update labels based on language
    adaptedFields.forEach(field => {
      if (config.language !== 'en') {
        field.label = this.translateLabel(field.label, config.language);
      }
    });
    
    return adaptedFields;
  }
  
  static translateLabel(label, language) {
    // Simplified translation - in production would use i18n
    const translations = {
      'Patient Age': { ja: '患者年齢', es: 'Edad del Paciente', fr: 'Âge du patient' },
      'Adverse Event': { ja: '有害事象', es: 'Evento Adverso', fr: 'Événement indésirable' },
      'Severity': { ja: '重症度', es: 'Gravedad', fr: 'Gravité' }
    };
    
    return translations[label]?.[language] || label;
  }
  
  static generatePrivacyNotice(regionCode) {
    const config = this.getRegionConfig(regionCode);
    return {
      notice: config.privacyNotice,
      regulations: config.regulations,
      contactMethod: config.contactPreferences[0],
      language: config.language
    };
  }
  
  static isValidDate(dateString) {
    return !isNaN(new Date(dateString).getTime());
  }
  
  static daysBetween(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  
  // Human-First Language Adaptation
  static adaptLanguageForAudience(text, audience) {
    const adaptations = {
      patient: {
        replacements: [
          ['adverse event', 'health concern'],
          ['medication', 'medicine'],
          ['administered', 'given'],
          ['contraindication', 'reason not to take'],
          ['concomitant', 'other']
        ],
        tone: 'empathetic',
        readingLevel: '6th grade'
      },
      hcp: {
        replacements: [
          ['health concern', 'adverse event'],
          ['medicine', 'medication'],
          ['given', 'administered']
        ],
        tone: 'clinical',
        readingLevel: 'professional'
      },
      analyst: {
        replacements: [],
        tone: 'technical',
        readingLevel: 'expert'
      }
    };
    
    const config = adaptations[audience] || adaptations.hcp;
    let adaptedText = text;
    
    config.replacements.forEach(([from, to]) => {
      adaptedText = adaptedText.replace(new RegExp(from, 'gi'), to);
    });
    
    return {
      text: adaptedText,
      tone: config.tone,
      readingLevel: config.readingLevel,
      audience
    };
  }
}