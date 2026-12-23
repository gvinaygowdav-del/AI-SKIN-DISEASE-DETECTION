import { useEffect, useMemo, useRef, useState } from "react";
import API from "./api";

function App() {
  // ============================================================
  // AUTH
  // ============================================================

  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("access_token")
  );

  const [isRegistering, setIsRegistering] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // ============================================================
  // SCAN
  // ============================================================

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanMessage, setScanMessage] = useState("");
  const [validation, setValidation] = useState(null);
  const [validating, setValidating] = useState(false);
  const validationRequest = useRef(null);
  const previewRef = useRef(null);
  const analysisRequest = useRef(null);
  const canAnalyze = !!file && validation?.is_skin === true && !validating && !loading;

  useEffect(() => () => {
    validationRequest.current?.abort();
    analysisRequest.current?.abort();
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  // ============================================================
  // GRAD-CAM EXPLAINABLE AI
  // ============================================================

  const [gradcamUrl, setGradcamUrl] = useState(null);
  const [gradcamLoading, setGradcamLoading] = useState(false);
  const [gradcamError, setGradcamError] = useState("");
  const [explainView, setExplainView] = useState("overlay");

  // ============================================================
  // HISTORY
  // ============================================================

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedScan, setSelectedScan] = useState(null);

  // ============================================================
  // SKIN MONITORING / SCAN COMPARISON
  // ============================================================

  const [comparePreviousId, setComparePreviousId] = useState("");
  const [compareCurrentId, setCompareCurrentId] = useState("");
  const [compareResult, setCompareResult] = useState(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareMessage, setCompareMessage] = useState("");
  const [comparisonImageUrl, setComparisonImageUrl] = useState(null);

  // ============================================================
  // PATIENT PROFILE
  // ============================================================

  const [profile, setProfile] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const [profileForm, setProfileForm] = useState({
    age: "",
    gender: "",
    phone: "",
    medical_history: "",
  });

  // ============================================================
  // CHATBOT
  // ============================================================

  const [chatMessage, setChatMessage] = useState("");
  const [chatResponse, setChatResponse] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // ============================================================
  // CLINIC LOCATOR
  // ============================================================

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  // ============================================================
  // FIRST AID & CARE GUIDE
  // ============================================================

  const [firstAidSelected, setFirstAidSelected] = useState("cuts");

  // ============================================================
  // DISEASE INFO
  // ============================================================

  const diseaseInfo = {
    akiec: {
      name: "Actinic Keratosis",
      description:
        "A rough, scaly skin lesion often associated with long-term sun exposure.",
      advice:
        "Use sun protection and consider dermatology evaluation for persistent or changing lesions.",
      accent: "teal",
    },
    bcc: {
      name: "Basal Cell Carcinoma",
      description:
        "A common form of skin cancer that often appears on sun-exposed skin.",
      advice:
        "Professional evaluation is recommended for proper diagnosis and treatment.",
      accent: "rose",
    },
    bkl: {
      name: "Benign Keratosis",
      description:
        "A group of common non-cancerous skin growths.",
      advice:
        "Monitor changes and consult a dermatologist if the lesion becomes concerning.",
      accent: "violet",
    },
    df: {
      name: "Dermatofibroma",
      description:
        "A common benign skin growth that often appears as a firm small bump.",
      advice:
        "Usually benign, but seek professional evaluation if it changes or becomes painful.",
      accent: "blue",
    },
    mel: {
      name: "Melanoma",
      description:
        "A serious skin cancer involving pigment-producing cells.",
      advice:
        "Prompt evaluation by a qualified dermatologist or medical professional is recommended.",
      accent: "rose",
    },
    nv: {
      name: "Melanocytic Nevus",
      description:
        "A common benign skin lesion, often known as a mole.",
      advice:
        "Monitor changes in size, shape, color, or appearance and seek professional evaluation when concerned.",
      accent: "blue",
    },
    vasc: {
      name: "Vascular Lesion",
      description:
        "A skin lesion associated with blood vessels.",
      advice:
        "A dermatologist can determine the exact type and whether treatment is needed.",
      accent: "violet",
    },
  };

  const firstAidGuides = {
    cuts: {
      icon: "🩹",
      title: "Minor Cuts & Scrapes",
      intro: "For a small cut or scrape with minor bleeding.",
      steps: [
        "Wash your hands before caring for the wound.",
        "Apply gentle, direct pressure with clean gauze or cloth until bleeding stops.",
        "Clean the wound and protect it with a clean dressing.",
        "Change the dressing as needed and monitor the area."
      ],
      avoid: [
        "Do not pick at the wound or repeatedly remove a forming scab.",
        "Do not ignore bleeding that is heavy, continuous, or difficult to control."
      ],
      seek: "Seek medical care for deep or large wounds, uncontrolled bleeding, signs of infection, or wounds from bites or punctures."
    },
    burns: {
      icon: "🔥",
      title: "Minor Burns",
      intro: "For a small, superficial thermal burn.",
      steps: [
        "Move away from the heat source and remove loose jewelry or clothing near the area.",
        "Cool the burn with clean, cool running water for about 5–20 minutes.",
        "After cooling, loosely protect the area with a clean, non-adherent dressing if needed.",
        "Monitor the burn for worsening pain, swelling, blistering, or other changes."
      ],
      avoid: [
        "Do not apply ice directly to the burn.",
        "Do not put butter or greasy substances on the burn.",
        "Do not remove clothing that is stuck to the burned skin."
      ],
      seek: "Get prompt medical evaluation for burns involving the face, hands, feet, joints or genitals, larger burns, deep burns, chemical/electrical burns, or burns with breathing problems."
    },
    sunburn: {
      icon: "☀️",
      title: "Sunburn",
      intro: "For mild sun-related skin redness or discomfort.",
      steps: [
        "Move out of direct sunlight and keep the affected skin protected.",
        "Cool the skin with a cool, damp cloth or a cool shower.",
        "Drink fluids and avoid further sun exposure while the skin heals.",
        "Monitor for severe pain, extensive blistering, or other concerning symptoms."
      ],
      avoid: [
        "Avoid additional sun exposure to the affected skin.",
        "Do not intentionally break blisters."
      ],
      seek: "Seek medical care for severe or extensive burns, significant blistering, severe pain, dehydration, confusion, or other concerning symptoms."
    },
    bites: {
      icon: "🦟",
      title: "Insect Bites & Stings",
      intro: "For an uncomplicated local insect bite or sting.",
      steps: [
        "If a stinger is present, remove it promptly with a clean fingernail or tweezers.",
        "Wash the area with soap and water.",
        "Apply a cold pack wrapped in a thin towel to help with local discomfort and swelling.",
        "Watch for changes in breathing, responsiveness, swelling, or other signs of a severe reaction."
      ],
      avoid: [
        "Do not scratch the area repeatedly.",
        "Do not ignore rapidly worsening swelling or symptoms affecting breathing."
      ],
      seek: "Get emergency help for signs of a severe allergic reaction such as trouble breathing, significant swelling, or signs of shock."
    },
    blisters: {
      icon: "💧",
      title: "Blisters",
      intro: "For a small, uncomplicated skin blister.",
      steps: [
        "Keep the blister clean and protected.",
        "Cover it with a clean dressing or protective bandage if it may rub against clothing or footwear.",
        "Monitor the area for increasing redness, warmth, swelling, drainage, or pain.",
        "If the blister breaks, keep the area clean and protected."
      ],
      avoid: [
        "Avoid unnecessary friction or pressure on the blister.",
        "Do not deliberately pop a blister unless a qualified professional advises you to."
      ],
      seek: "Seek medical advice for large, very painful, infected-looking, recurrent, or unusual blisters."
    },
    irritation: {
      icon: "🌿",
      title: "Minor Skin Irritation",
      intro: "For mild irritation after contact with a possible irritant.",
      steps: [
        "Stop contact with the suspected irritant if possible.",
        "Gently rinse or clean the affected skin.",
        "Avoid further friction, heat, or products that worsen the irritation.",
        "Monitor the area for progression or new symptoms."
      ],
      avoid: [
        "Do not keep applying products that appear to worsen the irritation.",
        "Avoid scratching the affected skin."
      ],
      seek: "Seek medical care if the irritation is severe, spreading, persistent, painful, blistering, or associated with breathing difficulty or facial swelling."
    }
  };

  // ============================================================
  // HELPERS
  // ============================================================

  const token = () =>
    localStorage.getItem("access_token");

  const authHeaders = () => ({
    Authorization: `Bearer ${token()}`,
  });

  const loadGradcam = async (filename) => {
    if (!filename || !token()) {
      setGradcamUrl(null);
      return;
    }

    try {
      setGradcamLoading(true);
      setGradcamError("");

      const response = await API.get(
        `/images/gradcam/${encodeURIComponent(filename)}`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);

      setGradcamUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return url;
      });
    } catch (error) {
      console.error("Grad-CAM loading error:", error);
      setGradcamUrl(null);
      setGradcamError(
        error.response?.data?.detail ||
          "AI attention map could not be loaded."
      );
    } finally {
      setGradcamLoading(false);
    }
  };

  const normalizePrediction = (prediction) =>
    String(prediction || "")
      .trim()
      .toLowerCase();

  const diseaseFor = (prediction, backendInfo = null) => {
    const fallback =
      diseaseInfo[normalizePrediction(prediction)] || {
        name: prediction || "Unknown",
        description:
          "No additional condition information is available for this prediction.",
        advice:
          "Consult a qualified medical professional if you have concerns.",
        accent: "blue",
      };

    // Prefer the richer disease information returned by the backend.
    // Keep the local information as a fallback so the UI still works
    // if an older backend response does not contain disease_info.
    if (backendInfo) {
      return {
        ...fallback,
        name: backendInfo.name || fallback.name,
        description:
          backendInfo.short_description ||
          backendInfo.description ||
          fallback.description,
        advice:
          backendInfo.professional_care ||
          backendInfo.advice ||
          fallback.advice,
        common_features:
          Array.isArray(backendInfo.common_features)
            ? backendInfo.common_features
            : [],
        care_guidance:
          Array.isArray(backendInfo.care_guidance)
            ? backendInfo.care_guidance
            : [],
      };
    }

    return fallback;
  };

  const confidenceFor = (data) =>
    Number(
      data?.confidence ??
        data?.confidence_percentage ??
        0
    );

  const confidenceLevel = (value) => {
    if (value >= 85) return "High";
    if (value >= 70) return "Moderate";
    return "Low";
  };

  const totalScans = history.length;

  const latestPrediction = useMemo(() => {
    if (!history.length) return null;
    return history[0];
  }, [history]);

  const profileComplete = Boolean(
    profile &&
      (
        profile.age !== null ||
        profile.gender ||
        profile.phone ||
        profile.medical_history
      )
  );

  // ============================================================
  // LOGIN
  // ============================================================

  const login = async (e) => {
    e.preventDefault();

    setAuthMessage("");
    setAuthLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email: loginForm.email.trim(),
        password: loginForm.password,
      });

      localStorage.setItem(
        "access_token",
        response.data.access_token
      );

      setLoggedIn(true);
      setAuthMessage("");

      setLoginForm({
        email: "",
        password: "",
      });
    } catch (error) {
      console.error("Login error:", error);

      setAuthMessage(
        error.response?.data?.detail ||
          "Login failed. Check your email and password."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // ============================================================
  // REGISTER
  // ============================================================

  const register = async (e) => {
    e.preventDefault();

    setAuthMessage("");

    if (
      !registerForm.name.trim() ||
      !registerForm.email.trim() ||
      !registerForm.password
    ) {
      setAuthMessage(
        "Please enter your name, email, and password."
      );
      return;
    }

    if (registerForm.password.length < 6) {
      setAuthMessage(
        "Password must contain at least 6 characters."
      );
      return;
    }

    setAuthLoading(true);

    try {
      await API.post("/auth/register", {
        name: registerForm.name.trim(),
        email: registerForm.email.trim(),
        password: registerForm.password,
      });

      setRegisterForm({
        name: "",
        email: "",
        password: "",
      });

      setIsRegistering(false);

      setLoginForm({
        email: registerForm.email.trim(),
        password: "",
      });

      setAuthMessage(
        "Account created successfully. Please sign in."
      );
    } catch (error) {
      console.error("Registration error:", error);

      setAuthMessage(
        error.response?.data?.detail ||
          "Registration failed. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const logout = () => {
    validationRequest.current?.abort();
    validationRequest.current = null;
    analysisRequest.current?.abort();
    analysisRequest.current = null;
    setValidation(null);
    setValidating(false);
    setLoading(false);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    localStorage.removeItem("access_token");

    setLoggedIn(false);
    setProfile(null);
    setHistory([]);
    setResult(null);
    setSelectedScan(null);
    setFile(null);
    setPreview(null);
    setChatResponse("");
    setChatMessage("");
    setScanMessage("");
    setProfileMessage("");
    setLocationMessage("");
    setGradcamError("");

    setGradcamUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
  };

  // ============================================================
  // HISTORY
  // ============================================================

  const loadHistory = async () => {
    if (!token()) return;

    try {
      setHistoryLoading(true);

      const response = await API.get(
        "/images/history"
      );

      const loadedHistory = response.data || [];
      setHistory(loadedHistory);

      // Preselect the newest two scans when comparison becomes available.
      if (loadedHistory.length >= 2) {
        const newestId = String(
          loadedHistory[0].image_id ?? loadedHistory[0].id
        );
        const previousId = String(
          loadedHistory[1].image_id ?? loadedHistory[1].id
        );

        setCompareCurrentId((current) => current || newestId);
        setComparePreviousId((current) => current || previousId);
      }
    } catch (error) {
      console.error("History error:", error);

      if (error.response?.status === 401) {
        logout();
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  // ============================================================
  // COMPARE SKIN SCANS
  // ============================================================

  const compareScans = async () => {
    if (!comparePreviousId || !compareCurrentId) {
      setCompareMessage(
        "Please select both a previous scan and a current scan."
      );
      return;
    }

    if (String(comparePreviousId) === String(compareCurrentId)) {
      setCompareMessage(
        "Please select two different scans."
      );
      return;
    }

    try {
      setCompareLoading(true);
      setCompareMessage("");
      setCompareResult(null);

      const response = await API.get(
        `/images/compare/${encodeURIComponent(
          comparePreviousId
        )}/${encodeURIComponent(compareCurrentId)}`
      );

      setCompareResult(response.data);

      if (response.data.comparison_filename) {
        try {
          const imageResponse = await API.get(
            `/images/comparison/${encodeURIComponent(response.data.comparison_filename)}`,
            { responseType: "blob" }
          );
          const imageUrl = URL.createObjectURL(imageResponse.data);
          setComparisonImageUrl((current) => {
            if (current) URL.revokeObjectURL(current);
            return imageUrl;
          });
        } catch (imageError) {
          console.error("Comparison image loading error:", imageError);
          setComparisonImageUrl(null);
        }
      }
    } catch (error) {
      console.error("Scan comparison error:", error);
      setCompareMessage(
        error.response?.data?.detail ||
          "Unable to compare the selected scans."
      );
    } finally {
      setCompareLoading(false);
    }
  };

  // ============================================================
  // PATIENT PROFILE
  // ============================================================

  const loadProfile = async () => {
    if (!token()) return;

    try {
      setProfileLoading(true);

      const response = await API.get(
        "/patient/profile"
      );

      setProfile(response.data);

      setProfileForm({
        age: response.data.age ?? "",
        gender: response.data.gender ?? "",
        phone: response.data.phone ?? "",
        medical_history:
          response.data.medical_history ?? "",
      });
    } catch (error) {
      if (error.response?.status === 404) {
        setProfile(null);
      } else if (error.response?.status === 401) {
        logout();
      } else {
        console.error(
          "Profile loading failed:",
          error
        );
      }
    } finally {
      setProfileLoading(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();

    if (!token()) return;

    setProfileLoading(true);
    setProfileMessage("");

    const payload = {
      age:
        profileForm.age === ""
          ? null
          : Number(profileForm.age),
      gender:
        profileForm.gender.trim() || null,
      phone:
        profileForm.phone.trim() || null,
      medical_history:
        profileForm.medical_history.trim() || null,
    };

    try {
      const response = profile
        ? await API.put(
            "/patient/profile",
            payload
          )
        : await API.post(
            "/patient/profile",
            payload
          );

      setProfile(response.data);

      setProfileForm({
        age: response.data.age ?? "",
        gender: response.data.gender ?? "",
        phone: response.data.phone ?? "",
        medical_history:
          response.data.medical_history ?? "",
      });

      setProfileMessage(
        profile
          ? "Profile updated successfully."
          : "Profile created successfully."
      );
    } catch (error) {
      console.error(
        "Profile save failed:",
        error
      );

      setProfileMessage(
        error.response?.data?.detail ||
          "Unable to save profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const deleteProfile = async () => {
    if (!token()) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your patient profile?"
    );

    if (!confirmed) return;

    try {
      setProfileLoading(true);

      await API.delete("/patient/profile");

      setProfile(null);

      setProfileForm({
        age: "",
        gender: "",
        phone: "",
        medical_history: "",
      });

      setProfileMessage(
        "Profile deleted successfully."
      );
    } catch (error) {
      console.error(
        "Profile deletion failed:",
        error
      );

      setProfileMessage(
        error.response?.data?.detail ||
          "Unable to delete profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // ============================================================
  // FILE SELECT
  // ============================================================

  const handleFileChange = async (e) => {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (!selected || loading) return;

    validationRequest.current?.abort();
    const controller = new AbortController();
    validationRequest.current = controller;
    setValidation(null);
    setValidating(false);
    setFile(null);
    setPreview(null);
    setResult(null);
    setScanMessage("");
    setChatResponse("");
    setGradcamError("");
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setGradcamUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });

    if (!["image/jpeg", "image/png"].includes(selected.type)) {
      setScanMessage("Please upload a JPG or PNG image.");
      return;
    }
    if (!selected.size || selected.size > 10 * 1024 * 1024) {
      setScanMessage("Choose a non-empty image up to 10 MB.");
      return;
    }
    setFile(selected);
    previewRef.current = URL.createObjectURL(selected);
    setPreview(previewRef.current);
    setValidating(true);
    const formData = new FormData();
    formData.append("file", selected);
    try {
      const response = await API.post("/images/validate", formData, {
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setValidation(response.data);
    } catch (error) {
      if (controller.signal.aborted) return;
      const detail = error.response?.data?.detail;
      setScanMessage(typeof detail === "string" ? detail : "Skin validation failed. Please select the image again.");
    } finally {
      if (!controller.signal.aborted) setValidating(false);
    }
  };

  // ============================================================
  // UPLOAD + PREDICT
  // ============================================================

  const uploadImage = async () => {
    if (!canAnalyze || analysisRequest.current) {
      setScanMessage(
        "Choose an image and wait for successful skin validation first."
      );
      return;
    }

    if (!token()) {
      setScanMessage(
        "Your session has expired. Please log in again."
      );
      logout();
      return;
    }

    const controller = new AbortController();
    analysisRequest.current = controller;
    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setScanMessage("");
      setResult(null);
      setChatResponse("");

      const response = await API.post(
        "/images/upload",
        formData,
        {
          signal: controller.signal,
        }
      );

      if (controller.signal.aborted) return;
      setResult(response.data);
      setScanMessage(
        "Analysis completed successfully."
      );

      if (response.data.gradcam_filename) {
        await loadGradcam(response.data.gradcam_filename);
      } else {
        setGradcamError(
          "Grad-CAM was not generated for this scan."
        );
      }

      await loadHistory();
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.response?.status === 422) setValidation(null);
      console.error(
        "Upload error:",
        error
      );

      setScanMessage(
        error.response?.data?.detail ||
          "Image analysis failed. Please try again."
      );
    } finally {
      if (analysisRequest.current === controller) {
        analysisRequest.current = null;
        setLoading(false);
      }
    }
  };

  // ============================================================
  // VIEW SCAN
  // ============================================================

  const viewScanDetails = async (scan) => {
    const imageId =
      scan.image_id ?? scan.id;

    if (!imageId) return;

    try {
      const response = await API.get(
        `/images/${imageId}`
      );

      setSelectedScan(response.data);

      if (response.data.gradcam_filename) {
        await loadGradcam(response.data.gradcam_filename);
      } else {
        setGradcamError(
          "No Grad-CAM explanation is available for this scan."
        );
        setGradcamUrl(null);
      }
    } catch (error) {
      console.error(
        "Scan details error:",
        error
      );

      setSelectedScan(scan);
    }
  };

  // ============================================================
  // DELETE SCAN
  // ============================================================

  const deleteScan = async (scan) => {
    const imageId =
      scan.image_id ?? scan.id;

    if (!imageId) return;

    const confirmed = window.confirm(
      "Delete this scan from your history?"
    );

    if (!confirmed) return;

    try {
      await API.delete(
        `/images/${imageId}`
      );

      setHistory((current) =>
        current.filter(
          (item) =>
            (item.image_id ?? item.id) !==
            imageId
        )
      );

      if (
        selectedScan &&
        (selectedScan.image_id ??
          selectedScan.id) === imageId
      ) {
        setSelectedScan(null);
      }

      setScanMessage(
        "Scan deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete scan error:",
        error
      );

      setScanMessage(
        error.response?.data?.detail ||
          "Unable to delete the scan."
      );
    }
  };

  // ============================================================
  // CHATBOT
  // ============================================================

  const sendChat = async (e) => {
    e?.preventDefault();

    if (!chatMessage.trim()) return;

    if (!token()) {
      setChatResponse(
        "Please log in again to use the assistant."
      );
      return;
    }

    try {
      setChatLoading(true);

      const response = await API.post(
        "/chat/",
        {
          message: chatMessage.trim(),
          prediction:
            result?.prediction || null,
          confidence:
            result?.confidence !== undefined
              ? Number(result.confidence)
              : null,
        }
      );

      setChatResponse(
        response.data.response
      );
    } catch (error) {
      console.error(
        "Chat error:",
        error
      );

      setChatResponse(
        error.response?.data?.detail ||
          "Unable to contact MedAI Assistant."
      );
    } finally {
      setChatLoading(false);
    }
  };

  const quickChat = (text) => {
    setChatMessage(text);
    setTimeout(() => {
      const event = {
        preventDefault: () => {},
      };
      sendChat(event);
    }, 0);
  };

  // ============================================================
  // CLINIC LOCATOR
  // ============================================================

  const findNearbyClinics = () => {
    if (!navigator.geolocation) {
      setLocationMessage(
        "Location services are not supported by this browser."
      );
      return;
    }

    setLocationLoading(true);
    setLocationMessage("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } =
          position.coords;

        const url =
          `https://www.google.com/maps/search/dermatologist/@` +
          `${latitude},${longitude},14z`;

        window.open(url, "_blank");

        setLocationMessage(
          "Nearby dermatologists opened in Google Maps."
        );

        setLocationLoading(false);
      },
      (error) => {
        console.error(
          "Location error:",
          error
        );

        setLocationMessage(
          "Location access was denied. Allow location permission and try again."
        );

        setLocationLoading(false);
      }
    );
  };

  // ============================================================
  // INIT
  // ============================================================

  useEffect(() => {
    if (!loggedIn) return;

    loadHistory();
    loadProfile();
  }, [loggedIn]);

  // ============================================================
  // AUTH SCREEN
  // ============================================================

  if (!loggedIn) {
    return (
      <div className="auth-shell">
        <style>{css}</style>

        <div className="auth-orb auth-orb-one" />
        <div className="auth-orb auth-orb-two" />

        <div className="auth-card">

          <MedAILogo large />

          <div className="auth-copy">
            <span className="eyebrow">
              AI DERMATOLOGY PLATFORM
            </span>

            <h1>
              {isRegistering
                ? "Create your MedAI account"
                : "Welcome back"}
            </h1>

            <p>
              {isRegistering
                ? "Start your personalized skin-health workspace."
                : "Your AI-powered skin health workspace."}
            </p>
          </div>

          {isRegistering ? (
            <form
              onSubmit={register}
              className="auth-form"
            >
              <Field
                label="Full name"
                value={registerForm.name}
                placeholder="Enter your name"
                onChange={(value) =>
                  setRegisterForm((current) => ({
                    ...current,
                    name: value,
                  }))
                }
              />

              <Field
                label="Email"
                type="email"
                value={registerForm.email}
                placeholder="you@example.com"
                onChange={(value) =>
                  setRegisterForm((current) => ({
                    ...current,
                    email: value,
                  }))
                }
              />

              <Field
                label="Password"
                type="password"
                value={registerForm.password}
                placeholder="Minimum 6 characters"
                onChange={(value) =>
                  setRegisterForm((current) => ({
                    ...current,
                    password: value,
                  }))
                }
              />

              <button
                className="gradient-button full"
                disabled={authLoading}
              >
                {authLoading
                  ? "Creating account..."
                  : "Create Account →"}
              </button>

              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setIsRegistering(false);
                  setAuthMessage("");
                }}
              >
                ← Back to Sign In
              </button>
            </form>
          ) : (
            <form
              onSubmit={login}
              className="auth-form"
            >
              <Field
                label="Email"
                type="email"
                value={loginForm.email}
                placeholder="you@example.com"
                onChange={(value) =>
                  setLoginForm((current) => ({
                    ...current,
                    email: value,
                  }))
                }
              />

              <Field
                label="Password"
                type="password"
                value={loginForm.password}
                placeholder="Enter your password"
                onChange={(value) =>
                  setLoginForm((current) => ({
                    ...current,
                    password: value,
                  }))
                }
              />

              <button
                className="gradient-button full"
                disabled={authLoading}
              >
                {authLoading
                  ? "Signing in..."
                  : "Sign In →"}
              </button>

              <div className="auth-switch">
                <span>
                  Don't have an account?
                </span>

                <button
                  type="button"
                  className="text-button accent"
                  onClick={() => {
                    setIsRegistering(true);
                    setAuthMessage("");
                  }}
                >
                  Create Account
                </button>
              </div>
            </form>
          )}

          {authMessage && (
            <div className="auth-message">
              {authMessage}
            </div>
          )}

          <div className="auth-footnote">
            AI predictions are informational
            and do not replace professional
            medical diagnosis.
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // MAIN DASHBOARD
  // ============================================================

  return (
    <div className="app-shell">
      <style>{css}</style>

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="noise-overlay" />

      {/* TOP NAV */}

      <header className="topbar">
        <a
          className="brand-link"
          href="#dashboard"
        >
          <MedAILogo />

          <div className="brand-copy">
            <strong>MedAI</strong>
            <span>Skin Health Intelligence</span>
          </div>
        </a>

        <nav className="nav-links">
          <a href="#dashboard">Dashboard</a>
          <a href="#scan">Scan</a>
          <a href="#history">History</a>
          <a href="#monitoring">Monitoring</a>
          <a href="#assistant">Assistant</a>
          <a href="#first-aid">First Aid</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="topbar-actions">
          <div className="system-status">
            <span className="status-dot" />
            AI Model Online
          </div>

          <button
            className="ghost-button"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main
        id="dashboard"
        className="page-container"
      >

        {/* HERO */}

        <section className="hero-section">

          <div className="hero-content">

            <div className="hero-pill">
              <span className="pulse-dot" />
              AI POWERED • PATIENT FIRST
            </div>

            <h1>
              Understand your skin.
              <br />
              <span>Make better next steps.</span>
            </h1>

            <p>
              MedAI analyzes skin images using
              your trained model and turns the
              prediction into a clear,
              patient-friendly report.
            </p>

            <div className="hero-actions">
              <a
                className="gradient-button"
                href="#scan"
              >
                Start a Scan
                <span>↗</span>
              </a>

              <a
                className="outline-button"
                href="#assistant"
              >
                Ask MedAI
              </a>
            </div>

          </div>

          <div className="hero-visual">
            <div className="hero-glow" />

            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />

            <div className="hero-logo-card">
              <MedAILogo large />
              <div className="hero-logo-text">
                <span>MEDICAL AI</span>
                <strong>Skin Insight Engine</strong>
              </div>
            </div>

            <div className="floating-chip chip-one">
              <span className="chip-icon">✦</span>
              Image analysis
            </div>

            <div className="floating-chip chip-two">
              <span className="chip-icon">◉</span>
              Patient profile
            </div>

            <div className="floating-chip chip-three">
              <span className="chip-icon">⌖</span>
              Care locator
            </div>
          </div>
        </section>

        {/* SUMMARY */}

        <section className="summary-grid">

          <StatCard
            icon="◉"
            label="Total scans"
            value={totalScans}
            meta="Stored in history"
          />

          <StatCard
            icon="✦"
            label="Latest prediction"
            value={
              latestPrediction
                ? diseaseFor(
                    latestPrediction.prediction
                  ).name
                : "No scans yet"
            }
            meta={
              latestPrediction
                ? `${confidenceFor(
                    latestPrediction
                  ).toFixed(2)}% confidence`
                : "Upload an image to begin"
            }
            wide
          />

          <StatCard
            icon="◌"
            label="Profile"
            value={
              profileComplete
                ? "Complete"
                : "Not set"
            }
            meta={
              profileComplete
                ? "Patient data saved"
                : "Add your details"
            }
          />

        </section>

        {/* SCAN */}

        <section
          id="scan"
          className="panel-section"
        >
          <PanelHeading
            eyebrow="STEP 01"
            title="Skin Image Analysis"
            subtitle="Upload a clear JPG or PNG image up to 10 MB."
          />

          <div className="scan-layout">

            <div className="upload-panel">

              {preview ? (
                <div className="preview-frame">
                  <img
                    src={preview}
                    alt="Selected skin"
                  />

                  <div className="preview-badge">
                    {validating ? "CHECKING IMAGE" : validation?.is_skin === true ? "SKIN VALIDATED" : validation ? "IMAGE NOT ACCEPTED" : "NOT VALIDATED"}
                  </div>
                </div>
              ) : (
                <div className="dropzone">

                  <div className="drop-icon">
                    ↑
                  </div>

                  <h3>
                    Drop your image here
                  </h3>

                  <p>
                    or choose an image from your device
                  </p>

                  <span>
                    JPG / PNG • max 10 MB
                  </span>
                </div>
              )}

              <div className="upload-actions">

                <label className="outline-button upload-label">
                  Choose Image

                  <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png"
                    onChange={handleFileChange}
                    disabled={loading}
                  />
                </label>

                <button
                  className={
                    !canAnalyze
                      ? "disabled-button"
                      : "gradient-button"
                  }
                  onClick={uploadImage}
                  disabled={!canAnalyze}
                >
                  {loading ? "Analyzing..." : validating ? "Validating..." : "Analyze Image →"}
                </button>

              </div>

              {file && (
                <div className="file-pill">
                  <span />
                  {file.name}
                </div>
              )}

              {validating && (
                <div className="file-pill" role="status">
                  <span className="loading-orb" /> Checking for human skin...
                </div>
              )}
              {validation && !validating && (
                <div role="status" className={validation.is_skin === true ? "success-message" : "error-message"}>
                  <strong>{validation.is_skin === true ? "✓ Skin image accepted" : validation.status === "uncertain" ? "Image uncertain" : "✕ Image rejected"}</strong>
                  <p>{validation.message}</p>
                  {Number.isFinite(validation.skin_probability) && (
                    <small>Skin model score: {validation.skin_probability.toFixed(2)}% (not diagnostic certainty)</small>
                  )}
                </div>
              )}
              {scanMessage && (
                <div
                  className={
                    scanMessage.includes(
                      "success"
                    ) ||
                    scanMessage.includes(
                      "completed"
                    )
                      ? "success-message"
                      : "error-message"
                  }
                >
                  {scanMessage}
                </div>
              )}

            </div>

            <div className="scan-side-card">

              <div className="mini-card-icon">
                ✦
              </div>

              <h3>
                Better images,
                clearer analysis
              </h3>

              <p>
                Use good lighting and keep the
                lesion visible. Avoid heavy
                filters or blurry images.
              </p>

              <div className="mini-list">
                <div>
                  <span>01</span>
                  Natural lighting
                </div>

                <div>
                  <span>02</span>
                  Focus on the lesion
                </div>

                <div>
                  <span>03</span>
                  Avoid filters
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* RESULT */}

        {result && (
          <section className="report-panel">

            <div className="report-header">

              <div>
                <span className="section-eyebrow">
                  ANALYSIS COMPLETE
                </span>

                <h2>
                  Your AI skin report
                </h2>

                <p>
                  A model prediction with
                  patient-friendly context.
                </p>
              </div>

              <div className="success-mark">
                ✓
              </div>
            </div>

            <div className="report-main">

              <div className="diagnosis-block">

                <span className="label-caps">
                  PREDICTED CONDITION
                </span>

                <h3>
                  {
                    diseaseFor(
                      result.prediction
                    ).name
                  }
                </h3>

                <div className="code-tag">
                  Code&nbsp;
                  {result.prediction}
                </div>

                <div className="result-status-row">
                  <span className={`severity-pill ${normalizePrediction(result.prediction) === "mel" || normalizePrediction(result.prediction) === "bcc" ? "severity-alert" : "severity-stable"}`}>
                    {normalizePrediction(result.prediction) === "mel" || normalizePrediction(result.prediction) === "bcc"
                      ? "Professional review recommended"
                      : "Monitor and review changes"}
                  </span>
                </div>

                <p className="diagnosis-copy">
                  {
                    diseaseFor(
                      result.prediction
                    ).description
                  }
                </p>

              </div>

              <div className="confidence-panel">

                <div
                  className="confidence-ring"
                  style={{
                    background: `conic-gradient(
                      #27e0b0 ${
                        Math.min(
                          confidenceFor(
                            result
                          ),
                          100
                        ) * 3.6
                      }deg,
                      rgba(255,255,255,0.07) 0deg
                    )`,
                  }}
                >
                  <div className="confidence-inner">
                    <strong>
                      {confidenceFor(
                        result
                      ).toFixed(1)}
                    </strong>

                    <span>%</span>
                  </div>
                </div>

                <span className="label-caps">
                  MODEL CONFIDENCE
                </span>

                <strong className="confidence-level">
                  {confidenceLevel(
                    confidenceFor(result)
                  )}
                </strong>

                <p>
                  Confidence reflects the model's
                  output. It does not confirm a
                  medical diagnosis.
                </p>

              </div>
            </div>

            {/* GRAD-CAM EXPLAINABLE AI */}

            <div className="explainability-panel">
              <div className="explainability-header">
                <div>
                  <span className="section-eyebrow">
                    EXPLAINABLE AI
                  </span>
                  <h3>Why did MedAI focus here?</h3>
                  <p>
                    Grad-CAM highlights image regions that
                    contributed to the ResNet50 prediction.
                  </p>
                </div>

                <div className="explainability-badge">
                  <span>✦</span>
                  AI ATTENTION
                </div>
              </div>

              <div className="explainability-view-tabs">
                <button
                  type="button"
                  className={
                    explainView === "original"
                      ? "explain-view-tab active"
                      : "explain-view-tab"
                  }
                  onClick={() => setExplainView("original")}
                >
                  Original
                </button>

                <button
                  type="button"
                  className={
                    explainView === "heatmap"
                      ? "explain-view-tab active"
                      : "explain-view-tab"
                  }
                  onClick={() => setExplainView("heatmap")}
                >
                  Heatmap
                </button>

                <button
                  type="button"
                  className={
                    explainView === "overlay"
                      ? "explain-view-tab active"
                      : "explain-view-tab"
                  }
                  onClick={() => setExplainView("overlay")}
                >
                  AI Overlay
                </button>
              </div>

              <div className="explainability-single-view">
                <div className="explainability-card attention-card">
                  <div className="explainability-card-label">
                    {explainView === "original"
                      ? "ORIGINAL SCAN"
                      : explainView === "heatmap"
                      ? "GRAD-CAM ATTENTION MAP"
                      : "AI ATTENTION OVERLAY"}
                  </div>

                  <div className="explainability-image explainability-main-image">
                    {gradcamLoading ? (
                      <div className="explainability-loading">
                        <span className="loading-orb" />
                        <strong>Generating AI explanation...</strong>
                        <small>
                          Mapping the regions used by the model
                        </small>
                      </div>
                    ) : explainView === "original" ? (
                      preview ? (
                        <img
                          src={preview}
                          alt="Original skin scan"
                        />
                      ) : (
                        <div className="explainability-empty">
                          Original image unavailable
                        </div>
                      )
                    ) : gradcamUrl ? (
                      <div className="explainability-visual-stack">
                        <img
                          src={gradcamUrl}
                          alt={
                            explainView === "heatmap"
                              ? "Grad-CAM attention heatmap"
                              : "Grad-CAM AI attention overlay"
                          }
                        />

                        {explainView === "overlay" && (
                          <div className="overlay-label">
                            <span>✦</span>
                            MODEL FOCUS
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="explainability-empty">
                        {gradcamError ||
                          "AI attention map will appear after analysis."}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="explainability-legend">
                <span className="legend-gradient" />
                <span>Lower contribution</span>
                <span className="legend-dot legend-mid" />
                <span>Higher contribution</span>
                <span className="legend-dot legend-high" />
              </div>

              <div className="explainability-interpretation">
                <span className="interpretation-icon">✦</span>
                <div>
                  <strong>
                    {explainView === "overlay"
                      ? "AI Overlay"
                      : explainView === "heatmap"
                      ? "Attention Heatmap"
                      : "Original Scan"}
                  </strong>

                  <p>
                    {explainView === "overlay"
                      ? "The heatmap is shown over the scan so you can see the image regions associated with the model's prediction."
                      : explainView === "heatmap"
                      ? "Brighter regions indicate stronger contribution to the model's prediction."
                      : "This is the original image submitted for AI analysis."}
                  </p>
                </div>
              </div>

              <div className="explainability-note">
                <span>ⓘ</span>
                <p>
                  The highlighted regions show where the model found
                  visual features that influenced its prediction.
                  This explains the AI model's decision. It does not
                  prove that a highlighted region is medically abnormal.
                </p>
              </div>
            </div>

            <div className="report-grid">

              <div className="report-info-card">

                <div className="report-icon">
                  i
                </div>

                <div>
                  <span className="label-caps">
                    ABOUT THE CONDITION
                  </span>

                  <p>
                    {
                      diseaseFor(
                        result.prediction,
                        result.disease_info
                      ).description
                    }
                  </p>
                </div>
              </div>

              <div className="report-info-card">

                <div className="report-icon violet">
                  →
                </div>

                <div>
                  <span className="label-caps">
                    RECOMMENDED NEXT STEP
                  </span>

                  <p className="next-step-copy">
                    {
                      diseaseFor(
                        result.prediction,
                        result.disease_info
                      ).advice
                    }
                  </p>

                  <div className="next-step-callout">
                    <span>NEXT STEP</span>
                    <strong>
                      {normalizePrediction(result.prediction) === "mel" || normalizePrediction(result.prediction) === "bcc"
                        ? "Consider prompt dermatology review"
                        : "Keep the result in your scan history"}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* BACKEND DISEASE INFORMATION */}

            {result.disease_info && (
              <div className="clinical-context-panel">

                <div className="clinical-context-header">
                  <div>
                    <span className="section-eyebrow">
                      PATIENT-FRIENDLY CONTEXT
                    </span>
                    <h3>
                      What this result means
                    </h3>
                    <p>
                      MedAI converts the model result into simple
                      information and practical next steps.
                    </p>
                  </div>

                  <div className="clinical-context-badge">
                    <span>✦</span>
                    MEDAI INSIGHT
                  </div>
                </div>

                <div className="clinical-context-grid">

                  <div className="clinical-context-card">
                    <div className="clinical-card-icon">
                      ✓
                    </div>

                    <div>
                      <span className="label-caps">
                        COMMON FEATURES
                      </span>

                      {Array.isArray(result.disease_info.common_features) &&
                      result.disease_info.common_features.length > 0 ? (
                        <ul className="clinical-list">
                          {result.disease_info.common_features.map(
                            (item, index) => (
                              <li key={`feature-${index}`}>
                                <span>•</span>
                                {item}
                              </li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p>
                          No feature list was returned for this result.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="clinical-context-card care-guidance-card">
                    <div className="clinical-card-icon violet">
                      +
                    </div>

                    <div>
                      <span className="label-caps">
                        CARE GUIDANCE
                      </span>

                      {Array.isArray(result.disease_info.care_guidance) &&
                      result.disease_info.care_guidance.length > 0 ? (
                        <ul className="clinical-list">
                          {result.disease_info.care_guidance.map(
                            (item, index) => (
                              <li key={`care-${index}`}>
                                <span>✓</span>
                                {item}
                              </li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p>
                          Follow the recommended professional-care guidance
                          shown above.
                        </p>
                      )}
                    </div>
                  </div>

                </div>

                {result.disease_info.professional_care && (
                  <div className="professional-care-callout">
                    <span>⚕</span>
                    <div>
                      <strong>
                        WHEN TO SEEK PROFESSIONAL CARE
                      </strong>
                      <p>
                        {result.disease_info.professional_care}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            )}

            <div className="report-meta">

              <div className="report-meta-filename">
                <span>Filename</span>
                <strong
                  className="result-filename"
                  title={result.filename || "Not available"}
                >
                  {result.filename ||
                    "Not available"}
                </strong>
              </div>

              <div>
                <span>Image ID</span>
                <strong>
                  #{result.image_id ||
                    "—"}
                </strong>
              </div>

              <div>
                <span>Confidence</span>
                <strong>
                  {confidenceFor(
                    result
                  ).toFixed(2)}
                  %
                </strong>
              </div>
            </div>

            <div className="medical-banner">
              <span>⚕</span>
              <p>
                <strong>
                  Medical disclaimer:
                </strong>{" "}
                MedAI provides informational
                predictions only. Use a qualified
                medical professional for diagnosis
                and treatment decisions.
              </p>
            </div>
          </section>
        )}

        {/* HISTORY */}

        <section
          id="history"
          className="panel-section"
        >
          <div className="section-heading-row">

            <PanelHeading
              eyebrow="YOUR DATA"
              title="Scan History"
              subtitle="Your saved analyses and model results."
              noMargin
            />

            <button
              className="ghost-button"
              onClick={() => loadHistory()}
              disabled={historyLoading}
            >
              ↻{" "}
              {historyLoading
                ? "Loading"
                : "Refresh"}
            </button>

          </div>

          {!history.length ? (
            <div className="empty-panel">
              <div className="empty-symbol">
                ◌
              </div>

              <h3>
                No scan history yet
              </h3>

              <p>
                Upload your first image and
                your analysis will appear here.
              </p>

              <a
                className="gradient-button"
                href="#scan"
              >
                Start a Scan →
              </a>
            </div>
          ) : (
            <>
              <div className="history-grid">
              {history.map((scan, index) => {
                const imageId =
                  scan.image_id ??
                  scan.id ??
                  index + 1;

                const disease =
                  diseaseFor(
                    scan.prediction
                  );

                const confidence =
                  confidenceFor(scan);

                return (
                  <article
                    key={imageId}
                    className="history-card"
                  >
                    <div className="history-card-top">
                      <span className="history-number">
                        #{imageId}
                      </span>

                      <span className="history-code">
                        {scan.prediction ||
                          "Unknown"}
                      </span>
                    </div>

                    <h3>
                      {disease.name}
                    </h3>

                    <div className="history-confidence">
                      <div>
                        <span>
                          Confidence
                        </span>
                        <strong>
                          {confidence.toFixed(2)}%
                        </strong>
                      </div>

                      <div className="bar">
                        <span
                          style={{
                            width: `${Math.min(
                              confidence,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    {scan.created_at && (
                      <p className="history-date">
                        {new Date(
                          scan.created_at
                        ).toLocaleString()}
                      </p>
                    )}

                    <div className="history-actions">
                      <button
                        className="small-outline"
                        onClick={() =>
                          viewScanDetails(
                            scan
                          )
                        }
                      >
                        View Details
                      </button>

                      <button
                        className="small-danger"
                        onClick={() =>
                          deleteScan(scan)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
              </div>

              <ScanTimeline
                history={history}
                diseaseFor={diseaseFor}
                confidenceFor={confidenceFor}
                onView={viewScanDetails}
                onDelete={deleteScan}
              />
              <ConfidenceTrendChart
                history={history}
                diseaseFor={diseaseFor}
                confidenceFor={confidenceFor}
              />
            </>
          )}
        </section>

        {/* SKIN MONITORING / SCAN COMPARISON */}

        <section
          id="monitoring"
          className="panel-section comparison-section"
        >
          <PanelHeading
            eyebrow="SKIN MONITORING"
            title="Compare Skin Scans"
            subtitle="Compare two saved scans to track how a skin area changes over time."
          />

          {history.length < 2 ? (
            <div className="comparison-empty">
              <div className="comparison-empty-icon">↔</div>
              <div>
                <h3>Two scans are required</h3>
                <p>
                  Upload at least two skin images before comparing changes.
                </p>
              </div>
              <a className="outline-button" href="#scan">
                Upload Another Scan →
              </a>
            </div>
          ) : (
            <>
              <div className="comparison-selector-grid">
                <div className="comparison-select-card previous">
                  <div className="comparison-card-label">
                    <span className="comparison-dot previous-dot" />
                    PREVIOUS SCAN
                  </div>

                  <select
                    className="comparison-select"
                    value={comparePreviousId}
                    onChange={(e) => {
                      setComparePreviousId(e.target.value);
                      setCompareResult(null);
                      setCompareMessage("");
                    }}
                  >
                    <option value="">Select previous scan</option>
                    {history.map((scan, index) => {
                      const id = String(
                        scan.image_id ?? scan.id ?? index + 1
                      );
                      const disease = { name: comparisonConditionName(scan.prediction) };
                      return (
                        <option key={`previous-${id}`} value={id}>
                          #{id} · {disease.name}
                          {scan.created_at
                            ? ` · ${new Date(scan.created_at).toLocaleDateString()}`
                            : ""}
                        </option>
                      );
                    })}
                  </select>

                  {comparePreviousId && (
                    <ComparisonScanPreview
                      scan={history.find(
                        (item, index) =>
                          String(
                            item.image_id ?? item.id ?? index + 1
                          ) === String(comparePreviousId)
                      )}
                      label="Baseline"
                    />
                  )}
                </div>

                <div className="comparison-arrow">
                  <span>→</span>
                </div>

                <div className="comparison-select-card current">
                  <div className="comparison-card-label">
                    <span className="comparison-dot current-dot" />
                    CURRENT SCAN
                  </div>

                  <select
                    className="comparison-select"
                    value={compareCurrentId}
                    onChange={(e) => {
                      setCompareCurrentId(e.target.value);
                      setCompareResult(null);
                      setCompareMessage("");
                    }}
                  >
                    <option value="">Select current scan</option>
                    {history.map((scan, index) => {
                      const id = String(
                        scan.image_id ?? scan.id ?? index + 1
                      );
                      const disease = diseaseFor(scan.prediction);
                      return (
                        <option key={`current-${id}`} value={id}>
                          #{id} · {disease.name}
                          {scan.created_at
                            ? ` · ${new Date(scan.created_at).toLocaleDateString()}`
                            : ""}
                        </option>
                      );
                    })}
                  </select>

                  {compareCurrentId && (
                    <ComparisonScanPreview
                      scan={history.find(
                        (item, index) =>
                          String(
                            item.image_id ?? item.id ?? index + 1
                          ) === String(compareCurrentId)
                      )}
                      label="Latest"
                    />
                  )}
                </div>
              </div>

              <div className="comparison-action-row">
                <button
                  className={
                    compareLoading
                      ? "disabled-button"
                      : "gradient-button"
                  }
                  onClick={compareScans}
                  disabled={compareLoading}
                >
                  {compareLoading
                    ? "Comparing Scans..."
                    : "Compare Scans →"}
                </button>

                {compareMessage && (
                  <div className="comparison-error">
                    {compareMessage}
                  </div>
                )}
              </div>

              {compareResult && (
                <ComparisonResult
                  result={compareResult}
                  previousScan={history.find(
                    (item, index) =>
                      String(
                        item.image_id ?? item.id ?? index + 1
                      ) === String(comparePreviousId)
                  )}
                  currentScan={history.find(
                    (item, index) =>
                      String(
                        item.image_id ?? item.id ?? index + 1
                      ) === String(compareCurrentId)
                  )}
                  comparisonImageUrl={comparisonImageUrl}
                />
              )}
            </>
          )}
        </section>

        {/* SELECTED SCAN */}

        {selectedScan && (
          <section className="details-panel">

            <div className="section-heading-row">
              <PanelHeading
                eyebrow="SCAN DETAILS"
                title="Analysis Details"
                subtitle="Stored information for this result."
                noMargin
              />

              <button
                className="icon-button"
                onClick={() =>
                  setSelectedScan(null)
                }
              >
                ×
              </button>
            </div>

            <div className="details-grid">

              <Detail
                label="Image ID"
                value={`#${
                  selectedScan.image_id ??
                  selectedScan.id ??
                  "—"
                }`}
              />

              <Detail
                label="Condition"
                value={
                  diseaseFor(
                    selectedScan.prediction
                  ).name
                }
              />

              <Detail
                label="Prediction Code"
                value={
                  selectedScan.prediction ||
                  "—"
                }
              />

              <Detail
                label="Confidence"
                value={`${confidenceFor(
                  selectedScan
                ).toFixed(2)}%`}
              />

              <Detail
                label="Filename"
                value={
                  selectedScan.filename ||
                  "—"
                }
              />

              <Detail
                label="Created"
                value={
                  selectedScan.created_at
                    ? new Date(
                        selectedScan.created_at
                      ).toLocaleString()
                    : "—"
                }
              />
            </div>
          </section>
        )}

        {/* PATIENT PROFILE */}

        <section
          id="profile"
          className="panel-section"
        >
          <div className="section-heading-row">

            <PanelHeading
              eyebrow="PATIENT CARE"
              title="My Profile"
              subtitle="Your saved patient information."
              noMargin
            />

            <button
              className="ghost-button"
              onClick={() => {
                setProfileOpen(
                  (current) => !current
                );

                if (!profileOpen) {
                  loadProfile();
                }
              }}
            >
              {profileOpen
                ? "Close"
                : "Open Profile"}
            </button>
          </div>

          {profileOpen && (
            <div className="profile-layout">

              <div className="profile-side">

                <div className="profile-avatar">
                  {profile?.gender ===
                  "Female"
                    ? "♀"
                    : profile?.gender ===
                      "Male"
                    ? "♂"
                    : "✦"}
                </div>

                <h3>
                  {profileComplete
                    ? "Profile saved"
                    : "Complete your profile"}
                </h3>

                <p>
                  Keep your patient information
                  available for your MedAI
                  workspace.
                </p>

                <div className="profile-status">
                  <span />
                  {profileComplete
                    ? "Profile active"
                    : "Profile not set"}
                </div>
              </div>

              <form
                className="profile-form"
                onSubmit={saveProfile}
              >
                <div className="profile-form-grid">

                  <Field
                    label="Age"
                    type="number"
                    value={profileForm.age}
                    placeholder="21"
                    min="0"
                    max="150"
                    onChange={(value) =>
                      setProfileForm(
                        (current) => ({
                          ...current,
                          age: value,
                        })
                      )
                    }
                  />

                  <div className="field">
                    <label>Gender</label>

                    <select
                      value={profileForm.gender}
                      onChange={(e) =>
                        setProfileForm(
                          (current) => ({
                            ...current,
                            gender:
                              e.target.value,
                          })
                        )
                      }
                    >
                      <option value="">
                        Select gender
                      </option>
                      <option value="Male">
                        Male
                      </option>
                      <option value="Female">
                        Female
                      </option>
                      <option value="Other">
                        Other
                      </option>
                    </select>
                  </div>

                  <Field
                    label="Phone"
                    value={profileForm.phone}
                    placeholder="Phone number"
                    onChange={(value) =>
                      setProfileForm(
                        (current) => ({
                          ...current,
                          phone: value,
                        })
                      )
                    }
                  />

                  <div className="field full-field">
                    <label>
                      Medical history
                    </label>

                    <textarea
                      rows="5"
                      value={
                        profileForm.medical_history
                      }
                      placeholder="Add any relevant medical history"
                      onChange={(e) =>
                        setProfileForm(
                          (current) => ({
                            ...current,
                            medical_history:
                              e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                </div>

                <div className="profile-actions">

                  <button
                    className="gradient-button"
                    type="submit"
                    disabled={profileLoading}
                  >
                    {profileLoading
                      ? "Saving..."
                      : profile
                      ? "Update Profile →"
                      : "Create Profile →"}
                  </button>

                  {profile && (
                    <button
                      className="small-danger"
                      type="button"
                      onClick={deleteProfile}
                    >
                      Delete Profile
                    </button>
                  )}
                </div>

                {profileMessage && (
                  <div className="success-message">
                    {profileMessage}
                  </div>
                )}
              </form>
            </div>
          )}
        </section>

        {/* FIRST AID & CARE GUIDE */}

        <section
          id="first-aid"
          className="first-aid-panel"
        >
          <div className="first-aid-header">
            <div>
              <span className="section-eyebrow">
                PATIENT SUPPORT
              </span>
              <h2>First Aid & Care Guide</h2>
              <p>
                Quick guidance for common minor skin injuries.
                Choose a situation to see basic care steps,
                what to avoid, and when professional help is needed.
              </p>
            </div>

            <div className="first-aid-shield">
              🩹
            </div>
          </div>

          <div className="first-aid-content">
            <div className="first-aid-categories">
              {Object.entries(firstAidGuides).map(
                ([key, guide]) => (
                  <button
                    key={key}
                    type="button"
                    className={
                      firstAidSelected === key
                        ? "first-aid-category active"
                        : "first-aid-category"
                    }
                    onClick={() =>
                      setFirstAidSelected(key)
                    }
                  >
                    <span>{guide.icon}</span>
                    <strong>{guide.title}</strong>
                  </button>
                )
              )}
            </div>

            <div className="first-aid-guide">
              {(() => {
                const guide =
                  firstAidGuides[firstAidSelected];

                return (
                  <>
                    <div className="first-aid-guide-title">
                      <span>{guide.icon}</span>
                      <div>
                        <span className="label-caps">
                          SELECTED GUIDE
                        </span>
                        <h3>{guide.title}</h3>
                        <p>{guide.intro}</p>
                      </div>
                    </div>

                    <div className="first-aid-columns">
                      <div className="care-box">
                        <div className="care-box-heading">
                          <span>✓</span>
                          <strong>What to do</strong>
                        </div>

                        <ol>
                          {guide.steps.map(
                            (step, index) => (
                              <li key={index}>
                                <span>
                                  {String(index + 1).padStart(
                                    2,
                                    "0"
                                  )}
                                </span>
                                {step}
                              </li>
                            )
                          )}
                        </ol>
                      </div>

                      <div className="care-box avoid-box">
                        <div className="care-box-heading">
                          <span>!</span>
                          <strong>What to avoid</strong>
                        </div>

                        <ul>
                          {guide.avoid.map(
                            (item, index) => (
                              <li key={index}>
                                {item}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </div>

                    <div className="seek-care-box">
                      <span>⚕</span>
                      <div>
                        <strong>When to seek medical help</strong>
                        <p>{guide.seek}</p>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          <div className="first-aid-disclaimer">
            <span>ⓘ</span>
            <p>
              First-aid guidance is for general information and
              minor situations. It does not diagnose a condition
              or replace professional medical advice. For severe
              symptoms or emergencies, seek appropriate emergency
              medical care.
            </p>
          </div>
        </section>

        {/* CLINIC LOCATOR */}

        <section className="locator-panel">

          <div className="locator-visual">
            <div className="map-grid" />
            <div className="map-pulse">
              ⌖
            </div>

            <div className="map-float">
              NEARBY CARE
            </div>
          </div>

          <div className="locator-content">
            <span className="section-eyebrow">
              PATIENT SUPPORT
            </span>

            <h2>
              Find a dermatologist
              near you
            </h2>

            <p>
              Use your current location to
              search nearby dermatologists
              in Google Maps.
            </p>

            <button
              className="gradient-button"
              onClick={findNearbyClinics}
              disabled={locationLoading}
            >
              {locationLoading
                ? "Finding clinics..."
                : "📍 Find Nearby Dermatologists"}
            </button>

            {locationMessage && (
              <div className="location-note">
                {locationMessage}
              </div>
            )}
          </div>
        </section>

        {/* ASSISTANT */}

        <section
          id="assistant"
          className="assistant-panel"
        >

          <div className="assistant-header">

            <div className="assistant-title">

              <div className="assistant-icon">
                ✦
              </div>

              <div>
                <span className="section-eyebrow">
                  AI ASSISTANT
                </span>

                <h2>
                  Talk to MedAI
                </h2>
              </div>

            </div>

            {result && (
              <div className="active-result-pill">
                Current scan:{" "}
                <strong>
                  {diseaseFor(
                    result.prediction
                  ).name}
                </strong>
              </div>
            )}
          </div>

          <p className="assistant-subtitle">
            Ask about your current scan,
            confidence score, general skin care,
            or when to see a dermatologist.
          </p>

          <div className="quick-prompts">
            <button
              onClick={() =>
                quickChat(
                  "What does my prediction mean?"
                )
              }
            >
              Explain my prediction
            </button>

            <button
              onClick={() =>
                quickChat(
                  "What is my confidence?"
                )
              }
            >
              Explain confidence
            </button>

            <button
              onClick={() =>
                quickChat(
                  "Should I see a dermatologist?"
                )
              }
            >
              Should I see a dermatologist?
            </button>
          </div>

          <form
            className="chat-form"
            onSubmit={sendChat}
          >
            <input
              value={chatMessage}
              onChange={(e) =>
                setChatMessage(
                  e.target.value
                )
              }
              placeholder="Ask MedAI something..."
            />

            <button
              className="gradient-button"
              disabled={chatLoading}
            >
              {chatLoading
                ? "Thinking..."
                : "Send →"}
            </button>
          </form>

          {chatResponse && (
            <div className="chat-response">
              <div className="assistant-response-icon">
                ✦
              </div>

              <div>
                <span>
                  MedAI Assistant
                </span>

                <p>
                  {chatResponse}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="footer">
          <MedAILogo />

          <div>
            <strong>MedAI</strong>
            <span>
              AI-powered skin disease
              detection & patient engagement
            </span>
          </div>

          <p>
            Informational AI support only.
            Always consult a qualified
            medical professional for diagnosis
            and treatment.
          </p>
        </footer>
      </main>
    </div>
  );
}

// ============================================================
// COMPONENTS
// ============================================================

function MedAILogo({ large = false }) {
  return (
    <div
      className={
        large
          ? "medai-logo medai-logo-large"
          : "medai-logo"
      }
      aria-label="MedAI"
    >
      <div className="logo-symbol">
        <span className="logo-m">M</span>
        <span className="logo-cross">+</span>
        <span className="logo-node node-one" />
        <span className="logo-node node-two" />
        <span className="logo-node node-three" />
      </div>

      {large && (
        <div className="logo-word">
          <strong>MedAI</strong>
          <span>
            SKIN HEALTH INTELLIGENCE
          </span>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
}) {
  return (
    <div className="field">
      <label>{label}</label>

      <input
        type={type}
        value={value}
        min={min}
        max={max}
        placeholder={placeholder}
        onChange={(e) =>
          onChange(e.target.value)
        }
      />
    </div>
  );
}

function comparisonConditionName(prediction) {
  const names = {
    akiec: "Actinic Keratosis",
    bcc: "Basal Cell Carcinoma",
    bkl: "Benign Keratosis",
    df: "Dermatofibroma",
    mel: "Melanoma",
    nv: "Melanocytic Nevus",
    vasc: "Vascular Lesion",
  };

  const key = String(prediction || "")
    .trim()
    .toLowerCase();

  return names[key] || prediction || "Unknown";
}

function comparisonConfidenceFor(data) {
  return Number(
    data?.confidence ??
      data?.confidence_percentage ??
      0
  );
}


function ConfidenceTrendChart({
  history,
  diseaseFor,
  confidenceFor,
}) {
  const scans = [...history]
    .filter((scan) =>
      Number.isFinite(Number(confidenceFor(scan)))
    )
    .sort((a, b) => {
      const aTime = a.created_at
        ? new Date(a.created_at).getTime()
        : 0;
      const bTime = b.created_at
        ? new Date(b.created_at).getTime()
        : 0;
      return aTime - bTime;
    });

  if (!scans.length) return null;

  const width = 760;
  const height = 300;
  const left = 52;
  const right = 24;
  const top = 28;
  const bottom = 56;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const points = scans.map((scan, index) => {
    const confidence = Math.min(
      100,
      Math.max(0, Number(confidenceFor(scan)))
    );

    const x =
      scans.length === 1
        ? left + plotWidth / 2
        : left +
          (index / (scans.length - 1)) *
            plotWidth;

    const y =
      top +
      ((100 - confidence) / 100) *
        plotHeight;

    return { scan, confidence, x, y, index };
  });

  const linePoints = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const latest = points[points.length - 1];
  const previous =
    points.length > 1
      ? points[points.length - 2]
      : null;

  const change = previous
    ? latest.confidence - previous.confidence
    : 0;

  const highest = points.reduce(
    (best, point) =>
      point.confidence > best.confidence
        ? point
        : best,
    points[0]
  );

  const formatDate = (scan) => {
    if (!scan.created_at) {
      return `Scan ${
        scan.image_id ?? scan.id ?? "—"
      }`;
    }

    return new Date(
      scan.created_at
    ).toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
    });
  };

  return (
    <section className="confidence-trend">
      <div className="confidence-trend-header">
        <div>
          <span className="section-eyebrow">
            MODEL MONITORING
          </span>
          <h3>Confidence Trend</h3>
          <p>
            Model confidence across your saved skin scans.
          </p>
        </div>

        <div className="trend-badge">
          <span>AI</span>
          {scans.length} scan
          {scans.length === 1 ? "" : "s"}
        </div>
      </div>

      <div className="trend-summary">
        <div className="trend-stat">
          <span>Latest</span>
          <strong>
            {latest.confidence.toFixed(2)}%
          </strong>
          <small>
            {diseaseFor(
              latest.scan.prediction
            ).name}
          </small>
        </div>

        <div className="trend-stat">
          <span>Highest</span>
          <strong>
            {highest.confidence.toFixed(2)}%
          </strong>
          <small>
            {formatDate(highest.scan)}
          </small>
        </div>

        <div className="trend-stat">
          <span>Since Previous</span>
          <strong
            className={
              change > 0
                ? "trend-positive"
                : change < 0
                ? "trend-negative"
                : ""
            }
          >
            {previous
              ? `${change >= 0 ? "+" : ""}${change.toFixed(
                  2
                )}%`
              : "—"}
          </strong>
          <small>
            {previous
              ? "percentage points"
              : "First recorded scan"}
          </small>
        </div>
      </div>

      <div className="trend-chart-wrap">
        <svg
          className="confidence-chart"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="AI confidence trend over time"
        >
          {[100, 75, 50, 25, 0].map(
            (value) => {
              const y =
                top +
                ((100 - value) / 100) *
                  plotHeight;

              return (
                <g key={value}>
                  <line
                    x1={left}
                    y1={y}
                    x2={width - right}
                    y2={y}
                    className="chart-grid-line"
                  />
                  <text
                    x={left - 12}
                    y={y + 4}
                    textAnchor="end"
                    className="chart-axis-label"
                  >
                    {value}%
                  </text>
                </g>
              );
            }
          )}

          {points.length > 1 && (
            <polyline
              points={linePoints}
              fill="none"
              className="chart-line"
            />
          )}

          {points.map((point) => (
            <g key={`point-${point.index}`}>
              <title>
                {formatDate(point.scan)} ·{" "}
                {point.confidence.toFixed(2)}% ·{" "}
                {diseaseFor(
                  point.scan.prediction
                ).name}
              </title>

              <circle
                cx={point.x}
                cy={point.y}
                r="5.5"
                className="chart-point"
              />

              <text
                x={point.x}
                y={height - 23}
                textAnchor="middle"
                className="chart-x-label"
              >
                {formatDate(point.scan)}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="trend-note">
        <span>ⓘ</span>
        <p>
          This chart represents the AI model's confidence,
          not a medical severity score. Changes in confidence
          or prediction do not by themselves establish that
          a skin condition has improved or worsened.
        </p>
      </div>
    </section>
  );
}

function ScanTimeline({
  history,
  diseaseFor,
  confidenceFor,
  onView,
  onDelete,
}) {
  const timeline = [...history].sort((a, b) => {
    const aTime = a.created_at
      ? new Date(a.created_at).getTime()
      : 0;
    const bTime = b.created_at
      ? new Date(b.created_at).getTime()
      : 0;

    return bTime - aTime;
  });

  if (!timeline.length) return null;

  return (
    <div className="scan-timeline">
      <div className="scan-timeline-header">
        <div>
          <span className="section-eyebrow">
            LONGITUDINAL MONITORING
          </span>
          <h3>Scan Timeline</h3>
          <p>
            Follow your saved skin analyses in chronological order.
          </p>
        </div>

        <div className="timeline-count">
          <strong>{timeline.length}</strong>
          <span>
            scan{timeline.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div className="timeline-track">
        {timeline.map((scan, index) => {
          const imageId =
            scan.image_id ??
            scan.id ??
            index + 1;

          const disease = diseaseFor(scan.prediction);
          const confidence = confidenceFor(scan);
          const date = scan.created_at
            ? new Date(scan.created_at)
            : null;
          const isLatest = index === 0;

          return (
            <article
              key={`timeline-${imageId}`}
              className={
                isLatest
                  ? "timeline-item latest"
                  : "timeline-item"
              }
            >
              <div className="timeline-marker">
                <span />
              </div>

              <div className="timeline-card">
                <div className="timeline-card-top">
                  <div>
                    <span className="timeline-date">
                      {date
                        ? date.toLocaleString()
                        : "Date unavailable"}
                    </span>

                    <div className="timeline-title-row">
                      <h4>{disease.name}</h4>

                      {isLatest && (
                        <span className="timeline-latest">
                          LATEST
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="timeline-id">
                    #{imageId}
                  </span>
                </div>

                <div className="timeline-metrics">
                  <div>
                    <span>Prediction</span>
                    <strong>
                      {scan.prediction || "Unknown"}
                    </strong>
                  </div>

                  <div>
                    <span>Confidence</span>
                    <strong>
                      {confidence.toFixed(2)}%
                    </strong>
                  </div>

                  <div className="timeline-confidence">
                    <span
                      style={{
                        width: `${Math.min(
                          Math.max(confidence, 0),
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="timeline-actions">
                  <button
                    className="small-outline"
                    type="button"
                    onClick={() => onView(scan)}
                  >
                    View Details
                  </button>

                  <button
                    className="small-danger"
                    type="button"
                    onClick={() => onDelete(scan)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="timeline-note">
        <span>ⓘ</span>
        <p>
          The timeline shows stored AI predictions over time.
          A change in prediction or confidence does not by
          itself establish that a skin condition has improved
          or worsened. Use scan comparison for visual
          monitoring and consult a qualified professional for
          medical decisions.
        </p>
      </div>
    </div>
  );
}

function ComparisonScanPreview({ scan, label }) {
  if (!scan) return null;

  const imageId = scan.image_id ?? scan.id;
  const disease = {
    name: comparisonConditionName(scan.prediction),
  };
  const confidence = comparisonConfidenceFor(scan);

  return (
    <div className="comparison-scan-preview">
      <div className="comparison-preview-top">
        <span>{label}</span>
        <strong>#{imageId ?? "—"}</strong>
      </div>

      <div className="comparison-preview-name">
        {disease.name}
      </div>

      <div className="comparison-preview-meta">
        <span>Confidence</span>
        <strong>{confidence.toFixed(2)}%</strong>
      </div>

      {scan.created_at && (
        <div className="comparison-preview-date">
          {new Date(scan.created_at).toLocaleString()}
        </div>
      )}
    </div>
  );
}

function ComparisonResult({
  result,
  previousScan,
  currentScan,
  comparisonImageUrl,
}) {
  const previous = result?.previous_scan || previousScan || {};
  const current = result?.current_scan || currentScan || {};

  const previousConfidence = Number(
    previous.confidence ?? previous.confidence_percentage ?? 0
  );

  const currentConfidence = Number(
    current.confidence ?? current.confidence_percentage ?? 0
  );

  const similarity = Number(result?.similarity_score);
  const changeScore = Number(result?.change_score);
  const changedPixels = Number(result?.changed_pixel_percentage);

  const confidenceDelta =
    Number.isFinite(previousConfidence) &&
    Number.isFinite(currentConfidence)
      ? currentConfidence - previousConfidence
      : null;

  const predictionChanged =
    String(previous.prediction || "").trim().toLowerCase() !==
    String(current.prediction || "").trim().toLowerCase();

  const changeDetected = Boolean(result?.change_detected);
  const changeLevel = result?.change_level || "Not available";
  const level = String(changeLevel).toLowerCase();

  const levelClass =
    level === "minimal"
      ? "monitor-level minimal"
      : level === "mild"
        ? "monitor-level mild"
        : level === "elevated"
          ? "monitor-level elevated"
          : "monitor-level";

  const previousId =
    previous.image_id ??
    previous.id ??
    previousScan?.image_id ??
    previousScan?.id ??
    "—";

  const currentId =
    current.image_id ??
    current.id ??
    currentScan?.image_id ??
    currentScan?.id ??
    "—";

  const previousDate =
    previous.created_at ?? previousScan?.created_at;

  const currentDate =
    current.created_at ?? currentScan?.created_at;

  return (
    <div className="comparison-result">

      {/* RESULT HEADER */}

      <div className="comparison-result-header">
        <div>
          <span className="section-eyebrow">
            COMPARISON COMPLETE
          </span>

          <h3>
            Skin change report
          </h3>

          <p>
            Visual monitoring between your selected scans.
          </p>
        </div>

        <div className="comparison-result-icon">
          ✓
        </div>
      </div>


      {/* STATUS */}

      <div className="monitor-status">
        <div className="monitor-status-icon">
          ✦
        </div>

        <div>
          <span>
            VISUAL MONITORING STATUS
          </span>

          <strong>
            {changeDetected
              ? "Visual change detected"
              : "No significant visual change detected"}
          </strong>
        </div>

        <div className={levelClass}>
          {changeLevel}
        </div>
      </div>


      {/* SCAN COMPARISON */}

      <div className="comparison-scan-visual-grid">

        <div className="comparison-scan-visual-card previous">

          <div className="comparison-scan-visual-top">
            <span className="comparison-scan-label">
              PREVIOUS SCAN
            </span>

            <strong>
              #{previousId}
            </strong>
          </div>

          <div className="comparison-scan-visual-body">

            <div className="comparison-scan-icon previous-icon">
              ◌
            </div>

            <div>
              <span className="comparison-scan-condition">
                {comparisonConditionName(
                  previous.prediction
                )}
              </span>

              <span className="comparison-scan-date">
                {previousDate
                  ? new Date(previousDate).toLocaleString()
                  : "Date unavailable"}
              </span>
            </div>

          </div>

          <div className="comparison-scan-confidence">
            <span>
              Model confidence
            </span>

            <strong>
              {Number.isFinite(previousConfidence)
                ? `${previousConfidence.toFixed(2)}%`
                : "—"}
            </strong>
          </div>

        </div>


        <div className="comparison-change-arrow">
          <span>
            CHANGE
          </span>

          <strong>
            →
          </strong>
        </div>


        <div className="comparison-scan-visual-card current">

          <div className="comparison-scan-visual-top">
            <span className="comparison-scan-label current-label">
              CURRENT SCAN
            </span>

            <strong>
              #{currentId}
            </strong>
          </div>

          <div className="comparison-scan-visual-body">

            <div className="comparison-scan-icon current-icon">
              ◉
            </div>

            <div>
              <span className="comparison-scan-condition">
                {comparisonConditionName(
                  current.prediction
                )}
              </span>

              <span className="comparison-scan-date">
                {currentDate
                  ? new Date(currentDate).toLocaleString()
                  : "Date unavailable"}
              </span>
            </div>

          </div>

          <div className="comparison-scan-confidence">
            <span>
              Model confidence
            </span>

            <strong>
              {Number.isFinite(currentConfidence)
                ? `${currentConfidence.toFixed(2)}%`
                : "—"}
            </strong>
          </div>

        </div>

      </div>


      {/* METRICS */}

      <div className="comparison-metrics">

        <div className="comparison-metric highlight">
          <span>
            SIMILARITY
          </span>

          <strong>
            {Number.isFinite(similarity)
              ? `${similarity.toFixed(2)}%`
              : "—"}
          </strong>
        </div>

        <div className="comparison-metric">
          <span>
            VISUAL CHANGE
          </span>

          <strong>
            {Number.isFinite(changeScore)
              ? `${changeScore.toFixed(2)}%`
              : "—"}
          </strong>
        </div>

        <div className="comparison-metric">
          <span>
            CHANGED PIXELS
          </span>

          <strong>
            {Number.isFinite(changedPixels)
              ? `${changedPixels.toFixed(2)}%`
              : "—"}
          </strong>
        </div>

      </div>


      {/* INSIGHT */}

      <div className="monitor-insight">

        <div className="monitor-insight-icon">
          i
        </div>

        <div>
          <strong>
            {predictionChanged
              ? "The AI prediction changed between these scans."
              : "The AI prediction remained the same between these scans."}
          </strong>

          <p>
            {confidenceDelta !== null
              ? `Model confidence changed by ${
                  confidenceDelta >= 0 ? "+" : ""
                }${confidenceDelta.toFixed(
                  2
                )} percentage points.`
              : "Confidence change is unavailable."}
          </p>
        </div>

      </div>


      {/* DIFFERENCE VISUALIZATION */}

      <div className="comparison-visual-section">

        <div className="comparison-visual-heading enhanced">

          <div>
            <span className="label-caps">
              IMAGE DIFFERENCE VISUALIZATION
            </span>

            <h4>
              Where the scans differ
            </h4>

            <p>
              The visualization highlights pixel-level
              differences between the selected scans.
            </p>
          </div>

          <span className="comparison-ai-badge">
            ✦ AI-ASSISTED
          </span>

        </div>


        <div className="comparison-visual-frame enhanced-frame">

          {comparisonImageUrl ? (
            <img
              src={comparisonImageUrl}
              alt="Visual difference between the selected skin scans"
            />
          ) : (
            <div className="comparison-visual-empty">

              <div className="comparison-empty-image-icon">
                ◈
              </div>

              <strong>
                Difference visualization unavailable
              </strong>

              <span>
                The comparison result was generated,
                but no visualization image was returned.
              </span>

            </div>
          )}

        </div>


        <div className="difference-legend">

          <div>
            <span className="legend-dot legend-low" />
            Low visual difference
          </div>

          <div>
            <span className="legend-dot legend-high" />
            Higher visual difference
          </div>

        </div>

      </div>


      {/* INTERPRETATION */}

      <div className="monitoring-explanation">

        <div className="monitoring-explanation-icon">
          i
        </div>

        <div>

          <strong>
            How to interpret this comparison
          </strong>

          <p>
            The comparison measures visual differences
            between two uploaded images. A higher visual
            difference does not automatically mean that
            a skin condition has worsened. Lighting,
            camera distance, angle, focus and framing
            can also affect the result.
          </p>

        </div>

      </div>


      {/* CONSISTENCY NOTE */}

      <div className="comparison-timeline-note">
        <span>●</span>

        <p>
          Keep future images consistent. Similar lighting,
          distance, angle and framing make longitudinal
          comparisons more useful.
        </p>
      </div>


      {/* DISCLAIMER */}

      <div className="medical-banner comparison-disclaimer">

        <span>
          ⓘ
        </span>

        <p>
          <strong>
            Medical disclaimer:
          </strong>{" "}
          This comparison only measures visual differences
          between uploaded images. It does not establish
          whether a lesion is benign, malignant, improving,
          or worsening. Consult a qualified medical
          professional for diagnosis and treatment decisions.
        </p>

      </div>

    </div>
  );
}

function PanelHeading({
  eyebrow,
  title,
  subtitle,
  noMargin = false,
}) {
  return (
    <div
      className={
        noMargin
          ? "panel-heading no-margin"
          : "panel-heading"
      }
    >
      <span className="section-eyebrow">
        {eyebrow}
      </span>

      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  meta,
  wide = false,
}) {
  return (
    <div
      className={
        wide
          ? "stat-card stat-card-wide"
          : "stat-card"
      }
    >
      <div className="stat-icon">
        {icon}
      </div>

      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{meta}</small>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

// ============================================================
// CSS
// ============================================================

const css = `
:root {
  --bg: #040911;
  --panel: rgba(11, 20, 34, 0.84);
  --panel-2: rgba(14, 26, 44, 0.72);
  --border: rgba(133, 184, 220, 0.12);
  --text: #edf7ff;
  --muted: #8195a6;
  --muted-2: #53697a;
  --cyan: #48dff1;
  --teal: #27e0b0;
  --violet: #8d79ff;
  --rose: #ff6f9a;
  --shadow: 0 25px 80px rgba(0,0,0,0.32);
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}

button,
input,
textarea,
select {
  font: inherit;
}

button,
a {
  -webkit-tap-highlight-color: transparent;
}

a {
  color: inherit;
  text-decoration: none;
}

/* =========================
   LOGO
========================= */

.medai-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.logo-symbol {
  width: 42px;
  height: 42px;
  position: relative;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 30% 20%, rgba(72,223,241,.28), transparent 42%),
    linear-gradient(145deg, #0e3442, #0a1527);
  border: 1px solid rgba(72,223,241,.24);
  box-shadow:
    inset 0 0 20px rgba(72,223,241,.08),
    0 10px 28px rgba(72,223,241,.08);
  overflow: hidden;
}

.logo-symbol::after {
  content: "";
  position: absolute;
  inset: 6px;
  border: 1px solid rgba(39,224,176,.18);
  border-radius: 10px;
}

.logo-m {
  position: relative;
  z-index: 3;
  font-weight: 900;
  font-size: 19px;
  letter-spacing: -2px;
  background: linear-gradient(135deg, #9bffff, #27e0b0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo-cross {
  position: absolute;
  z-index: 4;
  right: 5px;
  bottom: 4px;
  color: #8d79ff;
  font-size: 11px;
  font-weight: 900;
}

.logo-node {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #48dff1;
  box-shadow: 0 0 10px #48dff1;
  z-index: 4;
}

.node-one { top: 7px; left: 8px; }
.node-two { top: 11px; right: 8px; background:#27e0b0; box-shadow:0 0 10px #27e0b0; }
.node-three { bottom: 8px; left: 10px; background:#8d79ff; box-shadow:0 0 10px #8d79ff; }

.medai-logo-large {
  gap: 14px;
}

.medai-logo-large .logo-symbol {
  width: 58px;
  height: 58px;
  border-radius: 18px;
}

.medai-logo-large .logo-m {
  font-size: 26px;
}

.logo-word {
  display: flex;
  flex-direction: column;
}

.logo-word strong {
  font-size: 22px;
  letter-spacing: -0.6px;
}

.logo-word span {
  margin-top: 2px;
  color: #668295;
  font-size: 9px;
  letter-spacing: 1.3px;
}

/* =========================
   AUTH
========================= */

.auth-shell {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 28px;
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 20% 10%, rgba(39,224,176,.13), transparent 28%),
    radial-gradient(circle at 85% 85%, rgba(141,121,255,.15), transparent 30%),
    #040911;
}

.auth-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  pointer-events: none;
}

.auth-orb-one {
  width: 340px;
  height: 340px;
  background: rgba(72,223,241,.10);
  top: -160px;
  left: -100px;
}

.auth-orb-two {
  width: 420px;
  height: 420px;
  background: rgba(141,121,255,.10);
  right: -160px;
  bottom: -180px;
}

.auth-card {
  position: relative;
  z-index: 2;
  width: min(100%, 480px);
  padding: 34px;
  border-radius: 26px;
  border: 1px solid rgba(112,166,205,.15);
  background: linear-gradient(145deg, rgba(14,27,46,.90), rgba(6,14,26,.90));
  box-shadow: var(--shadow);
  backdrop-filter: blur(22px);
}

.auth-copy {
  margin-top: 24px;
  margin-bottom: 24px;
}

.auth-copy h1 {
  margin: 8px 0;
  font-size: 34px;
  letter-spacing: -1.2px;
}

.auth-copy p {
  margin: 0;
  color: var(--muted);
  line-height: 1.7;
}

.eyebrow,
.section-eyebrow,
.label-caps {
  color: #55d9dd;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field label {
  color: #9fb4c4;
  font-size: 12px;
}

.field input,
.field textarea,
.field select,
.chat-form input {
  width: 100%;
  padding: 13px 14px;
  border-radius: 11px;
  border: 1px solid rgba(131,173,200,.15);
  background: rgba(4,13,24,.78);
  color: #edf7ff;
  outline: none;
  transition: .2s ease;
}

.field input:focus,
.field textarea:focus,
.field select:focus,
.chat-form input:focus {
  border-color: rgba(72,223,241,.45);
  box-shadow: 0 0 0 3px rgba(72,223,241,.07);
}

.field textarea {
  resize: vertical;
}

.full {
  width: 100%;
  justify-content: center;
}

.gradient-button,
.outline-button,
.ghost-button,
.small-outline,
.small-danger,
.text-button,
.icon-button,
.disabled-button {
  border: 0;
  cursor: pointer;
  transition:
    transform .2s ease,
    box-shadow .2s ease,
    background .2s ease,
    border-color .2s ease;
}

.gradient-button {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  justify-content: center;
  padding: 12px 18px;
  border-radius: 11px;
  color: #031018;
  font-weight: 800;
  background: linear-gradient(135deg, #27e0b0, #48dff1);
  box-shadow: 0 12px 35px rgba(39,224,176,.10);
}

.gradient-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 38px rgba(39,224,176,.16);
}

.outline-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 11px 17px;
  border-radius: 11px;
  color: #b9d1df;
  background: rgba(6,17,30,.65);
  border: 1px solid rgba(128,174,205,.18);
}

.outline-button:hover {
  border-color: rgba(72,223,241,.38);
  color: #eefdff;
}

.ghost-button {
  padding: 9px 13px;
  border-radius: 10px;
  color: #a8becc;
  background: rgba(5,15,26,.55);
  border: 1px solid rgba(116,160,190,.14);
}

.ghost-button:hover {
  color: #effbff;
  border-color: rgba(72,223,241,.27);
}

.text-button {
  background: transparent;
  color: #8499aa;
  padding: 7px;
}

.text-button.accent {
  color: #4ae1c8;
  font-weight: 700;
}

.text-button:hover {
  color: #8ef8e5;
}

.auth-switch {
  display: flex;
  justify-content: center;
  gap: 7px;
  color: #667e8f;
  font-size: 13px;
  margin-top: 4px;
}

.auth-message,
.success-message,
.error-message,
.location-note {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.6;
}

.auth-message,
.success-message,
.location-note {
  background: rgba(39,224,176,.06);
  border: 1px solid rgba(39,224,176,.11);
  color: #73e4c8;
}

.error-message {
  background: rgba(255,111,154,.06);
  border: 1px solid rgba(255,111,154,.12);
  color: #ff9fb9;
}

.auth-footnote {
  margin-top: 22px;
  color: #4e6576;
  text-align: center;
  font-size: 10px;
  line-height: 1.6;
}

/* =========================
   APP SHELL
========================= */

.app-shell {
  min-height: 100vh;
  background:
    radial-gradient(circle at 10% 0%, rgba(72,223,241,.06), transparent 25%),
    radial-gradient(circle at 95% 30%, rgba(141,121,255,.06), transparent 25%),
    linear-gradient(180deg, #040911 0%, #06101a 50%, #040911 100%);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  height: 76px;
  padding: 0 5vw;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-bottom: 1px solid rgba(126,168,197,.09);
  background: rgba(4,10,18,.72);
  backdrop-filter: blur(18px);
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 220px;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-copy strong {
  font-size: 17px;
}

.brand-copy span {
  color: #60788a;
  font-size: 9px;
  letter-spacing: 1.2px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-links a {
  color: #708999;
  font-size: 12px;
  transition: .2s ease;
}

.nav-links a:hover {
  color: #e9f9ff;
}

.page-container {
  width: min(1180px, 90%);
  margin: 0 auto;
  padding: 48px 0 30px;
}

/* =========================
   HERO
========================= */

.hero-section {
  display: grid;
  grid-template-columns: 1.25fr .75fr;
  gap: 40px;
  align-items: center;
  min-height: 415px;
  padding: 40px 0 36px;
}

.hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #78e9d0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid rgba(39,224,176,.16);
  background: rgba(39,224,176,.05);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 12px #27e0b0;
}

.hero-content h1 {
  font-size: clamp(42px, 6vw, 72px);
  line-height: .98;
  letter-spacing: -3.2px;
  margin: 18px 0;
  max-width: 760px;
}

.hero-content h1 span {
  background: linear-gradient(90deg, #42dfff, #27e0b0 56%, #9d86ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-content p {
  max-width: 650px;
  color: #7e94a4;
  font-size: 15px;
  line-height: 1.8;
}

.hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 24px;
  flex-wrap: wrap;
}

.hero-visual {
  min-height: 390px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-glow {
  position: absolute;
  width: 240px;
  height: 240px;
  border-radius: 50%;
  background:
    radial-gradient(circle, rgba(72,223,241,.15), rgba(141,121,255,.06), transparent 70%);
  filter: blur(20px);
}

.hero-orbit {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(72,223,241,.11);
}

.orbit-one {
  width: 330px;
  height: 330px;
}

.orbit-two {
  width: 240px;
  height: 240px;
  border-color: rgba(141,121,255,.15);
}

.hero-logo-card {
  position: relative;
  z-index: 2;
  width: 230px;
  padding: 26px;
  border-radius: 28px;
  border: 1px solid rgba(114,172,209,.15);
  background:
    linear-gradient(145deg, rgba(16,31,51,.88), rgba(5,14,26,.88));
  box-shadow: 0 30px 90px rgba(0,0,0,.38);
}

.hero-logo-card .medai-logo {
  align-items: flex-start;
}

.hero-logo-text {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hero-logo-text span {
  color: #55d9dd;
  font-size: 9px;
  letter-spacing: 1.4px;
  font-weight: 800;
}

.hero-logo-text strong {
  font-size: 15px;
}

.floating-chip {
  position: absolute;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 999px;
  background: rgba(7,16,28,.82);
  border: 1px solid rgba(122,174,205,.13);
  color: #a8bdcb;
  font-size: 10px;
  box-shadow: 0 12px 40px rgba(0,0,0,.24);
  backdrop-filter: blur(12px);
}

.chip-icon {
  color: #52dce8;
}

.chip-one { top: 18px; right: 2px; }
.chip-two { bottom: 80px; left: -15px; }
.chip-three { bottom: 18px; right: 24px; }

/* =========================
   SUMMARY
========================= */

.summary-grid {
  display: grid;
  grid-template-columns: .9fr 1.4fr .9fr;
  gap: 13px;
  margin-bottom: 28px;
}

.stat-card {
  min-height: 112px;
  padding: 18px;
  border-radius: 18px;
  border: 1px solid rgba(124,170,199,.10);
  background:
    linear-gradient(145deg, rgba(12,24,40,.78), rgba(7,16,28,.74));
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.stat-card-wide {
  background:
    linear-gradient(145deg, rgba(12,35,43,.82), rgba(7,22,31,.82));
  border-color: rgba(39,224,176,.10);
}

.stat-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(72,223,241,.06);
  color: #54dfea;
  border: 1px solid rgba(72,223,241,.10);
}

.stat-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-copy span {
  color: #627a8b;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-copy strong {
  font-size: 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-copy small {
  color: #607888;
  font-size: 10px;
}

/* =========================
   SECTIONS
========================= */

.panel-section,
.report-panel,
.details-panel,
.assistant-panel {
  margin-bottom: 24px;
  padding: 28px;
  border-radius: 22px;
  border: 1px solid rgba(120,164,195,.10);
  background:
    linear-gradient(145deg, rgba(11,23,39,.82), rgba(7,15,26,.82));
  box-shadow: 0 20px 60px rgba(0,0,0,.14);
}

.panel-heading {
  margin-bottom: 22px;
}

.panel-heading.no-margin {
  margin-bottom: 0;
}

.panel-heading h2,
.report-header h2,
.locator-content h2,
.assistant-header h2 {
  margin: 6px 0;
  font-size: 25px;
  letter-spacing: -.8px;
}

.panel-heading p,
.report-header p,
.assistant-subtitle,
.locator-content p {
  margin: 0;
  color: #73899a;
  font-size: 13px;
  line-height: 1.7;
}

.section-heading-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 22px;
}

/* =========================
   SCAN
========================= */

.scan-layout {
  display: grid;
  grid-template-columns: 1.5fr .75fr;
  gap: 16px;
}

.upload-panel {
  padding: 18px;
  border-radius: 18px;
  background: rgba(5,15,27,.48);
  border: 1px dashed rgba(72,223,241,.18);
}

.dropzone {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.drop-icon {
  width: 66px;
  height: 66px;
  border-radius: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #50dce8;
  background: rgba(72,223,241,.06);
  border: 1px solid rgba(72,223,241,.10);
  font-size: 30px;
  margin-bottom: 16px;
}

.dropzone h3 {
  margin: 0 0 5px;
  font-size: 18px;
}

.dropzone p {
  margin: 0;
  color: #6f8798;
  font-size: 13px;
}

.dropzone span {
  margin-top: 12px;
  color: #4c6373;
  font-size: 10px;
}

.preview-frame {
  position: relative;
  min-height: 300px;
  border-radius: 15px;
  overflow: hidden;
  background: #03090f;
}

.preview-frame img {
  display: block;
  width: 100%;
  height: 300px;
  object-fit: contain;
}

.preview-badge {
  position: absolute;
  left: 12px;
  bottom: 12px;
  padding: 7px 9px;
  border-radius: 8px;
  background: rgba(4,12,22,.78);
  border: 1px solid rgba(39,224,176,.16);
  color: #7ce7ce;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.upload-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
}

.upload-label {
  cursor: pointer;
}

.file-pill {
  width: fit-content;
  max-width: 100%;
  margin: 14px auto 0;
  padding: 8px 11px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #7f95a4;
  font-size: 11px;
  background: rgba(72,223,241,.04);
  border: 1px solid rgba(72,223,241,.08);
  border-radius: 999px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-pill > span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 10px #27e0b0;
}

.scan-side-card {
  padding: 24px;
  border-radius: 18px;
  background:
    radial-gradient(circle at top right, rgba(141,121,255,.10), transparent 40%),
    rgba(9,20,35,.68);
  border: 1px solid rgba(141,121,255,.10);
}

.mini-card-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(141,121,255,.10);
  color: #a996ff;
  margin-bottom: 16px;
}

.scan-side-card h3 {
  font-size: 20px;
  margin: 0 0 8px;
}

.scan-side-card p {
  color: #6f8494;
  font-size: 12px;
  line-height: 1.7;
}

.mini-list {
  display: grid;
  gap: 9px;
  margin-top: 20px;
}

.mini-list div {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #90a6b4;
  font-size: 11px;
}

.mini-list span {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  color: #8be9da;
  background: rgba(39,224,176,.07);
  border: 1px solid rgba(39,224,176,.10);
  font-size: 8px;
}

/* =========================
   REPORT
========================= */

.report-panel {
  background:
    radial-gradient(circle at 100% 0%, rgba(39,224,176,.08), transparent 30%),
    radial-gradient(circle at 0% 100%, rgba(72,223,241,.06), transparent 30%),
    linear-gradient(145deg, rgba(10,33,40,.92), rgba(7,19,30,.92));
  border-color: rgba(39,224,176,.14);
}

.report-header {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: flex-start;
  padding-bottom: 22px;
  border-bottom: 1px solid rgba(112,164,192,.09);
}

.success-mark {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #76efd1;
  background: rgba(39,224,176,.08);
  border: 1px solid rgba(39,224,176,.13);
}

.report-main {
  display: grid;
  grid-template-columns: 1.35fr .8fr;
  gap: 15px;
  margin-top: 20px;
}

.diagnosis-block,
.confidence-panel {
  padding: 22px;
  border-radius: 17px;
  background: rgba(4,15,26,.45);
  border: 1px solid rgba(118,167,195,.08);
}

.diagnosis-block h3 {
  margin: 8px 0 10px;
  font-size: 31px;
  letter-spacing: -1px;
}

.code-tag {
  display: inline-flex;
  padding: 6px 9px;
  border-radius: 8px;
  color: #6edce7;
  background: rgba(72,223,241,.06);
  font-size: 10px;
  font-weight: 700;
}

.diagnosis-copy {
  color: #708897;
  font-size: 13px;
  line-height: 1.75;
  margin-bottom: 0;
}

.confidence-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.confidence-ring {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.confidence-inner {
  width: 116px;
  height: 116px;
  border-radius: 50%;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
  background: #081523;
  box-shadow: inset 0 0 30px rgba(72,223,241,.06);
}

.confidence-inner strong {
  font-size: 30px;
  line-height: 116px;
}

.confidence-inner span {
  color: #6b8494;
  font-size: 12px;
}

.confidence-level {
  color: #9aeadd;
  font-size: 13px;
  margin-top: 6px;
}

.confidence-panel p {
  color: #657b8b;
  font-size: 10px;
  line-height: 1.6;
  max-width: 240px;
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-top: 15px;
}

.report-info-card {
  display: flex;
  gap: 13px;
  padding: 19px;
  border-radius: 15px;
  background: rgba(5,17,28,.45);
  border: 1px solid rgba(120,168,196,.08);
}

.report-icon {
  width: 31px;
  height: 31px;
  min-width: 31px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(72,223,241,.08);
  color: #60dfec;
  font-weight: 800;
}

.report-icon.violet {
  background: rgba(141,121,255,.09);
  color: #a997ff;
}

.report-info-card p {
  margin: 8px 0 0;
  color: #778e9d;
  font-size: 12px;
  line-height: 1.7;
}

.report-meta {
  margin-top: 15px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.report-meta > div {
  min-width: 0;
  padding: 14px;
  border-radius: 12px;
  background: rgba(4,14,24,.38);
  border: 1px solid rgba(120,168,196,.07);
}

.report-meta span {
  display: block;
  color: #536a79;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 6px;
}

.report-meta strong {
  display: block;
  min-width: 0;
  font-size: 12px;
  color: #c7d8e2;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.report-meta .result-filename {
  line-height: 1.45;
  max-height: calc(1.45em * 2);
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  text-overflow: ellipsis;
}

.medical-banner {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-top: 15px;
  padding: 14px;
  border-radius: 11px;
  background: rgba(255,183,90,.05);
  border: 1px solid rgba(255,183,90,.09);
}

.medical-banner span {
  color: #f0c47f;
}

.medical-banner p {
  margin: 0;
  color: #9c8e76;
  font-size: 11px;
  line-height: 1.6;
}

/* =========================
   HISTORY
========================= */

.history-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.history-card {
  padding: 18px;
  border-radius: 16px;
  background: rgba(6,16,28,.56);
  border: 1px solid rgba(116,162,191,.08);
}

.history-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.history-number {
  color: #44d6be;
  font-size: 10px;
  font-weight: 900;
}

.history-code {
  padding: 5px 8px;
  border-radius: 7px;
  color: #668396;
  background: rgba(111,149,175,.06);
  font-size: 9px;
  text-transform: uppercase;
}

.history-card h3 {
  margin: 12px 0 14px;
  font-size: 17px;
}

.history-confidence > div:first-child {
  display: flex;
  justify-content: space-between;
  color: #637a89;
  font-size: 10px;
  margin-bottom: 8px;
}

.history-confidence strong {
  color: #9bded5;
}

.bar {
  height: 6px;
  border-radius: 999px;
  background: rgba(255,255,255,.06);
  overflow: hidden;
}

.bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #27e0b0, #48dff1);
  border-radius: inherit;
}

.history-date {
  margin: 11px 0 0;
  color: #506676;
  font-size: 9px;
}

.history-actions {
  display: flex;
  gap: 7px;
  margin-top: 14px;
}

.small-outline,
.small-danger {
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 700;
}

.small-outline {
  color: #6bcfea;
  background: rgba(72,223,241,.04);
  border: 1px solid rgba(72,223,241,.12);
}

.small-danger {
  color: #ef91a8;
  background: rgba(255,111,154,.04);
  border: 1px solid rgba(255,111,154,.11);
}

.empty-panel {
  min-height: 280px;
  padding: 50px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #607887;
  border: 1px dashed rgba(120,166,193,.10);
  border-radius: 16px;
  background: rgba(3,11,19,.26);
}

.empty-symbol {
  width: 58px;
  height: 58px;
  border-radius: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #60d5de;
  background: rgba(72,223,241,.05);
  border: 1px solid rgba(72,223,241,.08);
  font-size: 28px;
  margin-bottom: 13px;
}

.empty-panel h3 {
  color: #d9ebf4;
  margin: 0 0 6px;
}

.empty-panel p {
  max-width: 340px;
  margin: 0 0 17px;
  font-size: 12px;
}


/* =========================
   CONFIDENCE TREND
========================= */

.confidence-trend {
  margin-top: 26px;
  padding: 26px;
  border-radius: 22px;
  border: 1px solid rgba(72,223,241,.10);
  background:
    radial-gradient(circle at 92% 0%, rgba(141,121,255,.07), transparent 30%),
    rgba(5,14,25,.62);
}

.confidence-trend-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 20px;
}

.confidence-trend-header h3 {
  margin: 6px 0;
  font-size: 23px;
  letter-spacing: -.5px;
}

.confidence-trend-header p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}

.trend-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 11px;
  border-radius: 999px;
  color: #b8d9e4;
  background: rgba(72,223,241,.045);
  border: 1px solid rgba(72,223,241,.11);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .7px;
  text-transform: uppercase;
  white-space: nowrap;
}

.trend-badge span {
  color: var(--cyan);
}

.trend-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}

.trend-stat {
  min-width: 0;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(120,168,196,.08);
  background: rgba(3,11,20,.48);
}

.trend-stat span {
  display: block;
  color: #526b7b;
  font-size: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.trend-stat strong {
  display: block;
  margin-top: 5px;
  color: #d8e9f1;
  font-size: 18px;
}

.trend-stat small {
  display: block;
  margin-top: 4px;
  color: #637b8c;
  font-size: 9px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.trend-positive { color: #62e1c0 !important; }
.trend-negative { color: #ff9db8 !important; }

.trend-chart-wrap {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: 16px;
  border: 1px solid rgba(120,168,196,.07);
  background: linear-gradient(180deg, rgba(4,14,25,.68), rgba(2,8,15,.58));
}

.confidence-chart {
  display: block;
  width: 100%;
  min-width: 540px;
  height: auto;
}

.chart-grid-line {
  stroke: rgba(120,168,196,.09);
  stroke-width: 1;
}

.chart-axis-label {
  fill: #506879;
  font-size: 10px;
}

.chart-x-label {
  fill: #5c7586;
  font-size: 9px;
}

.chart-line {
  stroke: #48dff1;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 0 7px rgba(72,223,241,.18));
}

.chart-point {
  fill: #27e0b0;
  stroke: #07141f;
  stroke-width: 3;
}

.trend-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 15px;
  padding-top: 14px;
  border-top: 1px solid rgba(120,168,196,.07);
}

.trend-note > span {
  color: #6b8292;
  font-size: 13px;
}

.trend-note p {
  margin: 0;
  color: #637b8b;
  font-size: 10px;
  line-height: 1.65;
}

/* =========================
   SCAN TIMELINE
========================= */

.scan-timeline {
  margin-top: 26px;
  padding: 26px;
  border-radius: 22px;
  border: 1px solid rgba(72,223,241,.10);
  background:
    radial-gradient(
      circle at 8% 0%,
      rgba(72,223,241,.06),
      transparent 28%
    ),
    rgba(5,14,25,.62);
}

.scan-timeline-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 24px;
}

.scan-timeline-header h3 {
  margin: 6px 0;
  font-size: 23px;
  letter-spacing: -.5px;
}

.scan-timeline-header p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}

.timeline-count {
  min-width: 74px;
  padding: 10px 13px;
  border-radius: 14px;
  border: 1px solid rgba(39,224,176,.14);
  background: rgba(39,224,176,.05);
  text-align: center;
}

.timeline-count strong {
  display: block;
  color: var(--teal);
  font-size: 20px;
}

.timeline-count span {
  color: #668295;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.timeline-track {
  position: relative;
  display: flex;
  flex-direction: column;
}

.timeline-track::before {
  content: "";
  position: absolute;
  left: 9px;
  top: 10px;
  bottom: 10px;
  width: 1px;
  background: linear-gradient(
    180deg,
    rgba(39,224,176,.38),
    rgba(72,223,241,.08)
  );
}

.timeline-item {
  position: relative;
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  gap: 16px;
  padding-bottom: 18px;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-marker {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  padding-top: 13px;
}

.timeline-marker span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #0a1928;
  border: 2px solid #356273;
  box-shadow: 0 0 0 5px rgba(53,98,115,.06);
}

.timeline-item.latest .timeline-marker span {
  background: var(--teal);
  border-color: var(--teal);
  box-shadow:
    0 0 0 5px rgba(39,224,176,.08),
    0 0 16px rgba(39,224,176,.22);
}

.timeline-card {
  min-width: 0;
  padding: 17px 18px;
  border-radius: 16px;
  border: 1px solid rgba(120,168,196,.09);
  background: rgba(3,11,20,.54);
  transition:
    border-color .2s ease,
    transform .2s ease;
}

.timeline-item.latest .timeline-card {
  border-color: rgba(39,224,176,.15);
  background: linear-gradient(
    135deg,
    rgba(39,224,176,.045),
    rgba(3,11,20,.58)
  );
}

.timeline-card:hover {
  transform: translateY(-1px);
  border-color: rgba(72,223,241,.20);
}

.timeline-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.timeline-date {
  display: block;
  color: #5f7788;
  font-size: 10px;
  line-height: 1.4;
}

.timeline-title-row {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 5px;
  flex-wrap: wrap;
}

.timeline-title-row h4 {
  margin: 0;
  color: #e7f4fb;
  font-size: 15px;
}

.timeline-latest {
  padding: 4px 7px;
  border-radius: 999px;
  color: #7ce5ca;
  background: rgba(39,224,176,.07);
  border: 1px solid rgba(39,224,176,.13);
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 1px;
}

.timeline-id {
  flex: 0 0 auto;
  color: #607889;
  font-size: 10px;
}

.timeline-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr minmax(120px, 1.4fr);
  gap: 14px;
  align-items: end;
  margin-top: 15px;
}

.timeline-metrics > div:not(.timeline-confidence) {
  min-width: 0;
}

.timeline-metrics > div > span:first-child {
  display: block;
  margin-bottom: 5px;
  color: #50697a;
  font-size: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.timeline-metrics strong {
  color: #bcd0dc;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.timeline-confidence {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255,255,255,.06);
}

.timeline-confidence > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(
    90deg,
    #27e0b0,
    #48dff1
  );
}

.timeline-actions {
  display: flex;
  gap: 8px;
  margin-top: 15px;
}

.timeline-note {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(120,168,196,.07);
}

.timeline-note > span {
  color: #668295;
  font-size: 13px;
}

.timeline-note p {
  margin: 0;
  color: #637a8b;
  font-size: 10px;
  line-height: 1.65;
}

/* =========================
   SKIN MONITORING / COMPARISON
========================= */

.comparison-section {
  position: relative;
}

.comparison-selector-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 48px minmax(0, 1fr);
  align-items: stretch;
  gap: 12px;
}

.comparison-select-card {
  padding: 18px;
  border-radius: 17px;
  background: rgba(6,16,28,.58);
  border: 1px solid rgba(116,162,191,.09);
}

.comparison-select-card.previous {
  box-shadow: inset 0 1px 0 rgba(141,121,255,.04);
}

.comparison-select-card.current {
  box-shadow: inset 0 1px 0 rgba(72,223,241,.05);
}

.comparison-card-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #708899;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 1.2px;
  margin-bottom: 10px;
}

.comparison-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}

.previous-dot {
  background: #8d79ff;
  box-shadow: 0 0 12px rgba(141,121,255,.45);
}

.current-dot {
  background: #48dff1;
  box-shadow: 0 0 12px rgba(72,223,241,.45);
}

.comparison-select {
  width: 100%;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 10px;
  color: #dcecf4;
  background: rgba(4,13,23,.85);
  border: 1px solid rgba(120,166,193,.12);
  outline: none;
}

.comparison-select:focus {
  border-color: rgba(72,223,241,.35);
  box-shadow: 0 0 0 3px rgba(72,223,241,.05);
}

.comparison-select option {
  color: #dcecf4;
  background: #081321;
}

.comparison-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
}

.comparison-arrow span {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: #62d9e8;
  background: rgba(72,223,241,.05);
  border: 1px solid rgba(72,223,241,.09);
  font-size: 18px;
}

.comparison-scan-preview {
  margin-top: 12px;
  padding: 13px;
  border-radius: 12px;
  background: rgba(4,13,23,.5);
  border: 1px solid rgba(120,166,193,.07);
}

.comparison-preview-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.comparison-preview-top span {
  color: #526b7b;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.comparison-preview-top strong {
  color: #76d8e5;
  font-size: 10px;
}

.comparison-preview-name {
  margin-top: 8px;
  color: #d7e8ef;
  font-size: 14px;
  font-weight: 800;
}

.comparison-preview-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  color: #5f7787;
  font-size: 9px;
}

.comparison-preview-meta strong {
  color: #9bded5;
}

.comparison-preview-date {
  margin-top: 7px;
  color: #4f6878;
  font-size: 9px;
}

.comparison-action-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
}

.comparison-error {
  color: #ef91a8;
  font-size: 11px;
}

.comparison-empty {
  min-height: 180px;
  padding: 28px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-radius: 17px;
  background: rgba(4,13,23,.35);
  border: 1px dashed rgba(120,166,193,.11);
}

.comparison-empty-icon {
  width: 50px;
  height: 50px;
  flex: 0 0 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  color: #63dce8;
  background: rgba(72,223,241,.05);
  border: 1px solid rgba(72,223,241,.09);
  font-size: 23px;
}

.comparison-empty h3 {
  margin: 0 0 5px;
  color: #d9ebf4;
  font-size: 15px;
}

.comparison-empty p {
  margin: 0;
  color: #6c8494;
  font-size: 11px;
}

.comparison-empty .outline-button {
  margin-left: auto;
  white-space: nowrap;
}

.comparison-result {
  margin-top: 18px;
  padding: 20px;
  border-radius: 18px;
  background:
    linear-gradient(145deg, rgba(10,27,43,.82), rgba(6,15,27,.84));
  border: 1px solid rgba(72,223,241,.10);
  box-shadow: 0 20px 60px rgba(0,0,0,.16);
}

.comparison-result-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
}

.comparison-result-header h3 {
  margin: 6px 0 5px;
  font-size: 20px;
}

.comparison-result-header p {
  margin: 0;
  color: #718896;
  font-size: 11px;
}

.comparison-result-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: #55e2be;
  background: rgba(39,224,176,.07);
  border: 1px solid rgba(39,224,176,.12);
  font-size: 17px;
}

.comparison-result-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 56px minmax(0, 1fr);
  align-items: stretch;
  gap: 10px;
  margin-top: 18px;
}

.comparison-result-card {
  padding: 16px;
  border-radius: 13px;
  background: rgba(4,13,23,.5);
  border: 1px solid rgba(120,166,193,.07);
}

.comparison-result-card.current {
  border-color: rgba(72,223,241,.12);
}

.comparison-result-card > strong {
  display: block;
  margin-top: 8px;
  color: #dcecf3;
  font-size: 15px;
}

.comparison-result-card > small {
  display: block;
  margin-top: 6px;
  color: #6c8493;
  font-size: 10px;
}

.comparison-result-transition {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.comparison-result-transition span {
  color: #536d7d;
  font-size: 8px;
  letter-spacing: 1px;
}

.comparison-result-transition strong {
  color: #55dbea;
  font-size: 18px;
}

.comparison-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.comparison-metric {
  padding: 13px;
  border-radius: 11px;
  background: rgba(4,13,23,.38);
  border: 1px solid rgba(120,166,193,.06);
}

.comparison-metric span {
  display: block;
  color: #536b7b;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: .8px;
}

.comparison-metric strong {
  display: block;
  margin-top: 7px;
  color: #cfe2ea;
  font-size: 12px;
  word-break: break-word;
}

.comparison-positive {
  color: #55dfbc !important;
}

.comparison-negative {
  color: #ef91a8 !important;
}

.monitor-status { display:flex; align-items:center; gap:12px; margin-top:18px; padding:14px 16px; border-radius:14px; background:linear-gradient(90deg, rgba(30,215,183,.07), rgba(52,211,235,.04)); border:1px solid rgba(58,220,204,.12); }
.monitor-status-icon { width:34px; height:34px; border-radius:11px; display:flex; align-items:center; justify-content:center; color:#4ee7d1; background:rgba(42,224,196,.08); border:1px solid rgba(42,224,196,.12); }
.monitor-status > div:nth-child(2) { flex:1; }
.monitor-status > div:nth-child(2) span { display:block; color:#4bbeb9; font-size:8px; letter-spacing:1.2px; }
.monitor-status > div:nth-child(2) strong { display:block; margin-top:4px; color:#d9edf1; font-size:12px; }
.monitor-level { padding:7px 10px; border-radius:999px; font-size:9px; letter-spacing:.7px; text-transform:uppercase; border:1px solid rgba(120,166,193,.10); }
.monitor-level.minimal { color:#58dfbd; background:rgba(58,220,174,.07); }
.monitor-level.mild { color:#f1c66b; background:rgba(241,198,107,.07); }
.monitor-level.elevated { color:#f28ca4; background:rgba(242,140,164,.07); }
.comparison-metric.highlight { border-color:rgba(69,222,221,.14); background:linear-gradient(145deg, rgba(24,184,187,.07), rgba(4,13,23,.38)); }
.monitor-insight { display:flex; gap:11px; align-items:flex-start; margin-top:10px; padding:14px; border-radius:13px; background:rgba(9,22,38,.62); border:1px solid rgba(117,165,192,.07); }
.monitor-insight-icon { width:24px; height:24px; flex:0 0 24px; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#8e9bff; background:rgba(126,110,255,.10); border:1px solid rgba(126,110,255,.14); font-size:11px; }
.monitor-insight strong { color:#cfe2ea; font-size:11px; }
.monitor-insight p { margin:4px 0 0; color:#667f8e; font-size:10px; line-height:1.6; }
.comparison-visual { margin-top:12px; padding:14px; border-radius:14px; background:rgba(3,11,20,.52); border:1px solid rgba(120,166,193,.07); }
.comparison-visual-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-bottom:10px; }
.comparison-visual-heading h4 { margin:5px 0 0; color:#dcecf3; font-size:13px; }
.comparison-visual-heading > span { color:#526c7c; font-size:9px; }
.comparison-visual-frame { min-height:190px; display:flex; align-items:center; justify-content:center; overflow:hidden; border-radius:11px; background:#030a12; border:1px solid rgba(120,166,193,.06); }
.comparison-visual-frame img { display:block; width:100%; max-height:360px; object-fit:contain; }
.comparison-timeline-note { display:flex; gap:9px; align-items:flex-start; margin-top:12px; padding:11px 13px; border-radius:11px; background:rgba(6,18,30,.5); border:1px solid rgba(120,166,193,.05); }
.comparison-timeline-note span { color:#45dfe0; font-size:10px; }
.comparison-timeline-note p { margin:0; color:#60798a; font-size:9px; line-height:1.6; }
.comparison-disclaimer {
  margin-top: 12px;
}


/* Enhanced longitudinal monitoring visualization */

.comparison-scan-visual-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 54px minmax(0, 1fr);
  align-items: stretch;
  gap: 10px;
  margin-top: 16px;
}

.comparison-scan-visual-card {
  padding: 16px;
  border-radius: 14px;
  background: rgba(4, 13, 23, .52);
  border: 1px solid rgba(120, 166, 193, .08);
}

.comparison-scan-visual-card.previous {
  box-shadow: inset 0 1px 0 rgba(141, 121, 255, .08);
}

.comparison-scan-visual-card.current {
  border-color: rgba(72, 223, 241, .12);
  box-shadow: inset 0 1px 0 rgba(72, 223, 241, .08);
}

.comparison-scan-visual-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.comparison-scan-visual-top > strong {
  color: #76d8e5;
  font-size: 10px;
}

.comparison-scan-label {
  color: #708899;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 1.2px;
}

.comparison-scan-label.current-label {
  color: #48dff1;
}

.comparison-scan-visual-body {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 15px;
}

.comparison-scan-icon {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  font-size: 20px;
}

.previous-icon {
  color: #a08fff;
  background: rgba(141, 121, 255, .08);
  border: 1px solid rgba(141, 121, 255, .14);
}

.current-icon {
  color: #55dfdf;
  background: rgba(72, 223, 241, .08);
  border: 1px solid rgba(72, 223, 241, .14);
}

.comparison-scan-condition {
  display: block;
  color: #d7e8ef;
  font-size: 14px;
  font-weight: 800;
}

.comparison-scan-date {
  display: block;
  margin-top: 5px;
  color: #526b7b;
  font-size: 9px;
}

.comparison-scan-confidence {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 15px;
  padding-top: 11px;
  border-top: 1px solid rgba(120, 166, 193, .07);
}

.comparison-scan-confidence span {
  color: #536b7b;
  font-size: 9px;
}

.comparison-scan-confidence strong {
  color: #9bded5;
  font-size: 11px;
}

.comparison-change-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.comparison-change-arrow span {
  color: #526c7c;
  font-size: 7px;
  font-weight: 900;
  letter-spacing: 1px;
}

.comparison-change-arrow strong {
  color: #55dbea;
  font-size: 20px;
  font-weight: 400;
}

.comparison-visual-section {
  margin-top: 14px;
  padding: 15px;
  border-radius: 14px;
  background: rgba(3, 11, 20, .52);
  border: 1px solid rgba(120, 166, 193, .07);
}

.comparison-visual-heading.enhanced {
  align-items: flex-start;
}

.comparison-visual-heading.enhanced p {
  margin: 5px 0 0;
  max-width: 520px;
  color: #60798a;
  font-size: 10px;
  line-height: 1.6;
}

.comparison-ai-badge {
  padding: 7px 9px;
  border-radius: 999px;
  color: #48dff1;
  background: rgba(72, 223, 241, .05);
  border: 1px solid rgba(72, 223, 241, .12);
  font-size: 8px;
  font-weight: 900;
  letter-spacing: .9px;
  white-space: nowrap;
}

.comparison-visual-frame.enhanced-frame {
  min-height: 260px;
}

.comparison-visual-frame.enhanced-frame img {
  max-height: 480px;
}

.comparison-visual-empty {
  min-height: 240px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  text-align: center;
}

.comparison-empty-image-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  border-radius: 14px;
  color: #8d79ff;
  background: rgba(141, 121, 255, .08);
  border: 1px solid rgba(141, 121, 255, .13);
  font-size: 23px;
}

.comparison-visual-empty strong {
  color: #d9ebf4;
  font-size: 12px;
}

.comparison-visual-empty span {
  max-width: 360px;
  color: #5f7787;
  font-size: 9px;
  line-height: 1.6;
}

.difference-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 11px;
}

.difference-legend > div {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #60798a;
  font-size: 9px;
}

.legend-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
}

.legend-low {
  background: #48dff1;
  box-shadow: 0 0 9px rgba(72, 223, 241, .4);
}

.legend-high {
  background: #8d79ff;
  box-shadow: 0 0 9px rgba(141, 121, 255, .4);
}

.monitoring-explanation {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-top: 12px;
  padding: 13px 14px;
  border-radius: 12px;
  background: rgba(72, 223, 241, .025);
  border: 1px solid rgba(72, 223, 241, .07);
}

.monitoring-explanation-icon {
  width: 23px;
  height: 23px;
  flex: 0 0 23px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: #48dff1;
  background: rgba(72, 223, 241, .05);
  border: 1px solid rgba(72, 223, 241, .12);
  font-size: 10px;
}

.monitoring-explanation strong {
  display: block;
  color: #cfe2ea;
  font-size: 10px;
}

.monitoring-explanation p {
  margin: 4px 0 0;
  color: #60798a;
  font-size: 9px;
  line-height: 1.65;
}

@media (max-width: 800px) {
  .comparison-scan-visual-grid {
    grid-template-columns: 1fr;
  }

  .comparison-change-arrow {
    transform: rotate(90deg);
    margin: 2px auto;
  }

  .comparison-visual-heading.enhanced {
    flex-direction: column;
    align-items: flex-start;
  }

  .comparison-ai-badge {
    margin-top: 3px;
  }

  .comparison-metrics {
    grid-template-columns: 1fr;
  }
}

/* =========================
   DETAILS
========================= */

.details-panel {
  background:
    linear-gradient(145deg, rgba(10,27,43,.88), rgba(7,17,29,.88));
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
}

.detail-item {
  padding: 15px;
  border-radius: 12px;
  background: rgba(4,14,24,.42);
  border: 1px solid rgba(117,165,192,.07);
}

.detail-item span {
  color: #526a7a;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.detail-item strong {
  display: block;
  margin-top: 7px;
  color: #cfdee6;
  font-size: 12px;
  word-break: break-word;
}

.icon-button {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: rgba(5,15,26,.72);
  border: 1px solid rgba(120,164,191,.10);
  color: #8ca3b3;
  font-size: 20px;
}

/* =========================
   PROFILE
========================= */

.profile-layout {
  display: grid;
  grid-template-columns: .65fr 1.35fr;
  gap: 15px;
}

.profile-side {
  padding: 22px;
  border-radius: 18px;
  background:
    radial-gradient(circle at top, rgba(141,121,255,.11), transparent 50%),
    rgba(8,18,31,.55);
  border: 1px solid rgba(141,121,255,.10);
}

.profile-avatar {
  width: 57px;
  height: 57px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c3b8ff;
  background: rgba(141,121,255,.10);
  border: 1px solid rgba(141,121,255,.14);
  font-size: 24px;
  margin-bottom: 16px;
}

.profile-side h3 {
  margin: 0 0 7px;
}

.profile-side p {
  margin: 0;
  color: #718695;
  font-size: 12px;
  line-height: 1.7;
}

.profile-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
  color: #8ba0ae;
  font-size: 10px;
}

.profile-status span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 10px #27e0b0;
}

.profile-form {
  padding: 22px;
  border-radius: 18px;
  background: rgba(5,15,26,.52);
  border: 1px solid rgba(118,165,193,.08);
}

.profile-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
}

.full-field {
  grid-column: 1 / -1;
}

.profile-actions {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
  margin-top: 15px;
}

/* =========================
   LOCATOR
========================= */

.locator-panel {
  display: grid;
  grid-template-columns: .9fr 1.1fr;
  gap: 20px;
  margin-bottom: 24px;
  padding: 20px;
  border-radius: 22px;
  border: 1px solid rgba(72,223,241,.10);
  background:
    linear-gradient(145deg, rgba(8,29,38,.82), rgba(6,18,29,.82));
}

.locator-visual {
  min-height: 245px;
  position: relative;
  overflow: hidden;
  border-radius: 17px;
  background:
    linear-gradient(rgba(72,223,241,.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(72,223,241,.025) 1px, transparent 1px),
    #06131f;
  background-size: 24px 24px;
  border: 1px solid rgba(72,223,241,.08);
}

.map-grid {
  position: absolute;
  inset: 0;
  opacity: .6;
  background:
    radial-gradient(circle at 30% 35%, rgba(39,224,176,.16), transparent 18%),
    radial-gradient(circle at 70% 60%, rgba(72,223,241,.14), transparent 18%),
    radial-gradient(circle at 50% 40%, rgba(141,121,255,.10), transparent 15%);
}

.map-pulse {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 58px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #05131b;
  background: linear-gradient(135deg, #27e0b0, #48dff1);
  box-shadow:
    0 0 0 10px rgba(39,224,176,.06),
    0 0 0 22px rgba(39,224,176,.025),
    0 20px 60px rgba(39,224,176,.18);
}

.map-float {
  position: absolute;
  left: 18px;
  bottom: 16px;
  padding: 7px 9px;
  border-radius: 8px;
  background: rgba(5,15,25,.76);
  border: 1px solid rgba(127,174,200,.10);
  color: #6b8798;
  font-size: 9px;
  letter-spacing: 1px;
}

.locator-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 18px 14px;
}

.locator-content h2 {
  max-width: 380px;
  font-size: 30px;
}

.locator-content p {
  max-width: 460px;
  margin-bottom: 17px;
}

.locator-content .gradient-button {
  width: fit-content;
}

/* =========================
   ASSISTANT
========================= */

.assistant-panel {
  background:
    radial-gradient(circle at 100% 0%, rgba(141,121,255,.10), transparent 34%),
    linear-gradient(145deg, rgba(16,26,48,.86), rgba(7,15,27,.86));
  border-color: rgba(141,121,255,.12);
}

.assistant-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.assistant-title {
  display: flex;
  align-items: center;
  gap: 13px;
}

.assistant-title h2 {
  margin-bottom: 0;
}

.assistant-icon {
  width: 43px;
  height: 43px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #655dff, #9b78ff);
  box-shadow: 0 12px 34px rgba(110,87,255,.18);
}

.active-result-pill {
  padding: 8px 10px;
  border-radius: 999px;
  background: rgba(141,121,255,.06);
  border: 1px solid rgba(141,121,255,.10);
  color: #8c88b6;
  font-size: 10px;
}

.quick-prompts {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 17px 0;
}

.quick-prompts button {
  padding: 7px 10px;
  border-radius: 999px;
  border: 1px solid rgba(141,121,255,.12);
  background: rgba(141,121,255,.04);
  color: #a39ccf;
  cursor: pointer;
  font-size: 10px;
}

.quick-prompts button:hover {
  background: rgba(141,121,255,.08);
}

.chat-form {
  display: flex;
  gap: 8px;
}

.chat-form input {
  flex: 1;
}

.chat-form .gradient-button {
  min-width: 102px;
}

.chat-response {
  display: flex;
  gap: 12px;
  margin-top: 15px;
  padding: 16px;
  border-radius: 14px;
  background: rgba(4,13,24,.56);
  border: 1px solid rgba(141,121,255,.10);
}

.assistant-response-icon {
  width: 31px;
  height: 31px;
  min-width: 31px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(141,121,255,.09);
  color: #b29dff;
}

.chat-response span {
  color: #b5aaff;
  font-size: 11px;
  font-weight: 700;
}

.chat-response p {
  margin: 5px 0 0;
  color: #9aa9b4;
  font-size: 12px;
  line-height: 1.7;
}

/* =========================
   FOOTER
========================= */

.footer {
  padding: 26px 0 40px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-top: 1px solid rgba(111,159,187,.08);
  color: #627887;
}

.footer strong {
  display: block;
  color: #d6e8ef;
  margin-bottom: 2px;
}

.footer div > span {
  font-size: 10px;
}

.footer p {
  margin-left: auto;
  max-width: 390px;
  text-align: right;
  color: #4e6371;
  font-size: 9px;
  line-height: 1.5;
}

/* =========================
   DISABLED
========================= */

.disabled-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 18px;
  border-radius: 11px;
  color: #7b919f;
  background: #233944;
  cursor: not-allowed;
}


/* =========================
   AMBIENT / STATUS
========================= */

.app-shell {
  position: relative;
  overflow-x: hidden;
}

.ambient {
  position: fixed;
  width: 360px;
  height: 360px;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(100px);
  opacity: .10;
  z-index: 0;
  animation: floatAmbient 13s ease-in-out infinite;
}

.ambient-one {
  top: 110px;
  left: -150px;
  background: #27e0b0;
}

.ambient-two {
  right: -160px;
  top: 520px;
  background: #8d79ff;
  animation-delay: -5s;
}

.noise-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: .055;
  background-image:
    radial-gradient(rgba(255,255,255,.8) .5px, transparent .5px);
  background-size: 7px 7px;
  mix-blend-mode: soft-light;
}

.topbar,
.page-container {
  position: relative;
  z-index: 1;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 9px;
}

.system-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-radius: 999px;
  color: #8fc4bb;
  background: rgba(39,224,176,.035);
  border: 1px solid rgba(39,224,176,.10);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .7px;
  text-transform: uppercase;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 10px #27e0b0;
  animation: pulseStatus 2s ease-in-out infinite;
}

.result-status-row {
  margin: 12px 0 2px;
}

.severity-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .6px;
  text-transform: uppercase;
}

.severity-stable {
  color: #86e5d2;
  background: rgba(39,224,176,.06);
  border: 1px solid rgba(39,224,176,.11);
}

.severity-alert {
  color: #ffb2c6;
  background: rgba(255,111,154,.06);
  border: 1px solid rgba(255,111,154,.12);
}

.next-step-copy {
  margin-bottom: 12px !important;
}

.next-step-callout {
  margin-top: 10px;
  padding: 10px 11px;
  border-radius: 10px;
  background: rgba(39,224,176,.035);
  border: 1px solid rgba(39,224,176,.08);
}

.next-step-callout span {
  display: block;
  color: #5f857d;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 1px;
}

.next-step-callout strong {
  display: block;
  margin-top: 4px;
  color: #a4d8cf;
  font-size: 10px;
  line-height: 1.4;
}

@keyframes pulseStatus {
  0%, 100% { transform: scale(1); opacity: .8; }
  50% { transform: scale(1.3); opacity: 1; }
}

@keyframes floatAmbient {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, 28px, 0); }
}

/* =========================
   BACKEND DISEASE INFORMATION
========================= */

.clinical-context-panel {
  margin: 26px 0;
  padding: 24px;
  border-radius: 22px;
  border: 1px solid rgba(39,224,176,.12);
  background:
    radial-gradient(circle at 12% 0%, rgba(39,224,176,.08), transparent 30%),
    linear-gradient(145deg, rgba(6,18,31,.72), rgba(5,12,22,.58));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.02);
}

.clinical-context-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 20px;
}

.clinical-context-header h3 {
  margin: 6px 0;
  font-size: 22px;
  letter-spacing: -.5px;
}

.clinical-context-header p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}

.clinical-context-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 999px;
  border: 1px solid rgba(39,224,176,.18);
  background: rgba(39,224,176,.06);
  color: #8de9d0;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
  white-space: nowrap;
}

.clinical-context-badge span {
  color: var(--teal);
  font-size: 13px;
}

.clinical-context-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.clinical-context-card {
  display: flex;
  gap: 13px;
  align-items: flex-start;
  min-width: 0;
  padding: 18px;
  border-radius: 17px;
  border: 1px solid rgba(39,224,176,.1);
  background: rgba(2,8,15,.52);
}

.care-guidance-card {
  border-color: rgba(141,121,255,.12);
  background: rgba(141,121,255,.035);
}

.clinical-card-icon {
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: rgba(39,224,176,.1);
  color: var(--teal);
  font-weight: 900;
}

.clinical-card-icon.violet {
  background: rgba(141,121,255,.1);
  color: #a99cff;
}

.clinical-list {
  margin: 11px 0 0;
  padding: 0;
  list-style: none;
}

.clinical-list li {
  display: flex;
  gap: 9px;
  margin-bottom: 9px;
  color: #b7c8d5;
  font-size: 12px;
  line-height: 1.55;
}

.clinical-list li:last-child {
  margin-bottom: 0;
}

.clinical-list li > span {
  flex: 0 0 auto;
  color: var(--teal);
  font-weight: 800;
}

.care-guidance-card .clinical-list li > span {
  color: #a99cff;
}

.clinical-context-card p {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}

.professional-care-callout {
  margin-top: 14px;
  display: flex;
  gap: 13px;
  align-items: flex-start;
  padding: 16px;
  border-radius: 16px;
  border: 1px solid rgba(255,199,92,.16);
  background: rgba(255,199,92,.05);
}

.professional-care-callout > span {
  font-size: 20px;
  color: #ffc75c;
}

.professional-care-callout strong {
  display: block;
  margin-bottom: 4px;
  color: #e7d7b1;
  font-size: 10px;
  letter-spacing: 1px;
}

.professional-care-callout p {
  margin: 0;
  color: #a99f8b;
  font-size: 12px;
  line-height: 1.6;
}

/* =========================
   EXPLAINABLE AI / GRAD-CAM
========================= */

.explainability-panel {
  margin: 26px 0;
  padding: 24px;
  border-radius: 22px;
  border: 1px solid rgba(72,223,241,.12);
  background:
    radial-gradient(circle at 90% 0%, rgba(141,121,255,.08), transparent 32%),
    linear-gradient(145deg, rgba(6,18,31,.72), rgba(5,12,22,.58));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.02);
}

.explainability-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 20px;
}

.explainability-header h3 {
  margin: 6px 0;
  font-size: 22px;
  letter-spacing: -.5px;
}

.explainability-header p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.6;
}

.explainability-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 999px;
  border: 1px solid rgba(141,121,255,.18);
  background: rgba(141,121,255,.07);
  color: #b7adff;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
  white-space: nowrap;
}

.explainability-badge span {
  color: #8d79ff;
  font-size: 13px;
}

.explainability-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.explainability-card {
  overflow: hidden;
  border-radius: 17px;
  border: 1px solid rgba(120,164,195,.11);
  background: rgba(2,8,15,.62);
}

.explainability-card.attention-card {
  border-color: rgba(141,121,255,.16);
  box-shadow: inset 0 0 45px rgba(141,121,255,.035);
}

.explainability-card-label {
  padding: 11px 13px;
  border-bottom: 1px solid rgba(120,164,195,.09);
  color: #718b9d;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.3px;
}

.explainability-image {
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at center, rgba(72,223,241,.035), transparent 55%),
    #02070d;
}

.explainability-image img {
  display: block;
  width: 100%;
  height: 280px;
  object-fit: contain;
}

.explainability-loading {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #c9dce7;
  text-align: center;
  padding: 20px;
}

.explainability-loading strong {
  font-size: 13px;
}

.explainability-loading small {
  color: #5e7585;
  font-size: 10px;
}

.loading-orb {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 2px solid rgba(72,223,241,.12);
  border-top-color: #48dff1;
  border-right-color: #8d79ff;
  animation: medai-spin .9s linear infinite;
  margin-bottom: 6px;
}

@keyframes medai-spin {
  to {
    transform: rotate(360deg);
  }
}

.explainability-empty {
  max-width: 260px;
  padding: 20px;
  text-align: center;
  color: #5d7484;
  font-size: 11px;
  line-height: 1.6;
}

.explainability-legend {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 14px;
  color: #637b8b;
  font-size: 9px;
}

.legend-gradient {
  width: 110px;
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    #241a92,
    #27d8d8,
    #ffe14b,
    #ff332e
  );
}

.legend-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}

.legend-mid {
  background: #ffe14b;
}

.legend-high {
  background: #ff332e;
}

.explainability-note {
  margin-top: 16px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px 14px;
  border-radius: 13px;
  border: 1px solid rgba(72,223,241,.08);
  background: rgba(72,223,241,.025);
}

.explainability-note span {
  color: var(--cyan);
  font-size: 13px;
}

.explainability-note p {
  margin: 0;
  color: #6f8798;
  font-size: 10px;
  line-height: 1.65;
}

/* =========================
   GRAD-CAM VIEW TABS + OVERLAY
========================= */

.explainability-view-tabs {
  display: flex;
  gap: 7px;
  margin-bottom: 12px;
  padding: 5px;
  width: fit-content;
  border-radius: 12px;
  border: 1px solid rgba(120,164,195,.1);
  background: rgba(0,0,0,.18);
}

.explain-view-tab {
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 8px 12px;
  background: transparent;
  color: #6e8797;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
  transition: .2s ease;
}

.explain-view-tab:hover {
  color: #c4d9e5;
}

.explain-view-tab.active {
  color: #dff9ff;
  border-color: rgba(72,223,241,.18);
  background: rgba(72,223,241,.08);
  box-shadow: inset 0 0 18px rgba(72,223,241,.035);
}

.explainability-single-view {
  width: 100%;
}

.explainability-main-image {
  min-height: 420px;
}

.explainability-main-image img {
  height: 420px;
}

.explainability-visual-stack {
  position: relative;
  width: 100%;
  height: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.explainability-visual-stack img {
  width: 100%;
  height: 420px;
  object-fit: contain;
}

.overlay-label {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,.14);
  background: rgba(2,7,13,.72);
  backdrop-filter: blur(10px);
  color: #f4fbff;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.overlay-label span {
  color: #ff4545;
}

.explainability-interpretation {
  display: flex;
  gap: 11px;
  align-items: flex-start;
  margin-top: 14px;
  padding: 13px 15px;
  border-radius: 14px;
  border: 1px solid rgba(141,121,255,.11);
  background: rgba(141,121,255,.035);
}

.interpretation-icon {
  color: #9a8aff;
  font-size: 15px;
  padding-top: 1px;
}

.explainability-interpretation strong {
  display: block;
  margin-bottom: 3px;
  color: #cbd9ff;
  font-size: 11px;
}

.explainability-interpretation p {
  margin: 0;
  color: #718697;
  font-size: 10px;
  line-height: 1.6;
}

/* =========================
   FIRST AID
========================= */

.first-aid-panel {
  margin: 70px 0;
  padding: 34px;
  border: 1px solid var(--border);
  border-radius: 28px;
  background:
    radial-gradient(circle at 85% 10%, rgba(72,223,241,.08), transparent 28%),
    linear-gradient(145deg, rgba(11,20,34,.96), rgba(8,17,30,.86));
  box-shadow: var(--shadow);
  overflow: hidden;
}

.first-aid-header {
  display: flex;
  justify-content: space-between;
  gap: 30px;
  align-items: flex-start;
  margin-bottom: 28px;
}

.first-aid-header h2 {
  margin: 8px 0 8px;
  font-size: 34px;
  letter-spacing: -1.5px;
}

.first-aid-header p {
  max-width: 720px;
  color: var(--muted);
  line-height: 1.7;
  margin: 0;
}

.first-aid-shield {
  width: 72px;
  height: 72px;
  border-radius: 22px;
  display: grid;
  place-items: center;
  font-size: 30px;
  background: linear-gradient(145deg, rgba(39,224,176,.16), rgba(72,223,241,.08));
  border: 1px solid rgba(39,224,176,.2);
  box-shadow: inset 0 0 30px rgba(39,224,176,.06);
}

.first-aid-content {
  display: grid;
  grid-template-columns: 230px 1fr;
  gap: 18px;
}

.first-aid-categories {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.first-aid-category {
  border: 1px solid var(--border);
  background: rgba(255,255,255,.025);
  color: var(--text);
  border-radius: 16px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: .2s ease;
}

.first-aid-category:hover,
.first-aid-category.active {
  border-color: rgba(72,223,241,.3);
  background: rgba(72,223,241,.08);
  transform: translateY(-1px);
}

.first-aid-category span {
  font-size: 22px;
  width: 30px;
  text-align: center;
}

.first-aid-category strong {
  font-size: 12px;
  line-height: 1.35;
}

.first-aid-guide {
  min-width: 0;
  padding: 25px;
  border-radius: 22px;
  border: 1px solid var(--border);
  background: rgba(4,9,17,.45);
}

.first-aid-guide-title {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 24px;
}

.first-aid-guide-title > span {
  font-size: 30px;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 15px;
  background: rgba(39,224,176,.08);
}

.first-aid-guide-title h3 {
  margin: 4px 0 4px;
  font-size: 24px;
}

.first-aid-guide-title p {
  margin: 0;
  color: var(--muted);
  line-height: 1.55;
}

.first-aid-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.care-box {
  border: 1px solid rgba(39,224,176,.12);
  background: rgba(39,224,176,.035);
  border-radius: 18px;
  padding: 18px;
}

.avoid-box {
  border-color: rgba(255,111,154,.13);
  background: rgba(255,111,154,.035);
}

.care-box-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 14px;
}

.care-box-heading span {
  width: 25px;
  height: 25px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: rgba(39,224,176,.12);
  color: var(--teal);
  font-weight: 800;
}

.avoid-box .care-box-heading span {
  background: rgba(255,111,154,.12);
  color: var(--rose);
}

.care-box ol,
.care-box ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.care-box li {
  display: flex;
  gap: 10px;
  color: #b7c8d5;
  line-height: 1.55;
  font-size: 13px;
  margin-bottom: 12px;
}

.care-box li:last-child {
  margin-bottom: 0;
}

.care-box ol li > span {
  color: var(--teal);
  font-size: 10px;
  font-weight: 800;
  padding-top: 3px;
  min-width: 20px;
}

.avoid-box li::before {
  content: "×";
  color: var(--rose);
  font-weight: 800;
  margin-right: 2px;
}

.seek-care-box {
  margin-top: 14px;
  display: flex;
  gap: 13px;
  align-items: flex-start;
  padding: 17px;
  border-radius: 17px;
  border: 1px solid rgba(255,199,92,.16);
  background: rgba(255,199,92,.05);
}

.seek-care-box > span {
  font-size: 20px;
}

.seek-care-box strong {
  display: block;
  margin-bottom: 4px;
}

.seek-care-box p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.55;
}

.first-aid-disclaimer {
  margin-top: 18px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  color: var(--muted-2);
  font-size: 11px;
  line-height: 1.6;
}

.first-aid-disclaimer p {
  margin: 0;
  max-width: 900px;
}

.first-aid-disclaimer span {
  color: var(--cyan);
}

@media (max-width: 820px) {
  .clinical-context-grid {
    grid-template-columns: 1fr;
  }

  .clinical-context-header {
    flex-direction: column;
  }

  .clinical-context-badge {
    align-self: flex-start;
  }

  .explainability-grid {
    grid-template-columns: 1fr;
  }

  .explainability-header {
    flex-direction: column;
  }

  .explainability-badge {
    align-self: flex-start;
  }

  .explainability-legend {
    flex-wrap: wrap;
  }

  .explainability-view-tabs {
    width: 100%;
  }

  .explain-view-tab {
    flex: 1;
  }

  .explainability-main-image,
  .explainability-main-image img,
  .explainability-visual-stack,
  .explainability-visual-stack img {
    min-height: 300px;
    height: 300px;
  }
}

/* =========================
   RESPONSIVE
========================= */

@media (max-width: 1050px) {
  .nav-links {
    display: none;
  }

  .hero-section {
    grid-template-columns: 1fr;
  }

  .hero-visual {
    min-height: 330px;
  }

  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-card-wide {
    grid-column: 1 / -1;
  }

  .scan-layout,
  .locator-panel,
  .profile-layout,
  .first-aid-content {
    grid-template-columns: 1fr;
  }

  .first-aid-categories {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 760px) {
  .trend-summary {
    grid-template-columns: 1fr;
  }

  .confidence-trend-header {
    flex-direction: column;
  }

  .topbar {
    padding: 0 4%;
  }

  .system-status {
    display: none;
  }

  .brand-copy span {
    display: none;
  }

  .page-container {
    width: 92%;
    padding-top: 32px;
  }

  .hero-section {
    padding-top: 20px;
    min-height: auto;
  }

  .hero-content h1 {
    font-size: 44px;
    letter-spacing: -2px;
  }

  .hero-visual {
    min-height: 270px;
  }

  .hero-logo-card {
    width: 200px;
  }

  .floating-chip {
    font-size: 9px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .stat-card-wide {
    grid-column: auto;
  }

  .panel-section,
  .report-panel,
  .details-panel,
  .assistant-panel {
    padding: 20px;
  }

  .report-main,
  .report-grid,
  .report-meta,
  .history-grid,
  .details-grid,
  .profile-form-grid,
  .first-aid-columns {
    grid-template-columns: 1fr;
  }

  .first-aid-panel {
    padding: 20px;
  }

  .first-aid-header {
    flex-direction: column;
  }

  .first-aid-shield {
    display: none;
  }

  .section-heading-row {
    align-items: stretch;
    flex-direction: column;
  }

  .history-actions {
    flex-wrap: wrap;
  }

  .chat-form {
    flex-direction: column;
  }

  .chat-form .gradient-button {
    width: 100%;
  }

  .footer {
    flex-direction: column;
    align-items: flex-start;
  }

  .footer p {
    margin-left: 0;
    text-align: left;
  }
}

@media (max-width: 520px) {
  .auth-card {
    padding: 25px;
  }

  .hero-content h1 {
    font-size: 38px;
  }

  .hero-actions {
    flex-direction: column;
  }

  .hero-actions a {
    width: 100%;
  }

  .first-aid-categories {
    grid-template-columns: 1fr;
  }

  .first-aid-header h2 {
    font-size: 28px;
  }

  .hero-visual {
    min-height: 230px;
  }

  .orbit-one {
    width: 260px;
    height: 260px;
  }

  .orbit-two {
    width: 190px;
    height: 190px;
  }

  .chip-one {
    right: 0;
  }

  .chip-two {
    left: 0;
  }

  .chip-three {
    right: 0;
  }

  .report-header {
    align-items: center;
  }

  .report-header h2 {
    font-size: 22px;
  }

  .diagnosis-block h3 {
    font-size: 26px;
  }
}

@media (max-width: 760px) {
  .comparison-selector-grid,
  .comparison-result-grid {
    grid-template-columns: 1fr;
  }

  .comparison-arrow {
    display: none;
  }

  .comparison-metrics {
    grid-template-columns: 1fr;
  }

  .comparison-action-row {
    align-items: flex-start;
    flex-direction: column;
  }

  .comparison-empty {
    align-items: flex-start;
    flex-direction: column;
  }

  .comparison-empty .outline-button {
    margin-left: 0;
  }
}
@media (max-width: 760px) {
  .monitor-status { align-items:flex-start; }
  .comparison-result-grid { grid-template-columns:1fr; }
  .comparison-result-transition { transform:rotate(90deg); height:28px; }
  .comparison-metrics { grid-template-columns:1fr; }
  .comparison-visual-heading { align-items:flex-start; flex-direction:column; }
}


@media (max-width: 760px) {
  .scan-timeline {
    padding: 20px;
  }

  .scan-timeline-header {
    flex-direction: column;
  }

  .timeline-count {
    align-self: flex-start;
  }

  .timeline-metrics {
    grid-template-columns: 1fr 1fr;
  }

  .timeline-confidence {
    grid-column: 1 / -1;
  }
}

@media (max-width: 520px) {
  .timeline-card-top {
    flex-direction: column;
    gap: 8px;
  }

  .timeline-metrics {
    grid-template-columns: 1fr;
  }

  .timeline-confidence {
    grid-column: auto;
  }

  .timeline-actions {
    flex-wrap: wrap;
  }
}

`;

export default App;