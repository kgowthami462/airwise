'use client';

import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Users, 
  Baby, 
  HeartHandshake, 
  Activity, 
  ShieldAlert, 
  Check, 
  Sparkles, 
  Clock, 
  Info,
  AlertTriangle,
  User,
  GraduationCap,
  Zap,
  Dog,
  HeartPulse
} from 'lucide-react';
import { useAirWise } from '@/context/AirWiseContext';
import { ChatMessage } from '@/types';

export default function AIFamilySafetyAssistant() {
  const { 
    activeLocality, 
    activeStation, 
    airQualityData, 
    householdMembers, 
    toggleHouseholdMember 
  } = useAirWise();

  const [inputQuery, setInputQuery] = useState('');
  const [plannedActivity, setPlannedActivity] = useState<string>('General routine');
  const [timeOfDay, setTimeOfDay] = useState<string>('Morning');
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      content: `Hello! I am your **AIRWISE Family Safety Assistant**.

I am actively tracking monitored air quality at **${activeStation.name}** in **${activeLocality.name}** (Current AQI: **${airQualityData?.aqi || 360}**).

I can provide personalized guidance tailored to your vulnerable family members, planned commutes, outdoor activities, or air purifier routines. How can I help protect your household today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      groundedAQI: airQualityData?.aqi || 360,
      groundedLocation: `${activeLocality.name}, ${activeLocality.city}`,
      suggestedFollowUps: [
        'Can my 4-year-old play outside today?',
        'What type of mask is effective against PM2.5?',
        'When is the safest time to open windows today?',
        'My father has asthma—should he take his morning walk?',
      ],
    },
  ]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading || !airQualityData) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);

    try {
      // Map previous messages to history payload
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.content,
      }));

      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend.trim(),
          airQuality: airQualityData,
          householdMembers,
          plannedActivity,
          timeOfDay,
          conversationHistory: historyPayload,
        }),
      });

      const resJson = await response.json();
      if (resJson.success && resJson.data) {
        const assistantMessage: ChatMessage = {
          id: `asst-${Date.now()}`,
          sender: 'assistant',
          content: resJson.data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          groundedAQI: resJson.data.groundedMetrics?.aqi,
          groundedLocation: resJson.data.groundedMetrics?.location,
          groundedVulnerableGroups: resJson.data.groundedMetrics?.vulnerableGroupsConsidered,
          suggestedFollowUps: resJson.data.followUpSuggestions,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        throw new Error(resJson.error || 'Failed to generate guidance');
      }
    } catch (err: any) {
      console.warn('API error, using local fallback:', err);
      // Graceful local message
      const fallbackMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        content: `### 🌿 Environmental Exposure Advice for ${activeLocality.name}

At monitored AQI of **${airQualityData.aqi}** (${airQualityData.category}) with PM2.5 at **${airQualityData.pollutants.pm25.value} µg/m³**:

1. **Avoid Early Morning Outdoor Exertion:** Ground-level thermal inversion traps toxic particulates between 06:00 and 09:30 AM.
2. **High-Efficiency Filtration:** Use certified N95 or FFP2 respirators outdoors. Standard cloth masks do not trap sub-micron PM2.5 particles.
3. **Indoor Protection:** Keep sleeping quarters sealed and run HEPA air cleaners on medium speed.

---
*Disclaimer: AIRWISE environmental guidance is not a medical diagnosis or treatment. Consult a licensed physician for clinical symptoms.*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: ['What mask works best?', 'When to open windows?'],
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const getMemberIcon = (iconName: string) => {
    switch (iconName) {
      case 'Baby': return <Baby className="w-4 h-4" />;
      case 'GraduationCap': return <GraduationCap className="w-4 h-4" />;
      case 'HeartHandshake': return <HeartHandshake className="w-4 h-4" />;
      case 'Activity': return <Activity className="w-4 h-4" />;
      case 'HeartPulse': return <HeartPulse className="w-4 h-4" />;
      case 'ShieldAlert': return <ShieldAlert className="w-4 h-4" />;
      case 'Zap': return <Zap className="w-4 h-4" />;
      case 'Dog': return <Dog className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Household Profile Configuration Panel */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sage-200 pb-3">
          <div>
            <h2 className="text-base font-bold text-forest-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              Household Sensitivity Profiles
            </h2>
            <p className="text-xs text-forest-600">
              Select the member categories present in your home to automatically tailor safety thresholds
            </p>
          </div>
          <span className="text-xs font-semibold text-forest-700 bg-sage-100 px-3 py-1 rounded-full self-start sm:self-auto">
            {householdMembers.filter((m) => m.selected).length} Active Categories
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {householdMembers.map((member) => (
            <button
              key={member.id}
              onClick={() => toggleHouseholdMember(member.id)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                member.selected
                  ? 'bg-forest-50 border-emerald-600 shadow-sm ring-1 ring-emerald-600 text-forest-950'
                  : 'bg-white hover:bg-sage-50 border-sage-200 text-forest-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`p-1.5 rounded-lg ${member.selected ? 'bg-emerald-600 text-white' : 'bg-sage-100 text-forest-700'}`}>
                  {getMemberIcon(member.icon)}
                </div>
                {member.selected && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                    Active
                  </span>
                )}
              </div>
              <div>
                <div className="text-xs font-bold leading-tight line-clamp-1">{member.title}</div>
                <div className="text-[10px] text-sage-600 font-medium mt-0.5">{member.sensitivityLevel}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Activity & Time Context Filters */}
        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-forest-800 border-t border-sage-100">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-forest-700">Planned Activity:</span>
            <select
              value={plannedActivity}
              onChange={(e) => setPlannedActivity(e.target.value)}
              className="bg-sage-50 border border-sage-300 rounded-lg px-2.5 py-1 text-xs text-forest-900 font-medium focus:outline-none focus:border-forest-600"
            >
              <option value="General routine">General routine</option>
              <option value="School commute">School commute (walking/bus)</option>
              <option value="Outdoor sports/play">Outdoor sports / playground</option>
              <option value="Morning walk/jog">Morning walk / jog</option>
              <option value="Daily work commute">Daily work commute</option>
              <option value="Staying indoors">Staying indoors</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-forest-700">Time of Day:</span>
            <select
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
              className="bg-sage-50 border border-sage-300 rounded-lg px-2.5 py-1 text-xs text-forest-900 font-medium focus:outline-none focus:border-forest-600"
            >
              <option value="Morning (06:00 - 10:00)">Morning (06:00 - 10:00) [Inversion Peak]</option>
              <option value="Midday (11:00 - 16:00)">Midday (11:00 - 16:00) [Lowest PM]</option>
              <option value="Evening (17:00 - 21:00)">Evening (17:00 - 21:00) [Rush Hour]</option>
              <option value="Night (22:00 - 05:00)">Night (22:00 - 05:00)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Interactive Chat Console */}
      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm flex flex-col h-[600px] overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 bg-forest-900 text-ivory-50 flex items-center justify-between border-b border-forest-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>AI Family Safety Assistant</span>
                <span className="text-[10px] bg-forest-800 text-emerald-300 px-2 py-0.5 rounded border border-forest-700">
                  Gemini Grounded
                </span>
              </div>
              <div className="text-[11px] text-sage-300">
                Grounded on {activeStation.name} (AQI: {airQualityData?.aqi || 360})
              </div>
            </div>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-ivory-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-forest-700 text-white rounded-br-none'
                    : 'bg-white text-forest-950 border border-sage-200 rounded-bl-none'
                }`}
              >
                {/* Assistant Metadata Badge */}
                {msg.sender === 'assistant' && msg.groundedAQI && (
                  <div className="flex flex-wrap items-center gap-2 mb-2 pb-2 border-b border-sage-100 text-[11px] text-sage-600">
                    <span className="bg-sage-100 px-2 py-0.5 rounded text-forest-800 font-semibold">
                      Station AQI: {msg.groundedAQI}
                    </span>
                    {msg.groundedLocation && (
                      <span>{msg.groundedLocation}</span>
                    )}
                  </div>
                )}

                {/* Content with basic markdown formatting */}
                <div className="prose prose-sm max-w-none space-y-2 whitespace-pre-line">
                  {msg.content}
                </div>

                <div
                  className={`text-[10px] mt-2 text-right ${
                    msg.sender === 'user' ? 'text-forest-200' : 'text-sage-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {/* Suggested Follow-Ups */}
              {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 max-w-[85%]">
                  {msg.suggestedFollowUps.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(prompt)}
                      disabled={isLoading}
                      className="text-xs bg-white hover:bg-sage-100 text-forest-800 px-2.5 py-1 rounded-lg border border-sage-300 shadow-xs transition"
                    >
                      💡 {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-forest-700 bg-white p-3 rounded-xl border border-sage-200 w-fit">
              <Bot className="w-4 h-4 text-emerald-600 animate-bounce" />
              <span>Synthesizing atmospheric metrics and safety recommendations...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-sage-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask about school commute safety, masks, window ventilation timing, elderly care..."
              className="flex-1 bg-sage-50 border border-sage-300 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-forest-950 placeholder:text-sage-400 focus:bg-white focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600 transition"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputQuery.trim()}
              className="bg-forest-700 hover:bg-forest-800 text-white p-2.5 sm:px-4 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </form>

          {/* Medical Notice */}
          <p className="text-[10px] text-sage-500 mt-2 text-center">
            *Environmental advisory grounded in CPCB sensor telemetry. Not a clinical diagnosis. Consult medical professionals for acute symptoms.*
          </p>
        </div>
      </div>
    </div>
  );
}
