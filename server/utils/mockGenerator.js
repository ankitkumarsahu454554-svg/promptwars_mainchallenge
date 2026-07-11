const fallbackData = {
  en: {
    checklist: {
      title: "Monsoon Emergency Checklist (Offline Mode)",
      items: [
        { id: "1", text: "Ensure 3 days of clean drinking water (3 liters per person per day)", category: "water" },
        { id: "2", text: "Keep a fully charged power bank, flashlight, and extra batteries ready", category: "shelter" },
        { id: "3", text: "Store dry food (biscuits, roasted grams, energy bars) in waterproof containers", category: "food" },
        { id: "4", text: "Store prescription medications in zip-lock bags with prescription notes", category: "medical" },
        { id: "5", text: "Pack essential identity documents (Aadhaar, PAN, insurance) in waterproof covers", category: "documents" },
        { id: "6", text: "Keep a basic first-aid kit handy (antiseptic, bandages, ORS packets)", category: "medical" },
        { id: "7", text: "Inspect windows, doors, and electrical sockets for leaks or cracks", category: "shelter" }
      ]
    },
    tips: {
      title: "Home Readiness Safety Tips (Offline Mode)",
      tips: [
        { id: "t1", title: "Secure Electrical Outlets", description: "Elevate electrical appliances and turn off the main switch if water logging begins in your compound.", priority: "high" },
        { id: "t2", title: "Stock Emergency Go-Bag", description: "Prepare a lightweight, waterproof backpack containing essentials: cash, keys, documents, chargers, and first aid.", priority: "high" },
        { id: "t3", title: "Ensure Drainage Flow", description: "Clean local home drains and gutters to prevent water from backing up into your living area.", priority: "medium" }
      ]
    },
    travel_advisory: {
      riskLevel: "caution",
      summary: "Monsoon showers are causing localized delays. Expect slow-moving traffic on major roads.",
      recommendations: [
        { id: "tr1", text: "Avoid areas prone to waterlogging or open manholes." },
        { id: "tr2", text: "Drive slowly and maintain safe braking distance on wet roads." }
      ],
      alternativeRoutes: "Use major highways instead of low-lying service lanes."
    },
    alert: {
      severity: "warning",
      title: "Heavy Rainfall Watch (Offline Mode)",
      message: "Continuous moderate to heavy rainfall is expected over the next few hours. Drive with caution and avoid low-lying underpasses.",
      actions: [
        { id: "a1", text: "Check local traffic updates before leaving." },
        { id: "a2", text: "Avoid walking through flooded water to prevent waterborne infections." }
      ]
    },
    recovery_guidance: {
      title: "Post-Flood Safe Recovery Guidance (Offline Mode)",
      phases: [
        {
          id: "p1",
          name: "Immediate Re-entry & Safety Checks",
          duration: "Day 1-2",
          tasks: [
            { id: "rt1", text: "Do not turn on electrical appliances until inspected by a professional.", priority: "high" },
            { id: "rt2", text: "Check walls and ceilings for structural cracks or signs of weakening.", priority: "high" }
          ]
        },
        {
          id: "p2",
          name: "Sanitization & Disinfection",
          duration: "Day 3-5",
          tasks: [
            { id: "rt3", text: "Wash floors and walls with disinfectant to kill pathogens.", priority: "medium" },
            { id: "rt4", text: "Discard any food items that came into contact with floodwater.", priority: "high" }
          ]
        }
      ],
      healthWarnings: [
        { id: "hw1", disease: "Leptospirosis / Dengue", prevention: "Avoid wading in water barefoot. Use mosquito repellents and drain standing water." }
      ]
    },
    sos_message: {
      message: "EMERGENCY: Requesting assistance due to monsoon flooding. Family of {people} at Lat/Lng: {coords}. Key needs: Clean drinking water and evacuation support.",
      shortMessage: "SOS: Need evacuation support. {people} people at Lat/Lng: {coords}."
    },
    damage_report: {
      title: "Monsoon Damage Assessment (Offline Mode)",
      sections: [
        {
          id: "ds1",
          category: "Structural Inspection",
          questions: [
            "Are there cracks in walls or foundation?",
            "Is there any seepage or water damage on the ceiling?"
          ]
        },
        {
          id: "ds2",
          category: "Utilities & Electricals",
          questions: [
            "Are any electrical boards/plugs waterlogged?",
            "Is the main water pipe damaged?"
          ]
        }
      ],
      template: "Dear Assessor,\n\nI wish to report monsoon-related damage at my dwelling ({dwellingType}, floor {floorLevel}) located at coordinate {coords}. The flooding has affected structural components and household items. Please schedule an inspection.\n\nSincerely,\nHouseholder"
    },
    weather_summary: {
      headline: "Scattered monsoon showers with steady breezes",
      detail: "Weather conditions are currently normal for the season. Some short bursts of heavy rain may occur during evening hours.",
      riskLevel: "safe",
      advice: "Keep your umbrella handy and make sure window panes are properly closed."
    },
    chat: {
      response: "VarshaSetu is running in Offline Mode. Make sure to keep emergency contacts saved. Avoid walking through stagnant rainwater, drink only boiled water, and keep your phone charged."
    }
  },
  hi: {
    checklist: {
      title: "मानसून आपातकालीन चेकलिस्ट (ऑफ़लाइन मोड)",
      items: [
        { id: "1", text: "3 दिनों का साफ पीने का पानी (प्रति व्यक्ति प्रतिदिन 3 लीटर) सुनिश्चित करें", category: "water" },
        { id: "2", text: "पूरी तरह चार्ज किया हुआ पावर बैंक, टॉर्च और अतिरिक्त बैटरियां तैयार रखें", category: "shelter" },
        { id: "3", text: "सूखा भोजन (बिस्कुट, भुना चना) वाटरप्रूफ डिब्बों में रखें", category: "food" },
        { id: "4", text: "नियमित दवाइयाँ ज़िप-लॉक बैग में पर्चे के साथ रखें", category: "medical" },
        { id: "5", text: "महत्वपूर्ण दस्तावेज (आधार, पैन, बीमा) वाटरप्रूफ कवर में रखें", category: "documents" }
      ]
    },
    tips: {
      title: "घर की तैयारी के टिप्स (ऑफ़लाइन मोड)",
      tips: [
        { id: "t1", title: "बिजली के उपकरणों को सुरक्षित करें", description: "यदि पानी भरने लगे तो बिजली के मुख्य स्विच को तुरंत बंद कर दें और उपकरणों को ऊंचाई पर रखें।", priority: "high" },
        { id: "t2", title: "इमरजेंसी बैग तैयार रखें", description: "एक वाटरप्रूफ बैग में नकदी, चाबियाँ, दस्तावेज, चार्जर और प्राथमिक चिकित्सा किट तैयार रखें।", priority: "high" }
      ]
    },
    travel_advisory: {
      riskLevel: "caution",
      summary: "मानसून की बारिश के कारण कुछ रास्तों पर देरी हो सकती है। मुख्य सड़कों पर यातायात धीमा है।",
      recommendations: [
        { id: "tr1", text: "जलभराव वाले इलाकों या खुले मैनहोल से बचें।" },
        { id: "tr2", text: "गीली सड़कों पर वाहन धीरे चलाएं।" }
      ],
      alternativeRoutes: "निचली सर्विस लेन के बजाय मुख्य राजमार्गों का उपयोग करें।"
    },
    alert: {
      severity: "warning",
      title: "भारी बारिश की चेतावनी (ऑफ़लाइन मोड)",
      message: "अगले कुछ घंटों में मध्यम से भारी बारिश की संभावना है। कृपया सावधानी से यात्रा करें और निचले इलाकों से बचें।",
      actions: [
        { id: "a1", text: "यात्रा से पहले यातायात की स्थिति जांच लें।" },
        { id: "a2", text: "जलभराव वाले पानी में चलने से बचें।" }
      ]
    },
    recovery_guidance: {
      title: "बाढ़ के बाद सुरक्षा और सुधार निर्देश (ऑफ़लाइन मोड)",
      phases: [
        {
          id: "p1",
          name: "सुरक्षित वापसी और जांच",
          duration: "दिन 1-2",
          tasks: [
            { id: "rt1", text: "बिजली उपकरणों को गीले में चालू न करें, पहले जांच करवा लें।", priority: "high" }
          ]
        }
      ],
      healthWarnings: [
        { id: "hw1", disease: "डेंगू / मलेरिया", prevention: "जमा पानी को हटाएँ, मच्छरदानी और मच्छर भगाने वाली दवाओं का प्रयोग करें।" }
      ]
    },
    sos_message: {
      message: "आपातकालीन संदेश: मानसून की बाढ़ के कारण मदद की आवश्यकता है। {people} लोगों का परिवार, स्थान: {coords}। पीने के साफ पानी और सुरक्षित निकासी की आवश्यकता है।",
      shortMessage: "SOS: सुरक्षित निकासी की आवश्यकता है। {people} लोग, स्थान: {coords}।"
    },
    damage_report: {
      title: "मानसून क्षति आकलन (ऑफ़लाइन मोड)",
      sections: [
        {
          id: "ds1",
          category: "संरचनात्मक निरीक्षण",
          questions: [
            "क्या दीवारों में दरारें आई हैं?",
            "क्या छत से पानी टपक रहा है?"
          ]
        }
      ],
      template: "प्रिय अधिकारी,\n\nमैं मेरे निवास ({dwellingType}, मंज़िल {floorLevel}), स्थान {coords} पर मानसून के कारण हुए नुकसान की रिपोर्ट करना चाहता हूँ। कृपया निरीक्षण का समय तय करें।\n\nसादर"
    },
    weather_summary: {
      headline: "तेज हवाओं के साथ कुछ इलाकों में बारिश की बौछारें",
      detail: "अभी मौसम की स्थिति सामान्य है। शाम के समय कुछ इलाकों में तेज बारिश हो सकती है।",
      riskLevel: "safe",
      advice: "घर से बाहर निकलते समय छाता साथ रखें और खिड़कियाँ बंद रखें।"
    },
    chat: {
      response: "वर्षासेतु अभी ऑफ़लाइन मोड में काम कर रहा है। आपातकालीन नंबर पास रखें, उबला हुआ पानी पीएं और अपना फोन चार्ज रखें।"
    }
  }
};

// Simple helper to resolve translation key fallback to English if missing
function getFallback(lang, task) {
  const translations = fallbackData[lang] || fallbackData.en;
  return translations[task] || fallbackData.en[task];
}

export function generateLocalFallback(task, profile, weather, coordsString) {
  const lang = profile?.language || 'en';
  const data = JSON.parse(JSON.stringify(getFallback(lang, task)));

  // Perform dynamic personalizations
  if (task === 'checklist') {
    if (profile?.hasElderly) {
      data.items.push({ id: "e1", text: lang === 'hi' ? "बुजुर्गों के लिए अतिरिक्त दवाएं और आवश्यक चश्मा/सहायक उपकरण रखें" : "Ensure extra prescription medicines and walking aids for elderly members", category: "medical" });
    }
    if (profile?.hasChildren) {
      data.items.push({ id: "c1", text: lang === 'hi' ? "बच्चों के लिए दूध पाउडर, ओआरएस और प्राथमिक खिलौने/किताबें पैक करें" : "Pack baby formula, pediatric ORS, and comfort items/toys for children", category: "medical" });
    }
    if (profile?.hasPets) {
      data.items.push({ id: "p1", text: lang === 'hi' ? "पालतू जानवरों का भोजन और पट्टा वाटरप्रूफ बैग में रखें" : "Keep pet food, clean water, and leash handy in a waterproof pack", category: "food" });
    }
    if (profile?.nearRiver || profile?.floorLevel === 'ground' || profile?.floorLevel === 'basement') {
      data.items.push({ id: "f1", text: lang === 'hi' ? "बाढ़ के पानी के प्रवेश से बचने के लिए आवश्यक सामानों को ऊंचाई पर रखें" : "Elevate ground-level furniture and place valuable items on upper shelves", category: "shelter" });
    }
  }

  if (task === 'tips') {
    if (profile?.floorLevel === 'ground' || profile?.floorLevel === 'basement') {
      data.tips.push({ id: "t4", title: lang === 'hi' ? "निचले स्तर की सुरक्षा" : "Ground-level Precaution", description: lang === 'hi' ? "आपके निचले तल पर होने के कारण, पानी भरने की स्थिति में ऊपरी मंजिल पर जाने की योजना तैयार रखें।" : "As you dwell on the ground/basement floor, have a plan to relocate temporarily to a higher level in case of sudden flooding.", priority: "high" });
    }
    if (profile?.needsEvacHelp) {
      data.tips.push({ id: "t5", title: lang === 'hi' ? "निकासी संपर्क स्थापित करें" : "Establish Evacuation Contacts", description: lang === 'hi' ? "स्थानीय राहत दलों या पड़ोसियों के संपर्क नंबर तैयार रखें जो सहायता कर सकें।" : "Make sure you pre-arrange evacuation support with neighbors or local flood relief officers since assistance is checked in your profile.", priority: "high" });
    }
  }

  if (task === 'sos_message') {
    const count = profile?.peopleCount || 4;
    data.message = data.message.replace('{people}', count).replace('{coords}', coordsString);
    data.shortMessage = data.shortMessage.replace('{people}', count).replace('{coords}', coordsString);
  }

  if (task === 'damage_report') {
    const dwelling = profile?.dwellingType || 'apartment';
    const floor = profile?.floorLevel || 'ground';
    data.template = data.template
      .replace('{dwellingType}', dwelling)
      .replace('{floorLevel}', floor)
      .replace('{coords}', coordsString);
  }

  if (task === 'weather_summary' && weather) {
    const rain = weather.current?.rain || 0;
    const isSevereSimulated = weather.riskLevel === 'severe';

    if (rain > 30 || isSevereSimulated) {
      data.headline = lang === 'hi' ? "🚨 अत्यंत भारी वर्षा की स्थिति और बाढ़ का खतरा" : "🚨 Heavy downpour and local flooding hazard";
      data.detail = lang === 'hi'
        ? `वर्तमान वर्षा ${rain} मिमी दर्ज की गई है। अत्यधिक जलभराव और यातायात अवरुद्ध होने की संभावना है।`
        : `Active precipitation at ${rain} mm/hr. Heavy wind speeds and potential water logging around your coordinates. Avoid travel.`;
      data.riskLevel = "severe";
      data.advice = lang === 'hi' ? "निचली मंजिलों से ऊपर जाएं, मुख्य पावर स्विच बंद करें और घर के अंदर सुरक्षित रहें।" : "Relocate to higher floors if water enters, keep power disconnected, and stay indoors.";
    } else if (rain > 10) {
      data.headline = lang === 'hi' ? "⛈️ निरंतर बारिश और सतर्कता" : "⛈️ Moderate continuous rainfall";
      data.detail = lang === 'hi'
        ? `क्षेत्र में ${rain} मिमी बारिश दर्ज है। सड़कों पर जलभराव हो सकता है।`
        : `Moderate rainfall around ${rain} mm. Local lanes may experience temporary water accumulation.`;
      data.riskLevel = "warning";
      data.advice = lang === 'hi' ? "गैर-जरूरी यात्रा से बचें और खुले नालों से सावधान रहें।" : "Defer non-essential travel and look out for open gutters.";
    }
  }

  return data;
}
