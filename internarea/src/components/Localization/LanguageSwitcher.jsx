import React, { useState, useContext } from "react";
import axios from "axios";
import "./LanguageSwitcher.css";

const LanguageSwitcher = ({ userId, onLanguageChange }) => {
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  const languages = {
    en: { name: "English", flag: "🇬🇧" },
    hi: { name: "हिंदी", flag: "🇮🇳" },
    es: { name: "Español", flag: "🇪🇸" },
    fr: { name: "Français", flag: "🇫🇷" },
    de: { name: "Deutsch", flag: "🇩🇪" },
    pt: { name: "Português", flag: "🇵🇹" },
    zh: { name: "中文", flag: "🇨🇳" },
    ja: { name: "日本語", flag: "🇯🇵" },
  };

  const handleLanguageChange = async (langCode) => {
    try {
      setIsLoading(true);

      // Save language preference to backend
      await axios.post(
        `${API_BASE}/user/language-preference`,
        {
          userId,
          language: langCode,
        }
      );

      setSelectedLanguage(langCode);
      setShowDropdown(false);

      // Notify parent component
      onLanguageChange?.(langCode);

      // In a real app, would reload translations
      localStorage.setItem("preferredLanguage", langCode);
    } catch (err) {
      console.error("Error changing language:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const currentLanguage = languages[selectedLanguage];

  return (
    <div className="language-switcher">
      <button
        className="language-btn"
        onClick={() => setShowDropdown(!showDropdown)}
        disabled={isLoading}
      >
        <span className="flag">{currentLanguage?.flag}</span>
        <span className="lang-name">{currentLanguage?.name}</span>
        <span className="chevron">▼</span>
      </button>

      {showDropdown && (
        <div className="language-dropdown">
          {Object.entries(languages).map(([code, lang]) => (
            <button
              key={code}
              className={`language-option ${
                selectedLanguage === code ? "active" : ""
              }`}
              onClick={() => handleLanguageChange(code)}
              disabled={isLoading}
            >
              <span className="flag">{lang.flag}</span>
              <span className="name">{lang.name}</span>
              {selectedLanguage === code && <span className="check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
