import React, { useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import PropTypes from 'prop-types';

const EmailForm = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');

  const charCount = text.length;
  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onSubmit(text);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setText(event.target.result);
      };
      reader.readAsText(file);
    }
    // reset the input value so the same file can be uploaded again if cleared
    e.target.value = null;
  };

  const isSubmitDisabled = isLoading || text.trim().length === 0;

  return (
    <div className="bg-white rounded-xl p-6 shadow-xl border border-cyan-100">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="emailText" className="block text-sm font-medium text-cyan-800">
              Paste email content or upload .eml file
            </label>
            <label className="cursor-pointer text-xs text-cyan-700 font-medium hover:text-cyan-900 bg-cyan-100 hover:bg-cyan-200 px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1">
              <Upload className="w-3 h-3" />
              <span>Upload .eml</span>
              <input type="file" accept=".eml,.msg,.txt" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
          <textarea
            id="emailText"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
            placeholder="Paste the full email body here — headers, links, and all content included..."
            className="w-full min-h-[15rem] bg-cyan-50 border border-cyan-200 text-cyan-950 rounded-lg p-4 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all disabled:opacity-50 resize-none placeholder-cyan-400"
            rows={10}
          />
        </div>

        <div className="flex justify-between items-center text-xs text-cyan-600 px-1">
          <span>{charCount.toLocaleString()} characters</span>
          <span>{wordCount.toLocaleString()} words</span>
        </div>

        <button
          type="submit"
          disabled={isSubmitDisabled}
          className={`w-full flex items-center justify-center py-3 px-4 rounded-lg font-bold text-white transition-all duration-200
            ${isSubmitDisabled 
              ? 'bg-cyan-200 text-cyan-50 cursor-not-allowed' 
              : 'bg-cyan-600 hover:bg-cyan-500 shadow-lg shadow-cyan-600/30'
            }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
              Analysing...
            </>
          ) : (
            'Analyse Email'
          )}
        </button>

        <p className="text-center text-[10px] text-cyan-500 pt-2">
          No email data is stored or transmitted beyond this session. All analysis runs securely.
        </p>

      </form>
    </div>
  );
};

EmailForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
};

export default EmailForm;
