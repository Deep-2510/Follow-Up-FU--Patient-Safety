// AI Engine for Smart Question Reduction and Risk Assessment
export class AIEngine {
  
  // Smart Question Reduction Engine
  static getSmartQuestions(existingData, caseType) {
    const allQuestions = this.getStandardQuestions(caseType);
    
    // Filter out questions that already have answers
    const missingQuestions = allQuestions.filter(question => {
      const fieldName = question.field;
      return !existingData[fieldName] || existingData[fieldName].trim() === '';
    });
    
    // Prioritize questions based on risk and importance
    return this.prioritizeQuestions(missingQuestions, existingData);
  }
  
  static getStandardQuestions(caseType) {
    const baseQuestions = [
      { id: 'severity', field: 'severity', question: 'What is the severity of the adverse event?', required: true, priority: 1 },
      { id: 'onset', field: 'onset_date', question: 'When did the symptoms start?', required: true, priority: 2 },
      { id: 'treatment', field: 'treatment', question: 'What treatment was given?', required: false, priority: 3 },
      { id: 'outcome', field: 'outcome', question: 'What was the outcome?', required: false, priority: 4 },
      { id: 'reaction', field: 'reaction_description', question: 'Please describe the reaction in detail', required: true, priority: 1 }
    ];
    
    // Add case-specific questions
    if (caseType === 'serious') {
      baseQuestions.push(
        { id: 'hospitalization', field: 'hospitalization', question: 'Was hospitalization required?', required: true, priority: 1 },
        { id: 'death', field: 'death', question: 'Did the event result in death?', required: true, priority: 1 }
      );
    }
    
    return baseQuestions;
  }
  
  static prioritizeQuestions(questions, context) {
    return questions.sort((a, b) => {
      // Higher priority first
      if (a.priority !== b.priority) return a.priority - b.priority;
      
      // Required questions first
      if (a.required && !b.required) return -1;
      if (!a.required && b.required) return 1;
      
      return 0;
    });
  }
  
  // Response Confidence Score Calculator
  static calculateConfidenceScore(responseData) {
    let score = 0;
    let maxScore = 0;
    
    const metrics = [
      { field: 'severity', weight: 20, check: (val) => val && ['mild', 'moderate', 'severe', 'life-threatening'].includes(val) },
      { field: 'onset_date', weight: 15, check: (val) => val && !isNaN(new Date(val).getTime()) },
      { field: 'reaction_description', weight: 25, check: (val) => val && val.length > 20 },
      { field: 'treatment', weight: 10, check: (val) => val && val.trim().length > 0 },
      { field: 'outcome', weight: 15, check: (val) => val && val.trim().length > 0 },
      { field: 'patient_age', weight: 10, check: (val) => val && !isNaN(parseInt(val)) },
      { field: 'drug_dose', weight: 5, check: (val) => val && val.trim().length > 0 }
    ];
    
    metrics.forEach(metric => {
      maxScore += metric.weight;
      if (metric.check(responseData[metric.field])) {
        score += metric.weight;
      }
    });
    
    // Time-based bonus (faster responses get higher score)
    if (responseData.response_time) {
      const timeBonus = Math.max(0, 100 - (responseData.response_time / 1000)); // 100-second max
      score += Math.min(10, timeBonus / 10);
      maxScore += 10;
    }
    
    // Consistency check bonus
    if (this.checkConsistency(responseData)) {
      score += 15;
      maxScore += 15;
    }
    
    return Math.round((score / maxScore) * 100);
  }
  
  static checkConsistency(data) {
    // Check for logical consistency in responses
    const checks = [];
    
    if (data.severity === 'life-threatening' && data.outcome === 'recovered') {
      checks.push(false); // Inconsistent
    }
    
    if (data.hospitalization === 'yes' && !data.hospitalization_duration) {
      checks.push(false); // Missing hospitalization duration
    }
    
    return checks.every(check => check !== false);
  }
  
  // Explainable AI - Generate explanations for risk scores
  static explainRiskScore(score, context) {
    const explanations = [];
    
    if (score >= 80) {
      explanations.push({
        type: 'critical',
        title: 'High Risk Triggered',
        description: 'Multiple high-risk factors detected',
        factors: [
          { factor: 'Severity', value: context.severity, impact: 'High' },
          { factor: 'Patient Age', value: context.patient_age, impact: context.patient_age > 65 ? 'High' : 'Medium' },
          { factor: 'Drug Class', value: context.drug_class, impact: this.getDrugClassImpact(context.drug_class) }
        ],
        recommendation: 'Immediate follow-up required. Escalate to senior safety officer.'
      });
    } else if (score >= 60) {
      explanations.push({
        type: 'high',
        title: 'Moderate-High Risk',
        description: 'Several concerning factors present',
        factors: [
          { factor: 'Adverse Event Type', value: this.analyzeEventType(context.adverse_event), impact: 'Medium' }
        ],
        recommendation: 'Priority follow-up within 24 hours.'
      });
    }
    
    // Add rule-based explanations
    if (context.adverse_event?.toLowerCase().includes('death')) {
      explanations.push({
        type: 'rule',
        title: 'Rule: Death Mention',
        description: 'Report mentions death, automatically triggering high priority',
        ruleId: 'RULE-001',
        regulation: 'FDA 21 CFR 314.80'
      });
    }
    
    if (context.drug_class === 'chemotherapy') {
      explanations.push({
        type: 'rule',
        title: 'Rule: High-Risk Drug Class',
        description: 'Chemotherapy drugs have higher monitoring requirements',
        ruleId: 'RULE-002',
        regulation: 'EMA Guideline on good pharmacovigilance practices (GVP)'
      });
    }
    
    return explanations;
  }
  
  static getDrugClassImpact(drugClass) {
    const impacts = {
      'chemotherapy': 'High',
      'anticoagulant': 'High',
      'biologic': 'Medium',
      'opioid': 'High',
      'other': 'Low'
    };
    return impacts[drugClass] || 'Low';
  }
  
  static analyzeEventType(eventText) {
    const keywords = {
      'allergic': 'Allergic Reaction',
      'bleeding': 'Bleeding Event',
      'cardiac': 'Cardiac Event',
      'neurological': 'Neurological Event',
      'hepatic': 'Liver Event'
    };
    
    for (const [keyword, type] of Object.entries(keywords)) {
      if (eventText.toLowerCase().includes(keyword)) {
        return type;
      }
    }
    
    return 'General Adverse Event';
  }
  
  // Follow-Up Fatigue Index Calculator
  static calculateFatigueIndex(contactHistory) {
    if (!contactHistory || contactHistory.length === 0) return 0;
    
    const recentContacts = contactHistory.filter(contact => {
      const contactDate = new Date(contact.date);
      const daysAgo = (Date.now() - contactDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo <= 30; // Last 30 days
    });
    
    const baseScore = Math.min(100, recentContacts.length * 20);
    
    // Adjust for contact frequency
    if (recentContacts.length >= 5) {
      return Math.min(100, baseScore + 30);
    }
    
    return baseScore;
  }
  
  // Generate Trust-Verified Link Data
  static generateTrustLink(caseId, companyName) {
    const timestamp = Date.now();
    const verificationCode = btoa(`${caseId}:${timestamp}:${companyName}`).slice(0, 20);
    
    return {
      link: `https://trustfu-pv.com/verify/${verificationCode}`,
      verificationCode,
      timestamp,
      companyName,
      caseId,
      securityLevel: 'high',
      expiresAt: new Date(timestamp + 30 * 24 * 60 * 60 * 1000) // 30 days
    };
  }
}