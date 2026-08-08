import { useEffect, useMemo, useState } from 'react';
import { languageOptions, speechLocales, translations } from './i18n';
import LanguageToggle from './components/LanguageToggle';
import SchemeMatchModal from './components/SchemeMatchModal';
import VoiceAssistant from './components/VoiceAssistant';
import ProfileForm from './pages/ProfileForm';
import MatchedSchemes from './pages/MatchedSchemes';
import DocumentChecklist from './pages/DocumentChecklist';
import ApplicationStatus from './pages/ApplicationStatus';
import { createApplication, createCitizen, getApplications, getSchemes, matchSchemes, updateApplicationStatus } from './api/client';
import { officialWebsiteBySchemeName } from './utils/officialWebsites';

function buildSchemeMap(schemes) {
  return schemes.reduce((accumulator, scheme) => {
    accumulator[scheme._id] = scheme;
    return accumulator;
  }, {});
}

function getOfficialWebsite(match, schemeMap) {
  return match?.officialWebsite || schemeMap[match?.schemeId]?.officialWebsite || officialWebsiteBySchemeName[match?.schemeName] || '';
}

function pickFirstValue(transcript, tokens) {
  return tokens.find((token) => transcript.includes(token));
}

function buildChecklistSpeech(match, labels) {
  if (!match) {
    return labels.noneYet;
  }

  const documentSummary = (match.requiredDocuments || [])
    .map((document) => `${document.name}. ${document.description}`)
    .join(' ');
  const stepSummary = (match.applicationSteps || [])
    .map((step, index) => `Step ${index + 1}: ${step}`)
    .join(' ');

  return `${match.schemeName}. ${match.reason}. Documents: ${documentSummary}. Steps: ${stepSummary}.`;
}

function buildSummarySpeech(matches, selectedMatch, labels) {
  if (matches.length === 0) {
    return labels.noneYet;
  }

  const topMatches = matches
    .slice(0, 3)
    .map((match) => `${match.schemeName}. ${match.reason}`)
    .join(' ');

  const selectedLabel = selectedMatch ? `${labels.selectedScheme}: ${selectedMatch.schemeName}.` : '';
  return `${matches.length} matches found. ${selectedLabel} ${topMatches}`.trim();
}

const voiceCommandLanguages = [
  { code: 'en', tokens: ['english', 'angrezi', 'அங்கிலம்', 'ఇంగ్లీష్', 'ಇಂಗ್ಲಿಷ್', 'अंग्रेज'] },
  { code: 'hi', tokens: ['hindi', 'हिंदी'] },
  { code: 'kn', tokens: ['kannada', 'ಕನ್ನಡ'] },
  { code: 'ta', tokens: ['tamil', 'தமிழ்'] },
  { code: 'te', tokens: ['telugu', 'తెలుగు'] },
  { code: 'ml', tokens: ['malayalam', 'മലയാളം'] },
  { code: 'mr', tokens: ['marathi', 'मराठी'] },
  { code: 'gu', tokens: ['gujarati', 'ગુજરાતી'] },
  { code: 'bn', tokens: ['bengali', 'bangla', 'বাংলা'] },
  { code: 'pa', tokens: ['punjabi', 'ਪੰਜਾਬੀ'] },
];

const voiceActionTokens = {
  summary: ['read matches', 'read schemes', 'summary', 'matches', 'mila', 'मिलान', 'ಸಾರಾಂಶ', 'சுருக்கம்', 'సారాంశం', 'സംഗ്രഹം', 'सारांश', 'સારાંશ', 'সারাংশ', 'ਸਾਰਾਂਸ਼'],
  checklist: ['read checklist', 'checklist', 'documents', 'दस्तावेज', 'ದಾಖಲೆ', 'ஆவண', 'పత్ర', 'രേഖ', 'कागदपत्र', 'દસ્તાવેજ', 'নথি', 'ਦਸਤਾਵੇਜ਼'],
  apply: ['apply first', 'apply top', 'first match', 'apply', 'पहला', 'ಮೊದಲ', 'முதல்', 'మొదటి', 'ആദ്യ', 'पहिली', 'પ્રથમ', 'প্রথম', 'ਪਹਿਲਾ'],
  refresh: ['refresh applications', 'refresh status', 'refresh', 'पुनः', 'ರಿಫ್ರೆಶ್', 'புதுப்பி', 'రిఫ్రెష్', 'പുതുക്കുക', 'रिफ्रेश', 'રિફ્રેશ', 'রিফ্রেশ', 'ਰਿਫ੍ਰੈਸ਼'],
  help: ['help', 'commands', 'सहायता', 'ಸಹಾಯ', 'உதவி', 'సహాయం', 'സഹായം', 'मदत', 'મદદ', 'সাহায্য', 'ਮਦਦ'],
};

export default function App() {
  const [language, setLanguage] = useState(() => {
    if (typeof window === 'undefined') {
      return 'en';
    }

    return window.localStorage.getItem('nagrik:lang') || 'en';
  });
  const labels = translations[language];
  const [schemes, setSchemes] = useState([]);
  const [citizen, setCitizen] = useState(null);
  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [applications, setApplications] = useState([]);
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [showMatchPopup, setShowMatchPopup] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [applyingSchemeId, setApplyingSchemeId] = useState('');
  const [statusLoadingId, setStatusLoadingId] = useState('');
  const [pendingStatusById, setPendingStatusById] = useState({});
  const schemeMap = useMemo(() => buildSchemeMap(schemes), [schemes]);
  const summarySpeech = useMemo(() => buildSummarySpeech(matches, selectedMatch, labels), [matches, selectedMatch, labels]);
  const checklistSpeech = useMemo(() => buildChecklistSpeech(selectedMatch, labels), [selectedMatch, labels]);
  const speechLanguage = speechLocales[language] || 'en-IN';

  useEffect(() => {
    const savedCitizen = window.localStorage.getItem('nagrik:citz');
    if (savedCitizen) {
      try {
        setCitizen(JSON.parse(savedCitizen));
      } catch {
        window.localStorage.removeItem('nagrik:citz');
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem('nagrik:lang', language);
  }, [language]);

  useEffect(() => {
    async function loadSchemes() {
      try {
        const response = await getSchemes();
        setSchemes(response.data || []);
      } catch (error) {
        setBanner({ type: 'error', text: error.message });
      }
    }

    loadSchemes();
  }, []);

  useEffect(() => {
    if (!citizen?._id) {
      setApplications([]);
      return;
    }

    async function loadApplications() {
      try {
        const response = await getApplications(citizen._id);
        setApplications(response.data || []);
      } catch (error) {
        setBanner({ type: 'error', text: error.message });
      }
    }

    loadApplications();
  }, [citizen?._id]);

  async function handleProfileSubmit(profile) {
    setLoadingProfile(true);
    setBanner({ type: '', text: '' });
    try {
      const citizenResponse = await createCitizen(profile);
      const createdCitizen = citizenResponse.data;
      setCitizen(createdCitizen);
      window.localStorage.setItem('nagrik:citz', JSON.stringify(createdCitizen));

      const matchResponse = await matchSchemes({ citizenId: createdCitizen._id });
      const matchData = matchResponse.data;
      setMatches(matchData.matches || []);
      setSelectedMatch(matchData.matches?.[0] || null);
      setShowMatchPopup((matchData.matches || []).length > 0);
      setBanner({ type: '', text: '' });
      const applicationsResponse = await getApplications(createdCitizen._id);
      setApplications(applicationsResponse.data || []);
    } catch (error) {
      setBanner({ type: 'error', text: error.message });
      setMatches([]);
      setSelectedMatch(null);
      setShowMatchPopup(false);
    } finally {
      setLoadingProfile(false);
    }
  }

  async function handleApply(match) {
    if (!citizen?._id) {
      setBanner({ type: 'error', text: 'Create a profile first.' });
      return;
    }

    const officialWebsite = getOfficialWebsite(match, schemeMap);
    if (!officialWebsite) {
      setBanner({ type: 'error', text: 'Official scheme website is unavailable right now.' });
      return;
    }

    const portalWindow = window.open('', '_blank', 'noopener,noreferrer');

    setApplyingSchemeId(match.schemeId);
    setBanner({ type: '', text: '' });
    try {
      await createApplication({ citizenId: citizen._id, schemeId: match.schemeId });
      const response = await getApplications(citizen._id);
      setApplications(response.data || []);
      setShowMatchPopup(false);
      if (portalWindow) {
        portalWindow.location.href = officialWebsite;
      } else {
        window.location.href = officialWebsite;
      }
    } catch (error) {
      if (portalWindow) {
        portalWindow.close();
      }
      setBanner({ type: 'error', text: error.message });
    } finally {
      setApplyingSchemeId('');
    }
  }

  async function handleStatusUpdate(applicationId, status, save = false) {
    setPendingStatusById((current) => ({ ...current, [applicationId]: status }));
    if (!save) {
      return;
    }

    setStatusLoadingId(applicationId);
    try {
      await updateApplicationStatus(applicationId, status);
      if (citizen?._id) {
        const response = await getApplications(citizen._id);
        setApplications(response.data || []);
      }
    } catch (error) {
      setBanner({ type: 'error', text: error.message });
    } finally {
      setStatusLoadingId('');
    }
  }

  function handleSchemeSelect(match) {
    setSelectedMatch(match);
  }

  async function handleVoiceTranscript(transcript) {
    const normalized = transcript.toLowerCase();

    const matchedLanguage = voiceCommandLanguages.find((entry) => entry.tokens.some((token) => normalized.includes(token)));
    if (matchedLanguage) {
      setLanguage(matchedLanguage.code);
      return `Switched to ${languageOptions.find((option) => option.code === matchedLanguage.code)?.label || matchedLanguage.code}.`;
    }

    if (pickFirstValue(normalized, voiceActionTokens.checklist)) {
      return checklistSpeech;
    }

    if (pickFirstValue(normalized, voiceActionTokens.summary)) {
      return summarySpeech;
    }

    if (pickFirstValue(normalized, voiceActionTokens.apply)) {
      if (matches[0]) {
        await handleApply(matches[0]);
        return `Applying for ${matches[0].schemeName}.`;
      }

      return labels.noneYet;
    }

    if (pickFirstValue(normalized, voiceActionTokens.refresh)) {
      await refreshApplications();
      return 'Refreshed application status.';
    }

    if (pickFirstValue(normalized, voiceActionTokens.help)) {
      return labels.voiceHint;
    }

    return labels.voiceHint;
  }

  async function refreshApplications() {
    if (!citizen?._id) {
      return;
    }

    try {
      const response = await getApplications(citizen._id);
      setApplications(response.data || []);
    } catch (error) {
      setBanner({ type: 'error', text: error.message });
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(244,162,97,0.12),_transparent_30%),linear-gradient(160deg,_#061120_0%,_#0b1d33_48%,_#111827_100%)] text-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-5 rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-glow backdrop-blur-xl lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">{labels.appName}</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-200">{labels.appTagline}</p>
          </div>
          <LanguageToggle language={language} onChange={setLanguage} labels={labels} />
        </header>

        {banner.text ? (
          <div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-5 py-4 text-sm text-rose-100">
            {banner.text}
          </div>
        ) : null}

        <SchemeMatchModal
          open={showMatchPopup}
          matches={matches}
          labels={labels}
          onClose={() => setShowMatchPopup(false)}
          onApply={handleApply}
        />

        <main className="mt-8 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-6">
            <ProfileForm
              labels={labels}
              loading={loadingProfile}
              onSubmit={handleProfileSubmit}
              onLoadSchemes={() => {}}
              schemes={schemes}
            />

            <VoiceAssistant
              labels={labels}
              speechLanguage={speechLanguage}
              summaryText={summarySpeech}
              checklistText={checklistSpeech}
              onTranscript={handleVoiceTranscript}
            />
          </div>

          <div className="grid gap-6">
            <MatchedSchemes
              labels={labels}
              matches={matches}
              warning={''}
              selectedSchemeId={selectedMatch?.schemeId}
              onSelectScheme={handleSchemeSelect}
              onApply={handleApply}
              applyingSchemeId={applyingSchemeId}
            />
            <DocumentChecklist labels={labels} match={selectedMatch} />
          </div>
        </main>

        <section className="mt-6">
          <ApplicationStatus
            labels={labels}
            applications={applications}
            schemeMap={schemeMap}
            onRefresh={refreshApplications}
            onUpdateStatus={handleStatusUpdate}
            pendingStatusById={pendingStatusById}
            loading={statusLoadingId}
          />
        </section>
      </div>
    </div>
  );
}
