import React from 'react';
import PropTypes from 'prop-types';
import { AlertTriangle, CheckCircle, RefreshCw, AlertCircle, ShieldAlert, ShieldQuestion, ClipboardList } from 'lucide-react';

const HighlightedText = ({ text, words }) => {
  if (!words || words.length === 0) return <p className="text-cyan-800 italic whitespace-pre-wrap">"{text}"</p>;
  
  const escapedWords = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`\\b(${escapedWords.join('|')})\\b`, 'gi');
  const parts = text.split(regex);
  
  return (
    <p className="text-cyan-800 italic whitespace-pre-wrap max-h-48 overflow-y-auto">
      "
      {parts.map((part, i) => {
        const isMatch = words.some(w => w.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <mark key={i} className="bg-red-200 text-red-900 px-0.5 rounded font-medium">{part}</mark>
        ) : (
          part
        );
      })}
      "
    </p>
  );
};

const ResultCard = ({ result, onReset }) => {
  if (!result) return null;

  // Get dynamic SOC theme based on 4-tier risk level
  const getTheme = (riskLevel) => {
    switch (riskLevel) {
      case 'CRITICAL':
        return {
          bannerBg: 'bg-purple-100',
          bannerBorder: 'border-purple-300',
          bannerText: 'text-purple-800',
          icon: ShieldAlert,
          progressFill: 'bg-purple-600',
          badgeBg: 'bg-purple-200',
          badgeText: 'text-purple-800',
          accentBorder: 'border-purple-500',
          title: 'CRITICAL THREAT DETECTED'
        };
      case 'HIGH':
        return {
          bannerBg: 'bg-red-100',
          bannerBorder: 'border-red-300',
          bannerText: 'text-red-700',
          icon: AlertTriangle,
          progressFill: 'bg-red-500',
          badgeBg: 'bg-red-200',
          badgeText: 'text-red-800',
          accentBorder: 'border-red-500',
          title: 'HIGH RISK: PHISHING DETECTED'
        };
      case 'MEDIUM':
        return {
          bannerBg: 'bg-orange-100',
          bannerBorder: 'border-orange-300',
          bannerText: 'text-orange-700',
          icon: ShieldQuestion,
          progressFill: 'bg-orange-500',
          badgeBg: 'bg-orange-200',
          badgeText: 'text-orange-800',
          accentBorder: 'border-orange-500',
          title: 'MEDIUM RISK: SUSPICIOUS'
        };
      case 'LOW':
      default:
        return {
          bannerBg: 'bg-green-100',
          bannerBorder: 'border-green-300',
          bannerText: 'text-green-700',
          icon: CheckCircle,
          progressFill: 'bg-green-500',
          badgeBg: 'bg-green-200',
          badgeText: 'text-green-800',
          accentBorder: 'border-green-500',
          title: 'LOW RISK: EMAIL IS SAFE'
        };
    }
  };

  const theme = getTheme(result.risk_level);
  const Icon = theme.icon;
  const features = result.features || {};

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-2xl border border-cyan-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Banner */}
      <div className={`${theme.bannerBg} border-b ${theme.bannerBorder} p-6 flex flex-col items-center justify-center space-y-3`}>
        <Icon className={`w-12 h-12 ${theme.bannerText}`} />
        <h2 className={`text-2xl font-bold tracking-wider ${theme.bannerText} text-center`}>
          {theme.title}
        </h2>
        <p className={`text-sm font-medium ${theme.bannerText} text-center max-w-lg`}>
          {result.message}
        </p>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        
        {/* SOC Action Playbook */}
        {result.actions && result.actions.length > 0 && (
          <div className="bg-white border-2 border-cyan-100 rounded-lg p-5 shadow-sm">
            <h3 className="text-sm font-bold text-cyan-900 mb-4 flex items-center">
              <ClipboardList className="w-5 h-5 mr-2 text-cyan-700" />
              SOC Mitigation Playbook
            </h3>
            <ul className="space-y-3">
              {result.actions.map((action, idx) => (
                <li key={idx} className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded border border-cyan-300 mr-3 mt-0 flex items-center justify-center bg-cyan-50">
                    <span className="text-cyan-700 text-xs font-bold">{idx + 1}</span>
                  </div>
                  <span className="text-sm text-cyan-800 font-medium leading-relaxed mt-0.5">{action}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          
          <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-100">
            <p className="text-xs text-cyan-600 uppercase tracking-wider mb-2">Threat Score</p>
            <div className="flex items-end justify-between mb-2">
              <span className="text-2xl font-bold text-cyan-900">{result.confidence}%</span>
            </div>
            <div className="w-full bg-cyan-200 rounded-full h-1.5">
              <div 
                className={`${theme.progressFill} h-1.5 rounded-full transition-all duration-1000 ease-out`} 
                style={{ width: `${result.confidence}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-100">
            <p className="text-xs text-cyan-600 uppercase tracking-wider mb-2">Risk Level</p>
            <span className={`inline-block px-3 py-1 rounded-md text-sm font-bold shadow-sm ${theme.badgeBg} ${theme.badgeText}`}>
              {result.risk_level}
            </span>
          </div>

          <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-100">
            <p className="text-xs text-cyan-600 uppercase tracking-wider mb-1">Words Analysed</p>
            <span className="text-xl font-semibold text-cyan-900">{result.processed_word_count}</span>
          </div>

          <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-100">
            <p className="text-xs text-cyan-600 uppercase tracking-wider mb-1">Original Length</p>
            <span className="text-xl font-semibold text-cyan-900">{result.word_count}</span>
          </div>

        </div>

        {/* Feature Highlights section */}
        <div className="bg-cyan-50 rounded-lg p-5 border border-cyan-100">
          <h3 className="text-sm font-bold text-cyan-900 mb-4 flex items-center">
            <AlertCircle className="w-4 h-4 mr-2" /> Technical Insights
          </h3>
          <ul className="space-y-2 text-sm text-cyan-800">
            {features.is_eml ? (
               <li className="flex justify-between items-center border-b border-cyan-100 pb-2">
                  <span>EML Headers Parsed</span>
                  <span className="font-semibold text-green-600">Yes</span>
               </li>
            ) : null}
            <li className="flex justify-between items-center border-b border-cyan-100 pb-2">
               <span>Total URLs Found</span>
               <span className="font-semibold">{features.url_count || 0}</span>
            </li>
            <li className="flex justify-between items-center border-b border-cyan-100 pb-2">
               <span>Suspicious IP URLs</span>
               <span className={`font-semibold ${features.suspicious_urls > 0 ? 'text-red-600' : 'text-green-600'}`}>
                 {features.suspicious_urls || 0}
               </span>
            </li>
            <li className="flex justify-between items-center border-b border-cyan-100 pb-2">
               <span>Urgency Indicators</span>
               <span className={`font-semibold ${features.urgency_score > 0 ? 'text-red-600' : 'text-green-600'}`}>
                 {features.urgency_score || 0}
               </span>
            </li>
            {features.header_mismatch ? (
              <li className="flex justify-between items-center pt-1">
                <span className="text-red-600 font-medium">Header Domain Mismatch Detected</span>
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </li>
            ) : null}
          </ul>
        </div>

        {/* Message blockquote with Highlights */}
        <blockquote className={`pl-4 border-l-4 ${theme.accentBorder} bg-cyan-50 p-4 rounded-r-lg`}>
          <p className="text-xs text-cyan-500 uppercase tracking-wider mb-2 font-semibold">Extracted Content Preview</p>
          <HighlightedText 
            text={result.body_text ? result.body_text.substring(0, 500) + (result.body_text.length > 500 ? '...' : '') : "No content extracted"} 
            words={result.suspicious_words || []} 
          />
        </blockquote>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium text-cyan-700 bg-cyan-100 hover:bg-cyan-200 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Analyse Another Email</span>
        </button>

      </div>
    </div>
  );
};

ResultCard.propTypes = {
  result: PropTypes.shape({
    label: PropTypes.string.isRequired,
    confidence: PropTypes.number.isRequired,
    risk_level: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    actions: PropTypes.arrayOf(PropTypes.string),
    word_count: PropTypes.number.isRequired,
    processed_word_count: PropTypes.number.isRequired,
    features: PropTypes.object,
    suspicious_words: PropTypes.array,
    body_text: PropTypes.string,
  }).isRequired,
  onReset: PropTypes.func.isRequired,
};

export default ResultCard;
