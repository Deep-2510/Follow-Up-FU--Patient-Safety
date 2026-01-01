// One-Click Medical Narrative Builder
export class NarrativeBuilder {
  
  static buildNarrative(data) {
    const template = this.selectTemplate(data.severity, data.drug_class);
    const narrative = this.fillTemplate(template, data);
    const codedNarrative = this.addMedDRACodes(narrative, data.adverse_event);
    
    return {
      narrative,
      codedNarrative,
      wordCount: narrative.split(' ').length,
      readabilityScore: this.calculateReadability(narrative),
      suggestedCodes: codedNarrative.codes,
      exportFormats: ['E2B(R3)', 'CIOMS', 'FDA 3500A', 'MedWatch']
    };
  }
  
  static selectTemplate(severity, drugClass) {
    const templates = {
      'life-threatening': `
        A ${severity} adverse event was reported in a [PATIENT_AGE]-year-old [PATIENT_GENDER] patient 
        treated with [DRUG_NAME] ([DRUG_CLASS]). The event, described as "[ADVERSE_EVENT]", 
        occurred on [ONSET_DATE] and required [INTERVENTION]. 
        The outcome was [OUTCOME]. 
        ${drugClass === 'chemotherapy' ? 'Given the chemotherapy nature of the drug, this event is of particular concern.' : ''}
        This case meets the criteria for expedited reporting.
      `,
      'severe': `
        A serious adverse event of [SEVERITY] severity occurred in a [PATIENT_AGE]-year-old 
        [PATIENT_GENDER] patient following administration of [DRUG_NAME]. 
        The reported event was "[ADVERSE_EVENT]" with onset on [ONSET_DATE]. 
        ${this.getTreatmentText(data.treatment)}
        The patient's outcome was [OUTCOME]. 
        Relevant medical history includes: [MEDICAL_HISTORY].
      `,
      'moderate': `
        A moderate adverse event was reported for [DRUG_NAME] in a [PATIENT_AGE]-year-old 
        [PATIENT_GENDER] patient. The event "[ADVERSE_EVENT]" started on [ONSET_DATE] 
        and ${data.outcome ? `resulted in ${data.outcome}` : 'was ongoing at the time of reporting'}.
        ${data.concomitant_meds ? `Concomitant medications included: ${data.concomitant_meds}.` : ''}
      `,
      'mild': `
        A mild adverse event was reported in association with [DRUG_NAME]. 
        The patient, a [PATIENT_AGE]-year-old [PATIENT_GENDER], experienced "[ADVERSE_EVENT]" 
        beginning [ONSET_DATE]. No intervention was required and the outcome was [OUTCOME].
      `
    };
    
    return templates[severity] || templates.moderate;
  }
  
  static fillTemplate(template, data) {
    let narrative = template;
    
    // Replace placeholders with actual data
    const replacements = {
      '[PATIENT_AGE]': data.patient_age || 'unknown',
      '[PATIENT_GENDER]': data.patient_gender || 'unknown',
      '[DRUG_NAME]': data.drug_name || 'the suspect drug',
      '[DRUG_CLASS]': data.drug_class || 'unknown class',
      '[ADVERSE_EVENT]': data.adverse_event || 'the reported event',
      '[ONSET_DATE]': data.onset_date || 'an unspecified date',
      '[SEVERITY]': data.severity || 'unknown',
      '[OUTCOME]': data.outcome || 'unknown',
      '[INTERVENTION]': data.intervention || 'unspecified intervention',
      '[MEDICAL_HISTORY]': data.medical_history || 'none reported',
      '[TREATMENT]': data.treatment || 'none reported'
    };
    
    Object.entries(replacements).forEach(([placeholder, value]) => {
      narrative = narrative.replace(placeholder, value);
    });
    
    // Clean up any remaining placeholders
    narrative = narrative.replace(/\[.*?\]/g, 'unknown');
    
    return narrative.trim();
  }
  
  static getTreatmentText(treatment) {
    if (!treatment) return 'No specific treatment was reported.';
    return `Treatment included: ${treatment}.`;
  }
  
  static addMedDRACodes(narrative, adverseEvent) {
    const meddraCodes = this.mapToMedDRA(adverseEvent);
    
    const codedNarrative = narrative;
    const codes = meddraCodes.map(code => ({
      code: code.meddraCode,
      term: code.preferredTerm,
      level: code.level,
      systemOrganClass: code.soc
    }));
    
    return {
      narrative: codedNarrative,
      codes,
      primaryCode: codes[0],
      secondaryCodes: codes.slice(1)
    };
  }
  
  static mapToMedDRA(eventText) {
    const mappings = {
      'allergic': [
        { meddraCode: '10001797', preferredTerm: 'Hypersensitivity', level: 'PT', soc: 'Immune system disorders' }
      ],
      'rash': [
        { meddraCode: '10017947', preferredTerm: 'Rash', level: 'PT', soc: 'Skin and subcutaneous tissue disorders' }
      ],
      'headache': [
        { meddraCode: '10019211', preferredTerm: 'Headache', level: 'PT', soc: 'Nervous system disorders' }
      ],
      'nausea': [
        { meddraCode: '10028813', preferredTerm: 'Nausea', level: 'PT', soc: 'Gastrointestinal disorders' }
      ],
      'bleeding': [
        { meddraCode: '10005329', preferredTerm: 'Haemorrhage', level: 'PT', soc: 'Vascular disorders' }
      ]
    };
    
    const foundCodes = [];
    
    Object.entries(mappings).forEach(([keyword, codes]) => {
      if (eventText.toLowerCase().includes(keyword.toLowerCase())) {
        foundCodes.push(...codes);
      }
    });
    
    // Add default if no specific codes found
    if (foundCodes.length === 0) {
      foundCodes.push({
        meddraCode: '10014698',
        preferredTerm: 'Generalised adverse reaction',
        level: 'PT',
        soc: 'General disorders and administration site conditions'
      });
    }
    
    return foundCodes;
  }
  
  static calculateReadability(text) {
    // Flesch-Kincaid Grade Level approximation
    const words = text.split(' ').length;
    const sentences = text.split(/[.!?]+/).length;
    const syllables = this.countSyllables(text);
    
    if (words === 0 || sentences === 0) return 0;
    
    const score = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
    return Math.round(score * 10) / 10;
  }
  
  static countSyllables(text) {
    // Simplified syllable counting
    return text.toLowerCase()
      .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
      .replace(/^y/, '')
      .match(/[aeiouy]{1,2}/g)?.length || 0;
  }
  
  // Generate export in different formats
  static generateExport(narrativeData, format) {
    const exports = {
      'E2B(R3)': this.generateE2B(narrativeData),
      'CIOMS': this.generateCIOMS(narrativeData),
      'FDA 3500A': this.generateFDA3500A(narrativeData),
      'MedWatch': this.generateMedWatch(narrativeData)
    };
    
    return exports[format] || exports['E2B(R3)'];
  }
  
  static generateE2B(data) {
    return {
      format: 'E2B(R3) XML',
      sections: {
        administration: {
          sender: { organization: 'SmartFU PV', messageType: 'adverseEvent' },
          receiver: { organization: 'Regulatory Authority', messageFormat: 'E2B(R3)' }
        },
        patient: {
          age: data.patient_age,
          gender: data.patient_gender,
          medicalHistory: data.medical_history
        },
        reaction: {
          reaction: data.adverse_event,
          onsetDate: data.onset_date,
          outcome: data.outcome,
          seriousness: data.severity === 'severe' || data.severity === 'life-threatening'
        },
        drug: {
          name: data.drug_name,
          dosage: data.dosage,
          route: data.route,
          indication: data.indication
        }
      }
    };
  }
  
  static generateCIOMS(data) {
    return {
      format: 'CIOMS Form',
      sections: ['Patient Information', 'Suspected Drug(s)', 'Reaction(s)', 'Narrative'],
      narrative: data.narrative
    };
  }
}